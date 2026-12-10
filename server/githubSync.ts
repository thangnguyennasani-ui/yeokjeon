import path from 'path';

export interface GitHubConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
}

export interface GitHubCommitResult {
  committed: boolean;
  commitSha?: string;
  commitUrl?: string;
  error?: string;
}

export interface GitHubMediaEntry {
  name: string;
  url: string;
  size: number;
  createdAt: string;
}

export interface GitHubStatusReport {
  configured: boolean;
  ok: boolean;
  owner?: string;
  repo?: string;
  branch?: string;
  canPush?: boolean;
  statusCode?: number;
  message: string;
}

const VALID_REPO_PART = /^[a-zA-Z0-9._-]+$/;
const VALID_BRANCH = /^[a-zA-Z0-9._/-]+$/;
const VALID_UPLOAD_FILENAME = /^[a-zA-Z0-9._-]+$/;

export function getDetectedVercelGitRepo(): {
  owner: string | null;
  repo: string | null;
  branch: string;
} {
  const owner =
    process.env.GITHUB_OWNER?.trim() ||
    process.env.VERCEL_GIT_REPO_OWNER?.trim() ||
    null;
  const repo =
    process.env.GITHUB_REPO?.trim() ||
    process.env.VERCEL_GIT_REPO_SLUG?.trim() ||
    null;
  const branch = (
    process.env.GITHUB_BRANCH?.trim() ||
    process.env.VERCEL_GIT_COMMIT_REF?.trim() ||
    'main'
  ).replace(/^refs\/heads\//, '');
  return { owner, repo, branch };
}

export function getGitHubConfig(): GitHubConfig | null {
  const token = process.env.GITHUB_TOKEN?.trim() || '';
  const rawRepo =
    process.env.GITHUB_REPO?.trim() ||
    process.env.VERCEL_GIT_REPO_SLUG?.trim() ||
    '';
  const rawOwner =
    process.env.GITHUB_OWNER?.trim() ||
    process.env.VERCEL_GIT_REPO_OWNER?.trim() ||
    '';
  const branch = (
    process.env.GITHUB_BRANCH?.trim() ||
    process.env.VERCEL_GIT_COMMIT_REF?.trim() ||
    'main'
  ).replace(/^refs\/heads\//, '');

  if (!token || !rawRepo) return null;

  let owner = rawOwner;
  let repo = rawRepo;

  if (rawRepo.includes('/')) {
    const parts = rawRepo.split('/').filter(Boolean);
    if (parts.length !== 2) return null;
    owner = parts[0];
    repo = parts[1];
  }

  if (!owner || !repo) return null;
  if (!VALID_REPO_PART.test(owner) || !VALID_REPO_PART.test(repo)) return null;
  if (!VALID_BRANCH.test(branch) || branch.includes('..')) return null;

  return { token, owner, repo, branch };
}

export function isGitHubConfigured(): boolean {
  return getGitHubConfig() !== null;
}

export function isValidUploadFilename(name: string): boolean {
  return Boolean(name) && VALID_UPLOAD_FILENAME.test(name) && !name.includes('..');
}

function encodeRepoPath(repoPath: string): string {
  return repoPath
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

function githubHeaders(token: string, accept = 'application/vnd.github+json'): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: accept,
    'User-Agent': 'Halmaek-CMS/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getFileSha(cfg: GitHubConfig, repoPath: string): Promise<string | null> {
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(
    cfg.repo
  )}/contents/${encodeRepoPath(repoPath)}?ref=${encodeURIComponent(cfg.branch)}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: githubHeaders(cfg.token),
    cache: 'no-store',
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`GitHub SHA lookup failed (${res.status}): ${errText.slice(0, 180)}`);
  }
  const data = (await res.json()) as { sha?: string };
  return data.sha || null;
}

export async function verifyGitHubConnection(): Promise<GitHubStatusReport> {
  const cfg = getGitHubConfig();
  if (!cfg) {
    const detected = getDetectedVercelGitRepo();
    const missing: string[] = [];
    if (!process.env.GITHUB_TOKEN?.trim()) missing.push('GITHUB_TOKEN');
    if (!detected.owner) missing.push('GITHUB_OWNER');
    if (!detected.repo) missing.push('GITHUB_REPO');
    return {
      configured: false,
      ok: false,
      owner: detected.owner || undefined,
      repo: detected.repo || undefined,
      branch: detected.branch,
      message: `Thiếu biến môi trường: ${missing.join(', ')}.`,
    };
  }

  try {
    const repoUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(
      cfg.repo
    )}`;
    const repoRes = await fetch(repoUrl, {
      method: 'GET',
      headers: githubHeaders(cfg.token),
      cache: 'no-store',
    });

    if (repoRes.status === 401) {
      return {
        configured: true,
        ok: false,
        owner: cfg.owner,
        repo: cfg.repo,
        branch: cfg.branch,
        statusCode: 401,
        message: 'GITHUB_TOKEN không hợp lệ hoặc đã hết hạn.',
      };
    }

    if (repoRes.status === 404) {
      return {
        configured: true,
        ok: false,
        owner: cfg.owner,
        repo: cfg.repo,
        branch: cfg.branch,
        statusCode: 404,
        message: `Không tìm thấy repo ${cfg.owner}/${cfg.repo} hoặc token chưa được cấp quyền vào repo này.`,
      };
    }

    if (!repoRes.ok) {
      return {
        configured: true,
        ok: false,
        owner: cfg.owner,
        repo: cfg.repo,
        branch: cfg.branch,
        statusCode: repoRes.status,
        message: `GitHub API trả về mã lỗi ${repoRes.status}.`,
      };
    }

    const repoData = (await repoRes.json()) as {
      permissions?: { push?: boolean; admin?: boolean };
    };
    const canPush = repoData?.permissions?.push ?? true;

    const branchUrl = `https://api.github.com/repos/${encodeURIComponent(
      cfg.owner
    )}/${encodeURIComponent(cfg.repo)}/branches/${encodeURIComponent(cfg.branch)}`;
    const branchRes = await fetch(branchUrl, {
      method: 'GET',
      headers: githubHeaders(cfg.token),
      cache: 'no-store',
    });

    if (branchRes.status === 404) {
      return {
        configured: true,
        ok: false,
        owner: cfg.owner,
        repo: cfg.repo,
        branch: cfg.branch,
        canPush,
        statusCode: 404,
        message: `Không tìm thấy nhánh "${cfg.branch}" trong ${cfg.owner}/${cfg.repo}.`,
      };
    }

    if (repoData?.permissions && repoData.permissions.push === false) {
      return {
        configured: true,
        ok: false,
        owner: cfg.owner,
        repo: cfg.repo,
        branch: cfg.branch,
        canPush: false,
        message: 'GITHUB_TOKEN chỉ có quyền đọc. Hãy bật quyền "Contents: Read and write" cho repo.',
      };
    }

    return {
      configured: true,
      ok: true,
      owner: cfg.owner,
      repo: cfg.repo,
      branch: cfg.branch,
      canPush,
      statusCode: 200,
      message: `Kết nối GitHub thành công (${cfg.owner}/${cfg.repo} · nhánh ${cfg.branch}).`,
    };
  } catch (err) {
    return {
      configured: true,
      ok: false,
      owner: cfg.owner,
      repo: cfg.repo,
      branch: cfg.branch,
      message: err instanceof Error ? err.message : 'Không thể kết nối tới GitHub API.',
    };
  }
}

export async function readGitHubFileText(repoPath: string): Promise<string | null> {
  const cfg = getGitHubConfig();
  if (!cfg) return null;

  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(
    cfg.repo
  )}/contents/${encodeRepoPath(repoPath)}?ref=${encodeURIComponent(cfg.branch)}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: githubHeaders(cfg.token, 'application/vnd.github.raw'),
    cache: 'no-store',
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`GitHub read failed (${res.status})`);
  }
  return res.text();
}

export async function readGitHubFileBuffer(repoPath: string): Promise<Buffer | null> {
  const cfg = getGitHubConfig();
  if (!cfg) return null;

  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(
    cfg.repo
  )}/contents/${encodeRepoPath(repoPath)}?ref=${encodeURIComponent(cfg.branch)}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: githubHeaders(cfg.token, 'application/vnd.github.raw'),
    cache: 'no-store',
  });

  if (res.status === 404) return null;
  if (!res.ok) return null;
  const arr = await res.arrayBuffer();
  return Buffer.from(arr);
}

export async function commitFileToGitHub(
  repoPath: string,
  base64Content: string,
  commitMessage: string
): Promise<GitHubCommitResult> {
  const cfg = getGitHubConfig();
  if (!cfg) {
    return { committed: false, error: 'GITHUB_NOT_CONFIGURED' };
  }

  const normalizedPath = repoPath.replace(/^\/+/, '');
  const allowed =
    normalizedPath === 'data/content.json' ||
    normalizedPath === 'data/bookings.json' ||
    normalizedPath === 'data/blocked-tables.json' ||
    (normalizedPath.startsWith('public/uploads/') &&
      isValidUploadFilename(path.posix.basename(normalizedPath)));

  if (!allowed) {
    throw new Error('Disallowed GitHub repository target path.');
  }

  const endpoint = `https://api.github.com/repos/${encodeURIComponent(
    cfg.owner
  )}/${encodeURIComponent(cfg.repo)}/contents/${encodeRepoPath(normalizedPath)}`;

  for (let attempt = 0; attempt < 3; attempt++) {
    const sha = await getFileSha(cfg, normalizedPath);
    const body: Record<string, string> = {
      message: commitMessage,
      content: base64Content,
      branch: cfg.branch,
    };
    if (sha) {
      body.sha = sha;
    }

    const res = await fetch(endpoint, {
      method: 'PUT',
      headers: {
        ...githubHeaders(cfg.token),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (res.status === 409 && attempt < 2) {
      await delay(250 * (attempt + 1));
      continue;
    }

    if (!res.ok) {
      const errData = (await res.json().catch(() => ({}))) as { message?: string };
      return {
        committed: false,
        error: errData?.message || `GitHub commit failed (${res.status})`,
      };
    }

    const data = (await res.json()) as {
      commit?: { sha?: string; html_url?: string };
    };
    return {
      committed: true,
      commitSha: data?.commit?.sha,
      commitUrl: data?.commit?.html_url,
    };
  }

  return { committed: false, error: 'GitHub conflict retry exhausted.' };
}

export async function deleteFileFromGitHub(
  repoPath: string,
  commitMessage: string
): Promise<GitHubCommitResult> {
  const cfg = getGitHubConfig();
  if (!cfg) {
    return { committed: false, error: 'GITHUB_NOT_CONFIGURED' };
  }

  const normalizedPath = repoPath.replace(/^\/+/, '');
  if (
    !normalizedPath.startsWith('public/uploads/') ||
    !isValidUploadFilename(path.posix.basename(normalizedPath))
  ) {
    throw new Error('Disallowed GitHub delete target path.');
  }

  const endpoint = `https://api.github.com/repos/${encodeURIComponent(
    cfg.owner
  )}/${encodeURIComponent(cfg.repo)}/contents/${encodeRepoPath(normalizedPath)}`;

  for (let attempt = 0; attempt < 3; attempt++) {
    const sha = await getFileSha(cfg, normalizedPath);
    if (!sha) {
      return { committed: true };
    }

    const res = await fetch(endpoint, {
      method: 'DELETE',
      headers: {
        ...githubHeaders(cfg.token),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: commitMessage,
        sha,
        branch: cfg.branch,
      }),
    });

    if (res.status === 404) {
      return { committed: true };
    }
    if (res.status === 409 && attempt < 2) {
      await delay(250 * (attempt + 1));
      continue;
    }

    if (!res.ok) {
      const errData = (await res.json().catch(() => ({}))) as { message?: string };
      return {
        committed: false,
        error: errData?.message || `GitHub delete failed (${res.status})`,
      };
    }

    const data = (await res.json()) as { commit?: { sha?: string; html_url?: string } };
    return {
      committed: true,
      commitSha: data?.commit?.sha,
      commitUrl: data?.commit?.html_url,
    };
  }

  return { committed: false, error: 'GitHub delete conflict retry exhausted.' };
}

export async function listGitHubUploads(): Promise<GitHubMediaEntry[]> {
  const cfg = getGitHubConfig();
  if (!cfg) return [];

  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(
    cfg.repo
  )}/contents/public/uploads?ref=${encodeURIComponent(cfg.branch)}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: githubHeaders(cfg.token),
    cache: 'no-store',
  });

  if (res.status === 404 || !res.ok) return [];
  const entries = (await res.json()) as Array<{
    type?: string;
    name?: string;
    size?: number;
  }>;

  if (!Array.isArray(entries)) return [];
  return entries
    .filter((e) => e.type === 'file' && e.name && !e.name.startsWith('.') && isValidUploadFilename(e.name))
    .map((e) => ({
      name: e.name!,
      url: `/uploads/${e.name!}`,
      size: typeof e.size === 'number' ? e.size : 0,
      createdAt: new Date(0).toISOString(),
    }));
}
