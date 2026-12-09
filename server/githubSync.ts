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

const VALID_REPO_PART = /^[a-zA-Z0-9._-]+$/;
const VALID_BRANCH = /^[a-zA-Z0-9._/-]+$/;
const VALID_UPLOAD_FILENAME = /^[a-zA-Z0-9._-]+$/;

export function getGitHubConfig(): GitHubConfig | null {
  const token = process.env.GITHUB_TOKEN?.trim() || '';
  const rawRepo = process.env.GITHUB_REPO?.trim() || '';
  const rawOwner = process.env.GITHUB_OWNER?.trim() || '';
  const branch = (process.env.GITHUB_BRANCH?.trim() || 'main').replace(/^refs\/heads\//, '');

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

async function getFileSha(cfg: GitHubConfig, repoPath: string): Promise<string | null> {
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(
    cfg.repo
  )}/contents/${encodeRepoPath(repoPath)}?ref=${encodeURIComponent(cfg.branch)}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: githubHeaders(cfg.token),
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`GitHub SHA lookup failed (${res.status}): ${errText.slice(0, 180)}`);
  }
  const data = (await res.json()) as { sha?: string };
  return data.sha || null;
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

  for (let attempt = 0; attempt < 2; attempt++) {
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

    if (res.status === 409 && attempt === 0) {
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

  const sha = await getFileSha(cfg, normalizedPath);
  if (!sha) {
    return { committed: true };
  }

  const endpoint = `https://api.github.com/repos/${encodeURIComponent(
    cfg.owner
  )}/${encodeURIComponent(cfg.repo)}/contents/${encodeRepoPath(normalizedPath)}`;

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

export async function listGitHubUploads(): Promise<GitHubMediaEntry[]> {
  const cfg = getGitHubConfig();
  if (!cfg) return [];

  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(
    cfg.repo
  )}/contents/public/uploads?ref=${encodeURIComponent(cfg.branch)}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: githubHeaders(cfg.token),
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
