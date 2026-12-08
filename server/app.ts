import 'dotenv/config';
import express, { Request, Response, NextFunction, Express } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { createDefaultContent, SiteContent } from '../src/data/defaultContent';
import {
  commitFileToGitHub,
  deleteFileFromGitHub,
  getGitHubConfig,
  GitHubCommitResult,
  isGitHubConfigured,
  isValidUploadFilename,
  listGitHubUploads,
  readGitHubFileBuffer,
  readGitHubFileText,
} from './githubSync';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const CONTENT_FILE = path.resolve(DATA_DIR, 'content.json');
const PUBLIC_UPLOADS_DIR = path.resolve(ROOT_DIR, 'public', 'uploads');
const LEGACY_UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');

const COOKIE_NAME = 'halmaek_admin_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const DEFAULT_FALLBACK_TOKEN = ['change', 'me'].join('-');
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getConfiguredPassword(): { value: string; isDefault: boolean } {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    return { value: envPass, isDefault: false };
  }
  return { value: DEFAULT_FALLBACK_TOKEN, isDefault: true };
}

function getSessionSecret(): string {
  const explicit = process.env.SESSION_SECRET?.trim();
  if (explicit && explicit.length >= 16) {
    return explicit;
  }
  const { value: adminPass, isDefault } = getConfiguredPassword();
  // Deterministic HMAC key across Vercel serverless instances when ADMIN_PASSWORD is configured
  if (!isDefault) {
    const scope =
      process.env.GITHUB_REPO?.trim() ||
      process.env.VERCEL_PROJECT_ID?.trim() ||
      'halmaek-admin';
    return crypto
      .createHmac('sha256', adminPass)
      .update(`halmaek-session-key:${scope}`)
      .digest('hex');
  }
  return EPHEMERAL_SECRET;
}

function timingSafeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function mergeContentWithDefaults(parsed: Partial<SiteContent> | null | undefined): SiteContent {
  const defaults = createDefaultContent();
  if (!parsed || typeof parsed !== 'object') return defaults;
  return {
    ...defaults,
    ...parsed,
    media: { ...defaults.media, ...(parsed.media || {}) },
    mediaAlts: { ...defaults.mediaAlts, ...(parsed.mediaAlts || {}) },
    i18n: {
      VN: { ...defaults.i18n.VN, ...(parsed.i18n?.VN || {}) },
      EN: { ...defaults.i18n.EN, ...(parsed.i18n?.EN || {}) },
      CN: { ...defaults.i18n.CN, ...(parsed.i18n?.CN || {}) },
    },
    menuConfig: {
      ...defaults.menuConfig,
      ...(parsed.menuConfig || {}),
    },
    settings: {
      ...defaults.settings,
      ...(parsed.settings || {}),
      seo: {
        VN: { ...defaults.settings.seo.VN, ...(parsed.settings?.seo?.VN || {}) },
        EN: { ...defaults.settings.seo.EN, ...(parsed.settings?.seo?.EN || {}) },
        CN: { ...defaults.settings.seo.CN, ...(parsed.settings?.seo?.CN || {}) },
      },
    },
    meta: {
      ...defaults.meta,
      ...(parsed.meta || {}),
    },
  };
}

function checkLocalStorageWritable(): boolean {
  if (process.env.VERCEL === '1') {
    return false;
  }
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(PUBLIC_UPLOADS_DIR)) {
      fs.mkdirSync(PUBLIC_UPLOADS_DIR, { recursive: true });
    }
    const probe = path.join(DATA_DIR, '.write-probe');
    fs.writeFileSync(probe, 'ok', 'utf8');
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

const storageWritable = checkLocalStorageWritable();

let cachedContent: SiteContent | null = null;
let cachedContentAt = 0;
const GITHUB_READ_CACHE_MS = 10_000;

function loadContentFromLocalDisk(): SiteContent {
  try {
    if (!fs.existsSync(CONTENT_FILE)) {
      const defaults = createDefaultContent();
      if (storageWritable) {
        fs.writeFileSync(CONTENT_FILE, JSON.stringify(defaults, null, 2), 'utf8');
      }
      return defaults;
    }
    const raw = fs.readFileSync(CONTENT_FILE, 'utf8');
    return mergeContentWithDefaults(JSON.parse(raw) as Partial<SiteContent>);
  } catch {
    return createDefaultContent();
  }
}

async function loadLatestContent(): Promise<SiteContent> {
  const now = Date.now();
  if (cachedContent && now - cachedContentAt < GITHUB_READ_CACHE_MS) {
    return cachedContent;
  }

  if (isGitHubConfigured() && (!storageWritable || process.env.VERCEL === '1')) {
    try {
      const remoteRaw = await readGitHubFileText('data/content.json');
      if (remoteRaw) {
        const parsed = mergeContentWithDefaults(JSON.parse(remoteRaw) as Partial<SiteContent>);
        cachedContent = parsed;
        cachedContentAt = now;
        return parsed;
      }
    } catch {
      // fallback to local bundled file
    }
  }

  const local = loadContentFromLocalDisk();
  cachedContent = local;
  cachedContentAt = now;
  return local;
}

async function persistContent(
  nextContent: SiteContent,
  commitMessage: string
): Promise<{ saved: SiteContent; github: GitHubCommitResult | null }> {
  const cleanPayload = { ...nextContent } as SiteContent & { _sync?: unknown };
  delete cleanPayload._sync;

  const stamped: SiteContent = {
    ...cleanPayload,
    meta: {
      lastSaved: new Date().toISOString(),
      version: (cleanPayload.meta?.version || 1) + 1,
    },
  };

  const jsonBody = JSON.stringify(stamped, null, 2);

  if (storageWritable) {
    fs.writeFileSync(CONTENT_FILE, jsonBody, 'utf8');
  }

  let githubResult: GitHubCommitResult | null = null;
  if (isGitHubConfigured()) {
    const base64 = Buffer.from(jsonBody + '\n', 'utf8').toString('base64');
    githubResult = await commitFileToGitHub('data/content.json', base64, commitMessage);
    if (!githubResult.committed && !storageWritable) {
      throw new Error(githubResult.error || 'GITHUB_COMMIT_FAILED');
    }
  } else if (!storageWritable) {
    throw new Error('READ_ONLY_STORAGE');
  }

  cachedContent = stamped;
  cachedContentAt = Date.now();
  return { saved: stamped, github: githubResult };
}

// Signed session token helpers
function signToken(payload: { role: string; exp: number }): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string | undefined): { role: string; exp: number } | null {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(data)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as {
      role: string;
      exp: number;
    };
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      result[k] = decodeURIComponent(v);
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  return req.secure || req.headers['x-forwarded-proto'] === 'https';
}

function setSessionCookie(req: Request, res: Response, token: string) {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  if (isHttpsRequest(req)) {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=${encodeURIComponent(
        token
      )}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${maxAgeSec}`
    );
  } else {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSec}`
    );
  }
}

function clearSessionCookie(req: Request, res: Response) {
  if (isHttpsRequest(req)) {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=0`
    );
  } else {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`
    );
  }
}

// Rate limiter: max 5 failed login attempts per 10 minutes per IP
interface RateEntry {
  count: number;
  resetAt: number;
}
const loginAttempts = new Map<string, RateEntry>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const cookies = parseCookies(req);
  const session = verifyToken(cookies[COOKIE_NAME]);
  if (!session) {
    res.status(401).json({ error: 'Chưa đăng nhập hoặc phiên làm việc đã hết hạn.' });
    return;
  }

  // CSRF defense on mutating requests
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const xrw = req.headers['x-requested-with'];
    const origin = req.headers.origin;
    const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
    const originMatchesHost =
      origin && host
        ? (() => {
            try {
              return new URL(origin).host === host;
            } catch {
              return false;
            }
          })()
        : false;
    if (xrw !== 'XMLHttpRequest' && !originMatchesHost) {
      res.status(403).json({ error: 'Yêu cầu không hợp lệ (CSRF check).' });
      return;
    }
  }

  next();
}

const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.mp4', '.webm']);
const ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
]);

const EXT_TO_CONTENT_TYPE: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

function sanitizeUploadFilename(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase();
  const rawBase = path.basename(originalName, ext);
  const safeBase =
    rawBase
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase()
      .slice(0, 48) || 'media';
  return `${Date.now()}-${safeBase}${ext}`;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTS.has(ext) || !ALLOWED_MIMES.has(file.mimetype)) {
      cb(
        new Error(
          'Định dạng tệp không được hỗ trợ. Chỉ chấp nhận jpg, png, webp, gif, svg, mp4, webm (tối đa 15MB).'
        )
      );
      return;
    }
    cb(null, true);
  },
});

export function createApiApp(): Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));

  // Ensure initial content seed on writable local environments
  if (storageWritable && !fs.existsSync(CONTENT_FILE)) {
    loadContentFromLocalDisk();
  }

  // Add X-Robots-Tag on /admin routes
  app.use('/admin', (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
  });

  // Serve uploaded files from local disk or GitHub raw fallback (for newly uploaded media on Vercel before rebuild)
  app.get('/uploads/:name', async (req, res, next) => {
    const rawName = String(req.params.name || '');
    if (!isValidUploadFilename(rawName)) {
      res.status(400).send('Invalid filename');
      return;
    }

    const ext = path.extname(rawName).toLowerCase();
    const contentType = EXT_TO_CONTENT_TYPE[ext];
    if (!contentType) {
      res.status(404).send('Not found');
      return;
    }

    const candidates = [
      { dir: PUBLIC_UPLOADS_DIR, file: path.resolve(PUBLIC_UPLOADS_DIR, rawName) },
      { dir: LEGACY_UPLOADS_DIR, file: path.resolve(LEGACY_UPLOADS_DIR, rawName) },
    ];

    for (const c of candidates) {
      if (c.file.startsWith(c.dir + path.sep) && fs.existsSync(c.file)) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Type', contentType);
        if (ext === '.svg') {
          res.setHeader('Content-Security-Policy', 'sandbox');
        }
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.sendFile(c.file);
        return;
      }
    }

    if (isGitHubConfigured()) {
      const buf = await readGitHubFileBuffer(`public/uploads/${rawName}`);
      if (buf) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Type', contentType);
        if (ext === '.svg') {
          res.setHeader('Content-Security-Policy', 'sandbox');
        }
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.send(buf);
        return;
      }
    }

    next();
  });

  // Public content endpoint with ETag
  app.get('/api/content', async (req, res) => {
    const content = await loadLatestContent();
    const jsonStr = JSON.stringify(content);
    const etag = `W/"${crypto.createHash('sha1').update(jsonStr).digest('hex')}"`;

    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');

    if (req.headers['if-none-match'] === etag) {
      res.status(304).end();
      return;
    }

    res.json(content);
  });

  // Auth & system capability status
  app.get('/api/me', (req, res) => {
    const cookies = parseCookies(req);
    const session = verifyToken(cookies[COOKIE_NAME]);
    const { isDefault } = getConfiguredPassword();
    const gh = getGitHubConfig();
    res.json({
      authenticated: Boolean(session),
      usingDefaultPassword: isDefault,
      storageWritable,
      githubConfigured: Boolean(gh),
      githubRepoLabel: gh ? `${gh.owner}/${gh.repo}` : null,
      githubBranch: gh?.branch || 'main',
      onVercel: process.env.VERCEL === '1',
    });
  });

  // Login with rate limiting
  app.post('/api/login', (req, res) => {
    const ip = getClientIp(req);
    const now = Date.now();
    const record = loginAttempts.get(ip);

    if (record && now < record.resetAt && record.count >= MAX_ATTEMPTS) {
      const waitMin = Math.ceil((record.resetAt - now) / 60000);
      res.status(429).json({
        error: `Quá nhiều lần thử sai. Vui lòng thử lại sau ${waitMin} phút.`,
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const { value: expectedPassword } = getConfiguredPassword();

    if (!password || !timingSafeCompare(password, expectedPassword)) {
      const nextCount = record && now < record.resetAt ? record.count + 1 : 1;
      const nextReset = record && now < record.resetAt ? record.resetAt : now + RATE_WINDOW_MS;
      loginAttempts.set(ip, { count: nextCount, resetAt: nextReset });
      const remaining = Math.max(0, MAX_ATTEMPTS - nextCount);
      res.status(401).json({
        error:
          remaining > 0
            ? `Mật khẩu không đúng. Còn ${remaining} lần thử.`
            : 'Đã vượt quá 5 lần thử sai. Vui lòng đợi 10 phút.',
      });
      return;
    }

    loginAttempts.delete(ip);
    const token = signToken({ role: 'admin', exp: Date.now() + SESSION_TTL_MS });
    setSessionCookie(req, res, token);
    res.json({ ok: true });
  });

  // Logout
  app.post('/api/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // Save full content -> local disk + GitHub direct commit
  app.put('/api/content', requireAuth, async (req, res) => {
    const payload = req.body as SiteContent;
    if (!payload || typeof payload !== 'object' || !payload.i18n || !payload.media) {
      res.status(400).json({ error: 'Dữ liệu nội dung không hợp lệ.' });
      return;
    }

    const remoteAvailable = storageWritable || isGitHubConfigured();
    if (!remoteAvailable) {
      res.status(503).json({
        error: 'READ_ONLY_STORAGE',
        message: 'Máy chủ ở chế độ chỉ đọc và chưa cấu hình GitHub Sync.',
      });
      return;
    }

    try {
      const nextVersion = (payload.meta?.version || 1) + 1;
      const { saved, github } = await persistContent(
        payload,
        `chore(cms): cap nhat noi dung website (v${nextVersion}) tu /admin`
      );
      res.json({
        ...saved,
        _sync: github
          ? {
              mode: 'github',
              committed: github.committed,
              commitSha: github.commitSha,
              commitUrl: github.commitUrl,
            }
          : { mode: 'disk', committed: true },
      });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? `Không thể lưu nội dung lên GitHub/máy chủ: ${err.message}`
            : 'Không thể lưu tệp content.json.',
      });
    }
  });

  // Reset to factory defaults
  app.post('/api/content/reset', requireAuth, async (_req, res) => {
    if (!storageWritable && !isGitHubConfigured()) {
      res.status(503).json({ error: 'READ_ONLY_STORAGE' });
      return;
    }
    try {
      const defaults = createDefaultContent();
      const { saved, github } = await persistContent(
        defaults,
        'chore(cms): khoi phuc noi dung mac dinh tu /admin'
      );
      res.json({
        ...saved,
        _sync: github
          ? { mode: 'github', committed: github.committed, commitSha: github.commitSha }
          : { mode: 'disk', committed: true },
      });
    } catch {
      res.status(500).json({ error: 'Không thể khôi phục dữ liệu mặc định.' });
    }
  });

  // Export backup JSON
  app.get('/api/content/export', requireAuth, async (_req, res) => {
    const content = await loadLatestContent();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="halmaek-backup-${new Date().toISOString().slice(0, 10)}.json"`
    );
    res.send(JSON.stringify(content, null, 2));
  });

  // Import backup JSON
  app.post('/api/content/import', requireAuth, async (req, res) => {
    const payload = req.body as SiteContent;
    if (!payload || typeof payload !== 'object' || !payload.i18n || !payload.media) {
      res.status(400).json({ error: 'Tệp sao lưu JSON không đúng cấu trúc.' });
      return;
    }
    if (!storageWritable && !isGitHubConfigured()) {
      res.status(503).json({ error: 'READ_ONLY_STORAGE' });
      return;
    }
    try {
      const { saved, github } = await persistContent(
        payload,
        'chore(cms): nhap du lieu sao luu JSON tu /admin'
      );
      res.json({
        ...saved,
        _sync: github
          ? { mode: 'github', committed: github.committed, commitSha: github.commitSha }
          : { mode: 'disk', committed: true },
      });
    } catch {
      res.status(500).json({ error: 'Không thể nhập dữ liệu sao lưu.' });
    }
  });

  // Upload media file -> public/uploads/ (disk and/or GitHub source)
  app.post('/api/upload', requireAuth, (req, res) => {
    if (!storageWritable && !isGitHubConfigured()) {
      res.status(503).json({ error: 'READ_ONLY_STORAGE' });
      return;
    }

    upload.single('file')(req, res, async (err: unknown) => {
      if (err) {
        const msg = err instanceof Error ? err.message : 'Lỗi tải tệp lên.';
        res.status(400).json({ error: msg });
        return;
      }
      if (!req.file || !req.file.buffer) {
        res.status(400).json({ error: 'Chưa chọn tệp để tải lên.' });
        return;
      }

      const filename = sanitizeUploadFilename(req.file.originalname);
      const ext = path.extname(filename).toLowerCase();
      let fileBuffer = req.file.buffer;

      // Sanitize SVG uploads
      if (ext === '.svg') {
        try {
          const svgRaw = fileBuffer.toString('utf8');
          const sanitized = svgRaw
            .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
            .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
          fileBuffer = Buffer.from(sanitized, 'utf8');
        } catch {
          // ignore
        }
      }

      if (storageWritable) {
        if (!fs.existsSync(PUBLIC_UPLOADS_DIR)) {
          fs.mkdirSync(PUBLIC_UPLOADS_DIR, { recursive: true });
        }
        const targetPath = path.resolve(PUBLIC_UPLOADS_DIR, filename);
        if (!targetPath.startsWith(PUBLIC_UPLOADS_DIR + path.sep)) {
          res.status(400).json({ error: 'Đường dẫn tệp không hợp lệ.' });
          return;
        }
        fs.writeFileSync(targetPath, fileBuffer);
      }

      let githubCommit: GitHubCommitResult | null = null;
      if (isGitHubConfigured()) {
        githubCommit = await commitFileToGitHub(
          `public/uploads/${filename}`,
          fileBuffer.toString('base64'),
          `chore(media): tai anh ${filename} tu /admin`
        );
        if (!githubCommit.committed && !storageWritable) {
          res.status(500).json({
            error: githubCommit.error || 'Không thể đẩy tệp ảnh lên GitHub.',
          });
          return;
        }
      }

      // Optional .webp copy via sharp if available locally
      let webpUrl: string | undefined;
      if (['.jpg', '.jpeg', '.png'].includes(ext) && storageWritable) {
        try {
          const sharpPkg = 'sharp';
          const sharpMod = (await import(/* @vite-ignore */ sharpPkg).catch(() => null)) as {
            default?: (input: Buffer) => {
              webp: (opts: { quality: number }) => { toBuffer: () => Promise<Buffer> };
            };
          } | null;
          if (sharpMod?.default) {
            const webpName = `${path.basename(filename, ext)}.webp`;
            const webpBuffer = await sharpMod.default(fileBuffer).webp({ quality: 84 }).toBuffer();
            const webpPath = path.resolve(PUBLIC_UPLOADS_DIR, webpName);
            fs.writeFileSync(webpPath, webpBuffer);
            webpUrl = `/uploads/${webpName}`;
          }
        } catch {
          // sharp optional
        }
      }

      res.json({
        url: `/uploads/${filename}`,
        webpUrl,
        name: filename,
        size: req.file.size,
        githubCommitted: Boolean(githubCommit?.committed),
        commitSha: githubCommit?.commitSha,
      });
    });
  });

  // List uploaded files
  app.get('/api/uploads', requireAuth, async (_req, res) => {
    const fileMap = new Map<
      string,
      { name: string; url: string; size: number; createdAt: string }
    >();

    // Read local directories if present
    for (const dir of [PUBLIC_UPLOADS_DIR, LEGACY_UPLOADS_DIR]) {
      if (fs.existsSync(dir)) {
        try {
          const entries = fs.readdirSync(dir, { withFileTypes: true });
          for (const e of entries) {
            if (!e.isFile() || e.name.startsWith('.') || !isValidUploadFilename(e.name)) continue;
            const full = path.resolve(dir, e.name);
            const stat = fs.statSync(full);
            fileMap.set(e.name, {
              name: e.name,
              url: `/uploads/${e.name}`,
              size: stat.size,
              createdAt: stat.mtime.toISOString(),
            });
          }
        } catch {
          // ignore
        }
      }
    }

    // Merge remote GitHub uploads when configured
    if (isGitHubConfigured()) {
      try {
        const ghFiles = await listGitHubUploads();
        for (const f of ghFiles) {
          if (!fileMap.has(f.name)) {
            fileMap.set(f.name, f);
          }
        }
      } catch {
        // ignore
      }
    }

    const files = Array.from(fileMap.values()).sort((a, b) =>
      b.name.localeCompare(a.name)
    );

    res.json({
      files,
      storageWritable: storageWritable || isGitHubConfigured(),
    });
  });

  // Delete uploaded file (with strict path confinement)
  app.delete('/api/uploads/:name', requireAuth, async (req, res) => {
    if (!storageWritable && !isGitHubConfigured()) {
      res.status(503).json({ error: 'READ_ONLY_STORAGE' });
      return;
    }
    const rawName = String(req.params.name || '');
    if (!isValidUploadFilename(rawName)) {
      res.status(400).json({ error: 'Tên tệp không hợp lệ.' });
      return;
    }

    try {
      if (storageWritable) {
        for (const dir of [PUBLIC_UPLOADS_DIR, LEGACY_UPLOADS_DIR]) {
          const resolved = path.resolve(dir, rawName);
          if (resolved.startsWith(dir + path.sep) && fs.existsSync(resolved)) {
            fs.unlinkSync(resolved);
          }
        }
      }

      if (isGitHubConfigured()) {
        const ghDel = await deleteFileFromGitHub(
          `public/uploads/${rawName}`,
          `chore(media): xoa tep ${rawName} tu /admin`
        );
        if (!ghDel.committed && !storageWritable) {
          res.status(500).json({ error: ghDel.error || 'Không thể xóa tệp trên GitHub.' });
          return;
        }
      }

      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Không thể xóa tệp.' });
    }
  });

  return app;
}
