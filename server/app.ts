import 'dotenv/config';
import express, { Request, Response, NextFunction, Express } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import {
  createDefaultContent,
  mergeAndMigrateSiteContent,
  SiteContent,
} from '../src/data/defaultContent.js';
import {
  commitFileToGitHub,
  deleteFileFromGitHub,
  getDetectedVercelGitRepo,
  getGitHubConfig,
  GitHubCommitResult,
  isGitHubConfigured,
  isValidUploadFilename,
  listGitHubUploads,
  readGitHubFileBuffer,
  readGitHubFileText,
  verifyGitHubConnection,
} from './githubSync.js';
import {
  autoCancelNoShowBookings,
  computeUnavailableTables,
  generateBookingCode,
  getHoChiMinhArrivalMs,
  getHoChiMinhNow,
  isValidBookingStatus,
  isValidDateYMD,
  isValidEmail,
  isValidVnPhone,
  loadBlockedTables,
  loadBookings,
  normalizeVnPhone,
  parseTimeToMinutes,
  sanitizeCsvCell,
  saveBlockedTables,
  saveBookings,
  validateBookingTiming,
} from './bookingsStore.js';
import {
  dispatchBookingNotifications,
  dispatchCancellationNotifications,
} from './notifications.js';
import { BlockedTableRecord, BookingRecord } from '../src/types/booking.js';
import { Language } from '../src/i18n/translations.js';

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
  return mergeAndMigrateSiteContent(parsed).content;
}

function redactPublicContent(content: SiteContent): SiteContent {
  return {
    ...content,
    booking: {
      ...content.booking,
      notifications: {
        emailTo: '',
        telegramBotToken: '',
        telegramChatId: '',
        webhookUrl: '',
      },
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

function ensureLocalContentMigrated(): void {
  if (!storageWritable) return;
  try {
    if (!fs.existsSync(CONTENT_FILE)) {
      loadContentFromLocalDisk();
      return;
    }
    const raw = fs.readFileSync(CONTENT_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    const { content: migrated, migrated: needsSave } = mergeAndMigrateSiteContent(parsed);
    if (needsSave) {
      fs.writeFileSync(CONTENT_FILE, JSON.stringify(migrated, null, 2), 'utf8');
      cachedContent = migrated;
      cachedContentAt = Date.now();
    }
  } catch {
    // ignore migration error on malformed disk file
  }
}

async function loadLatestContent(forceFresh = false): Promise<SiteContent> {
  const now = Date.now();
  if (!forceFresh && cachedContent && now - cachedContentAt < GITHUB_READ_CACHE_MS) {
    return cachedContent;
  }

  if (isGitHubConfigured() && (!storageWritable || process.env.VERCEL === '1')) {
    try {
      const remoteRaw = await readGitHubFileText('data/content.json');
      if (remoteRaw) {
        const rawParsed = JSON.parse(remoteRaw) as Partial<SiteContent>;
        const { content: merged, migrated } = mergeAndMigrateSiteContent(rawParsed);
        if (migrated) {
          const base64 = Buffer.from(JSON.stringify(merged, null, 2) + '\n', 'utf8').toString('base64');
          void commitFileToGitHub(
            'data/content.json',
            base64,
            'chore(cms): migrate site content layoutVersion'
          );
        }
        cachedContent = merged;
        cachedContentAt = now;
        return merged;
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

function extractUploadFilename(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  const match = /^\/uploads\/([a-zA-Z0-9._-]+)(?:[?#].*)?$/.exec(trimmed);
  if (!match) return null;
  const name = match[1];
  return isValidUploadFilename(name) ? name : null;
}

function collectUploadFilenames(node: unknown, out = new Set<string>()): Set<string> {
  if (typeof node === 'string') {
    const name = extractUploadFilename(node);
    if (name) out.add(name);
    return out;
  }
  if (Array.isArray(node)) {
    for (const item of node) collectUploadFilenames(item, out);
    return out;
  }
  if (node && typeof node === 'object') {
    for (const val of Object.values(node)) {
      collectUploadFilenames(val, out);
    }
  }
  return out;
}

async function removeUploadedFileFromStorage(
  filename: string,
  reasonMessage: string
): Promise<boolean> {
  if (!isValidUploadFilename(filename)) return false;
  let removed = false;

  if (storageWritable) {
    for (const dir of [PUBLIC_UPLOADS_DIR, LEGACY_UPLOADS_DIR]) {
      const resolved = path.resolve(dir, filename);
      if (resolved.startsWith(dir + path.sep) && fs.existsSync(resolved)) {
        try {
          fs.unlinkSync(resolved);
          removed = true;
        } catch {
          // ignore
        }
      }
      const ext = path.extname(filename).toLowerCase();
      if (['.jpg', '.jpeg', '.png'].includes(ext)) {
        const webpName = `${path.basename(filename, ext)}.webp`;
        const webpResolved = path.resolve(dir, webpName);
        if (webpResolved.startsWith(dir + path.sep) && fs.existsSync(webpResolved)) {
          try {
            fs.unlinkSync(webpResolved);
          } catch {
            // ignore
          }
        }
      }
    }
  }

  if (isGitHubConfigured()) {
    try {
      const ghDel = await deleteFileFromGitHub(`public/uploads/${filename}`, reasonMessage);
      if (ghDel.committed) removed = true;
    } catch {
      // best effort cleanup
    }
  }

  return removed;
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

// Rate limiter for public booking submissions: max 5 bookings per hour per IP
const bookingAttempts = new Map<string, RateEntry>();
const BOOKING_RATE_WINDOW_MS = 60 * 60 * 1000;
const MAX_BOOKINGS_PER_HOUR = 5;

// Rate limiter for booking lookup/self-cancel: max 10 requests per 10 minutes per IP
const lookupAttempts = new Map<string, RateEntry>();
const LOOKUP_RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_LOOKUPS_PER_WINDOW = 10;

function resolvePublicOrigin(req: Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (host) {
    const proto =
      (req.headers['x-forwarded-proto'] as string) || (req.secure ? 'https' : 'http');
    return `${proto}://${host}`;
  }
  return 'https://halmaek.vn';
}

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
  limits: { fileSize: 150 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTS.has(ext) || !ALLOWED_MIMES.has(file.mimetype)) {
      cb(
        new Error(
          'Định dạng tệp không được hỗ trợ. Chỉ chấp nhận jpg, png, webp, gif, svg (tối đa 15MB) và mp4, webm (tối đa 150MB).'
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

  // Ensure initial content seed & one-time layoutVersion=2 migration on writable local environments
  if (storageWritable) {
    ensureLocalContentMigrated();
  }

  // Periodic background auto-cancel job for no-show reservations (every 5 minutes)
  let lastAutoCancelAt = 0;
  const runAutoCancel = async (force = false) => {
    const now = Date.now();
    if (!force && now - lastAutoCancelAt < 60_000) return 0;
    lastAutoCancelAt = now;
    try {
      const content = await loadLatestContent();
      const holdMinutes = Number(content.booking?.holdMinutes ?? 15);
      return await autoCancelNoShowBookings(storageWritable, holdMinutes);
    } catch {
      return 0;
    }
  };
  const autoCancelTimer = setInterval(() => {
    void runAutoCancel(true);
  }, 5 * 60 * 1000);
  if (typeof autoCancelTimer.unref === 'function') {
    autoCancelTimer.unref();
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

  // Public content endpoint with ETag (redacts notification secrets when unauthenticated)
  app.get('/api/content', async (req, res) => {
    const cookies = parseCookies(req);
    const isAdmin = Boolean(verifyToken(cookies[COOKIE_NAME]));
    const fullContent = await loadLatestContent(isAdmin);
    const responseContent = isAdmin ? fullContent : redactPublicContent(fullContent);
    const jsonStr = JSON.stringify(responseContent);
    const etag = `W/"lv6-${crypto.createHash('sha1').update(jsonStr).digest('hex')}"`;

    res.setHeader('Vary', 'Cookie');
    res.setHeader('ETag', etag);
    res.setHeader(
      'Cache-Control',
      isAdmin ? 'private, no-store' : 'public, max-age=0, must-revalidate'
    );

    if (req.headers['if-none-match'] === etag) {
      res.status(304).end();
      return;
    }

    res.json(responseContent);
  });

  // Auth & system capability status
  app.get('/api/me', (req, res) => {
    const cookies = parseCookies(req);
    const session = verifyToken(cookies[COOKIE_NAME]);
    const { isDefault } = getConfiguredPassword();
    const gh = getGitHubConfig();
    const detected = getDetectedVercelGitRepo();
    res.setHeader('Cache-Control', 'private, no-store');
    res.json({
      authenticated: Boolean(session),
      usingDefaultPassword: isDefault,
      storageWritable,
      githubConfigured: Boolean(gh),
      githubRepoLabel: gh
        ? `${gh.owner}/${gh.repo}`
        : detected.owner && detected.repo
        ? `${detected.owner}/${detected.repo}`
        : null,
      githubBranch: gh?.branch || detected.branch || 'main',
      onVercel: process.env.VERCEL === '1',
      hasTokenEnv: Boolean(process.env.GITHUB_TOKEN?.trim()),
    });
  });

  // Live GitHub connectivity & write-permission check (Admin only)
  app.get('/api/github/status', requireAuth, async (_req, res) => {
    const report = await verifyGitHubConnection();
    res.setHeader('Cache-Control', 'private, no-store');
    res.json(report);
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

  // Save full content -> local disk + GitHub direct commit + auto-prune replaced /uploads/ images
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
      const prevContent = await loadLatestContent(true);
      const prevUploads = collectUploadFilenames(prevContent);

      const nextVersion = (payload.meta?.version || 1) + 1;
      const { saved, github } = await persistContent(
        payload,
        `chore(cms): cap nhat noi dung website (v${nextVersion}) tu /admin`
      );

      // Automatically clean up old /uploads/* files that were replaced and are no longer referenced
      const nextUploads = collectUploadFilenames(saved);
      const removedMedia: string[] = [];
      for (const oldName of prevUploads) {
        if (!nextUploads.has(oldName)) {
          const ok = await removeUploadedFileFromStorage(
            oldName,
            `chore(media): xoa anh cu ${oldName} sau khi thay the tu /admin`
          );
          if (ok) removedMedia.push(oldName);
        }
      }

      res.json({
        ...saved,
        _sync: github
          ? {
              mode: 'github',
              committed: github.committed,
              commitSha: github.commitSha,
              commitUrl: github.commitUrl,
              removedMedia,
            }
          : { mode: 'disk', committed: true, removedMedia },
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
      if (!['.mp4', '.webm'].includes(ext) && req.file.size > 15 * 1024 * 1024) {
        res.status(400).json({ error: 'Ảnh vượt quá giới hạn tối đa 15MB.' });
        return;
      }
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

      let replacedTempFile: string | undefined;
      const replaceCandidate = extractUploadFilename(req.body?.replaceUrl);
      if (replaceCandidate && replaceCandidate !== filename) {
        try {
          const latest = await loadLatestContent();
          const savedRefs = collectUploadFilenames(latest);
          // Only delete immediately if the replaced upload isn't referenced by currently live content.json;
          // otherwise PUT /api/content will remove it cleanly when the user saves.
          if (!savedRefs.has(replaceCandidate)) {
            const removed = await removeUploadedFileFromStorage(
              replaceCandidate,
              `chore(media): thay the tep tam ${replaceCandidate} bang ${filename}`
            );
            if (removed) replacedTempFile = replaceCandidate;
          }
        } catch {
          // ignore cleanup failure
        }
      }

      res.json({
        url: `/uploads/${filename}`,
        webpUrl,
        name: filename,
        size: req.file.size,
        githubCommitted: Boolean(githubCommit?.committed),
        commitSha: githubCommit?.commitSha,
        replacedTempFile,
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

    res.setHeader('Cache-Control', 'private, no-store');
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

  // ==========================================================
  // BOOKINGS & TABLE AVAILABILITY API
  // ==========================================================

  // Public: Get booked/blocked table IDs for a given date & time window
  app.get('/api/bookings/availability', async (req, res) => {
    await runAutoCancel();
    const nowHcm = getHoChiMinhNow();
    const date = typeof req.query.date === 'string' && isValidDateYMD(req.query.date)
      ? req.query.date
      : nowHcm.date;
    const time =
      typeof req.query.time === 'string' && parseTimeToMinutes(req.query.time) !== null
        ? req.query.time
        : nowHcm.time;
    const excludeBookingId =
      typeof req.query.excludeBookingId === 'string' ? req.query.excludeBookingId : undefined;

    const content = await loadLatestContent();
    const duration = Math.max(30, Math.min(480, Number(content.booking?.durationMinutes) || 120));
    const [bookings, blockedTables] = await Promise.all([
      loadBookings(storageWritable),
      loadBlockedTables(storageWritable),
    ]);

    const { bookedTableIds, blockedTableIds } = computeUnavailableTables(
      bookings,
      blockedTables,
      date,
      time,
      duration,
      excludeBookingId
    );

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      date,
      time,
      durationMinutes: duration,
      bookedTableIds: Array.from(bookedTableIds),
      blockedTableIds: Array.from(blockedTableIds),
    });
  });

  // Public: Submit a new table reservation
  app.post('/api/bookings', async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;

    // Honeypot anti-spam trap
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(400).json({ error: 'INVALID_REQUEST' });
      return;
    }

    // Rate limit: max 5 bookings per hour per IP
    const ip = getClientIp(req);
    const nowMs = Date.now();
    const rate = bookingAttempts.get(ip);
    if (rate && nowMs < rate.resetAt && rate.count >= MAX_BOOKINGS_PER_HOUR) {
      const waitMin = Math.max(1, Math.ceil((rate.resetAt - nowMs) / 60000));
      res.status(429).json({
        error: 'RATE_LIMITED',
        message: `Bạn đã gửi quá nhiều yêu cầu đặt bàn. Vui lòng thử lại sau ${waitMin} phút hoặc gọi hotline.`,
      });
      return;
    }

    const content = await loadLatestContent();
    const bookingCfg = content.booking;
    if (!bookingCfg.enabled) {
      res.status(403).json({
        error: 'BOOKING_DISABLED',
        message: bookingCfg.disabledMessage.VN,
      });
      return;
    }

    const floorNum = Number(body.floor);
    const floor: 1 | 2 = floorNum === 2 ? 2 : 1;
    const floorDef = bookingCfg.floors.find((f) => f.id === floor);
    if (!floorDef) {
      res.status(400).json({ error: 'INVALID_FLOOR', message: 'Tầng không hợp lệ.' });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2 || name.length > 100) {
      res.status(400).json({
        error: 'INVALID_NAME',
        message: 'Họ tên phải có ít nhất 2 ký tự.',
      });
      return;
    }

    const rawPhone = typeof body.phone === 'string' ? body.phone : '';
    if (!isValidVnPhone(rawPhone)) {
      res.status(400).json({
        error: 'INVALID_PHONE',
        message: 'Số điện thoại chưa đúng.',
      });
      return;
    }
    const phone = normalizeVnPhone(rawPhone);

    const emailRequired = bookingCfg.emailRequired !== false;
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
    if (emailRequired && !email) {
      res.status(400).json({
        error: 'EMAIL_REQUIRED',
        message: 'Vui lòng nhập email để nhận mã xác nhận đặt bàn.',
      });
      return;
    }
    if (email && !isValidEmail(email)) {
      res.status(400).json({
        error: 'INVALID_EMAIL',
        message: 'Email chưa đúng định dạng (ví dụ: ten@email.com).',
      });
      return;
    }

    const guests = Math.floor(Number(body.guests));
    if (!Number.isFinite(guests) || guests < 1 || guests > 100) {
      res.status(400).json({
        error: 'INVALID_GUESTS',
        message: 'Số người đi phải từ 1 đến 100.',
      });
      return;
    }

    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const time = typeof body.time === 'string' ? body.time.trim() : '';
    const timeCheck = validateBookingTiming(date, time, bookingCfg);
    if (!timeCheck.ok) {
      const noticeMsg =
        bookingCfg.minNoticeMinutes === 180
          ? 'Vui lòng đặt trước ít nhất 3 tiếng. Cần gấp, hãy gọi hotline 0985 898 965.'
          : bookingCfg.minNoticeMinutes >= 60 && bookingCfg.minNoticeMinutes % 60 === 0
          ? `Vui lòng đặt trước ít nhất ${Math.round(bookingCfg.minNoticeMinutes / 60)} tiếng. Cần gấp, hãy gọi hotline 0985 898 965.`
          : `Vui lòng đặt trước ít nhất ${bookingCfg.minNoticeMinutes} phút. Cần gấp, hãy gọi hotline 0985 898 965.`;
      const msgMap = {
        invalid: 'Ngày hoặc giờ đến không hợp lệ.',
        timePast: 'Thời gian đến không thể ở trong quá khứ.',
        timeNotice: noticeMsg,
        timeHours: `Giờ mở cửa từ ${bookingCfg.openingHours.open} đến ${bookingCfg.openingHours.close}.`,
      };
      res.status(400).json({
        error: timeCheck.code.toUpperCase(),
        message: msgMap[timeCheck.code],
      });
      return;
    }

    const activeTables = floorDef.tables.filter((t) => t.active);
    const byId = new Map(activeTables.map((t) => [t.id, t]));
    const byNum = new Map(activeTables.map((t) => [t.number, t]));

    const resolvedTables: typeof activeTables = [];
    const seenIds = new Set<string>();

    if (Array.isArray(body.tableIds)) {
      for (const tid of body.tableIds) {
        if (typeof tid === 'string' && byId.has(tid) && !seenIds.has(tid)) {
          seenIds.add(tid);
          resolvedTables.push(byId.get(tid)!);
        } else if (typeof tid === 'string' && tid.trim().length > 0 && !byId.has(tid)) {
          res.status(400).json({
            error: 'INVALID_TABLE',
            message: 'Bàn được chọn không hợp lệ hoặc đã tạm ngưng.',
          });
          return;
        }
      }
    } else if (Array.isArray(body.tableNumbers)) {
      for (const numVal of body.tableNumbers) {
        const num = Number(numVal);
        const found = byNum.get(num);
        if (found && !seenIds.has(found.id)) {
          seenIds.add(found.id);
          resolvedTables.push(found);
        }
      }
    }

    if (resolvedTables.length > bookingCfg.maxTablesPerBooking) {
      res.status(400).json({
        error: 'MAX_TABLES_EXCEEDED',
        message: `Chỉ có thể chọn tối đa ${bookingCfg.maxTablesPerBooking} bàn mỗi lần đặt.`,
      });
      return;
    }

    if (!storageWritable && !isGitHubConfigured()) {
      res.status(503).json({
        error: 'READ_ONLY_STORAGE',
        message: 'Hệ thống đặt bàn trực tuyến tạm thời không thể ghi dữ liệu. Vui lòng gọi hotline.',
      });
      return;
    }

    const duration = Math.max(30, Math.min(480, Number(bookingCfg.durationMinutes) || 120));
    const [existingBookings, blockedTables] = await Promise.all([
      loadBookings(storageWritable),
      loadBlockedTables(storageWritable),
    ]);

    const { bookedTableIds } = computeUnavailableTables(
      existingBookings,
      blockedTables,
      date,
      time,
      duration
    );

    const conflicting = resolvedTables.filter((t) => bookedTableIds.has(t.id));
    if (conflicting.length > 0) {
      res.status(409).json({
        error: 'TABLE_CONFLICT',
        message: `Bàn ${conflicting.map((t) => t.number).join(', ')} vừa có người đặt trong khung giờ này.`,
        conflictingTableIds: conflicting.map((t) => t.id),
        conflictingTableNumbers: conflicting.map((t) => t.number),
      });
      return;
    }

    const preference =
      typeof body.preference === 'string' ? body.preference.trim().slice(0, 120) : '';
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 300) : '';
    const langRaw = typeof body.language === 'string' ? body.language : 'VN';
    const language: Language = langRaw === 'EN' || langRaw === 'KR' ? langRaw : 'VN';

    const existingCodes = new Set(existingBookings.map((b) => b.code));
    let code = generateBookingCode(date);
    for (let i = 0; i < 6 && existingCodes.has(code); i++) {
      code = generateBookingCode(date);
    }

    const nowIso = new Date().toISOString();
    const record: BookingRecord = {
      id: `bk-${crypto.randomUUID()}`,
      code,
      floor,
      tableIds: resolvedTables.map((t) => t.id),
      tableNumbers: resolvedTables.map((t) => t.number).sort((a, b) => a - b),
      name,
      phone,
      email,
      guests,
      date,
      time,
      preference,
      note,
      internalNote: '',
      status: 'new',
      language,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      const nextBookings = [record, ...existingBookings];
      await saveBookings(
        nextBookings,
        storageWritable,
        `chore(booking): dat ban moi ${record.code} - Tang ${record.floor}`
      );

      // Record rate limit hit after successful validation & persistence
      const nextCount = rate && nowMs < rate.resetAt ? rate.count + 1 : 1;
      const nextReset =
        rate && nowMs < rate.resetAt ? rate.resetAt : nowMs + BOOKING_RATE_WINDOW_MS;
      bookingAttempts.set(ip, { count: nextCount, resetAt: nextReset });

      // Async notifications (customer email / admin email / Telegram / webhook)
      dispatchBookingNotifications(record, bookingCfg, {
        content,
        baseUrl: resolvePublicOrigin(req),
      });

      res.status(201).json({ booking: record });
    } catch (err) {
      res.status(500).json({
        error: 'BOOKING_SAVE_FAILED',
        message:
          err instanceof Error
            ? `Không thể lưu đặt bàn: ${err.message}`
            : 'Không thể lưu đặt bàn lúc này.',
      });
    }
  });

  // Public: Self-service lookup reservation by booking code + phone (strictly rate-limited)
  app.post('/api/bookings/lookup', async (req, res) => {
    const ip = getClientIp(req);
    const nowMs = Date.now();
    const rate = lookupAttempts.get(ip);
    if (rate && nowMs < rate.resetAt && rate.count >= MAX_LOOKUPS_PER_WINDOW) {
      res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Bạn đã tra cứu quá nhiều lần. Vui lòng thử lại sau 10 phút.',
      });
      return;
    }
    const nextCount = rate && nowMs < rate.resetAt ? rate.count + 1 : 1;
    const nextReset =
      rate && nowMs < rate.resetAt ? rate.resetAt : nowMs + LOOKUP_RATE_WINDOW_MS;
    lookupAttempts.set(ip, { count: nextCount, resetAt: nextReset });

    const body = (req.body || {}) as Record<string, unknown>;
    const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
    const phone = normalizeVnPhone(typeof body.phone === 'string' ? body.phone : '');

    if (!code || !phone) {
      res.status(404).json({
        error: 'BOOKING_NOT_FOUND',
        message: 'Không tìm thấy đơn đặt bàn khớp với mã và số điện thoại này.',
      });
      return;
    }

    await runAutoCancel();
    const [content, bookings] = await Promise.all([
      loadLatestContent(),
      loadBookings(storageWritable),
    ]);

    const found = bookings.find(
      (b) => b.code.trim().toUpperCase() === code && normalizeVnPhone(b.phone) === phone
    );

    if (!found) {
      res.status(404).json({
        error: 'BOOKING_NOT_FOUND',
        message: 'Không tìm thấy đơn đặt bàn khớp với mã và số điện thoại này.',
      });
      return;
    }

    const cancelBeforeMinutes = Math.max(
      0,
      Number(content.booking?.cancelBeforeMinutes ?? 180)
    );
    const arrivalMs = getHoChiMinhArrivalMs(found.date, found.time);
    const canCancel =
      !['cancelled', 'done'].includes(found.status) &&
      arrivalMs !== null &&
      arrivalMs - Date.now() > cancelBeforeMinutes * 60_000;

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      booking: {
        id: found.id,
        code: found.code,
        floor: found.floor,
        tableNumbers: found.tableNumbers,
        name: found.name,
        phone: found.phone,
        email: found.email || '',
        guests: found.guests,
        date: found.date,
        time: found.time,
        preference: found.preference,
        note: found.note,
        status: found.status,
        cancelReason: found.cancelReason,
        language: found.language,
      },
      canCancel,
      cancelBeforeMinutes,
    });
  });

  // Public: Customer self-cancel by booking code + phone
  app.post('/api/bookings/cancel-by-code', async (req, res) => {
    const ip = getClientIp(req);
    const nowMs = Date.now();
    const rate = lookupAttempts.get(ip);
    if (rate && nowMs < rate.resetAt && rate.count >= MAX_LOOKUPS_PER_WINDOW) {
      res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Bạn đã thao tác quá nhiều lần. Vui lòng thử lại sau 10 phút.',
      });
      return;
    }
    const nextCount = rate && nowMs < rate.resetAt ? rate.count + 1 : 1;
    const nextReset =
      rate && nowMs < rate.resetAt ? rate.resetAt : nowMs + LOOKUP_RATE_WINDOW_MS;
    lookupAttempts.set(ip, { count: nextCount, resetAt: nextReset });

    const body = (req.body || {}) as Record<string, unknown>;
    const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
    const phone = normalizeVnPhone(typeof body.phone === 'string' ? body.phone : '');

    if (!code || !phone) {
      res.status(404).json({
        error: 'BOOKING_NOT_FOUND',
        message: 'Không tìm thấy đơn đặt bàn khớp với mã và số điện thoại này.',
      });
      return;
    }

    if (!storageWritable && !isGitHubConfigured()) {
      res.status(503).json({
        error: 'READ_ONLY_STORAGE',
        message: 'Hệ thống đang bảo trì ghi dữ liệu. Vui lòng gọi hotline 0985 898 965.',
      });
      return;
    }

    const [content, bookings] = await Promise.all([
      loadLatestContent(),
      loadBookings(storageWritable),
    ]);

    const idx = bookings.findIndex(
      (b) => b.code.trim().toUpperCase() === code && normalizeVnPhone(b.phone) === phone
    );

    if (idx === -1) {
      res.status(404).json({
        error: 'BOOKING_NOT_FOUND',
        message: 'Không tìm thấy đơn đặt bàn khớp với mã và số điện thoại này.',
      });
      return;
    }

    const target = bookings[idx];
    if (target.status === 'cancelled') {
      res.status(400).json({
        error: 'ALREADY_CANCELLED',
        message: 'Đơn đặt bàn này đã được hủy trước đó.',
      });
      return;
    }
    if (target.status === 'done') {
      res.status(400).json({
        error: 'ALREADY_COMPLETED',
        message: 'Đơn đặt bàn đã hoàn tất.',
      });
      return;
    }

    const cancelBeforeMinutes = Math.max(
      0,
      Number(content.booking?.cancelBeforeMinutes ?? 180)
    );
    const arrivalMs = getHoChiMinhArrivalMs(target.date, target.time);
    if (arrivalMs === null || arrivalMs - Date.now() <= cancelBeforeMinutes * 60_000) {
      res.status(400).json({
        error: 'TOO_LATE_TO_CANCEL',
        message: 'Đã sát giờ hẹn, vui lòng gọi hotline 0985 898 965 để được hỗ trợ hủy bàn.',
      });
      return;
    }

    const nextBooking: BookingRecord = {
      ...target,
      status: 'cancelled',
      cancelReason: 'customer',
      updatedAt: new Date().toISOString(),
    };
    const nextList = [...bookings];
    nextList[idx] = nextBooking;

    try {
      await saveBookings(
        nextList,
        storageWritable,
        `chore(booking): khach tu huy don ${nextBooking.code}`
      );
      dispatchCancellationNotifications(
        nextBooking,
        content,
        'customer',
        resolvePublicOrigin(req)
      );
      res.json({
        booking: {
          id: nextBooking.id,
          code: nextBooking.code,
          floor: nextBooking.floor,
          tableNumbers: nextBooking.tableNumbers,
          name: nextBooking.name,
          phone: nextBooking.phone,
          email: nextBooking.email || '',
          guests: nextBooking.guests,
          date: nextBooking.date,
          time: nextBooking.time,
          preference: nextBooking.preference,
          note: nextBooking.note,
          status: nextBooking.status,
          cancelReason: nextBooking.cancelReason,
          language: nextBooking.language,
        },
      });
    } catch (err) {
      res.status(500).json({
        error: 'CANCEL_SAVE_FAILED',
        message:
          err instanceof Error
            ? `Không thể hủy đặt bàn: ${err.message}`
            : 'Không thể hủy đặt bàn lúc này.',
      });
    }
  });

  // Admin: List bookings with filters
  app.get('/api/bookings', requireAuth, async (req, res) => {
    await runAutoCancel();
    const all = await loadBookings(storageWritable);
    const dateFrom = typeof req.query.dateFrom === 'string' ? req.query.dateFrom.trim() : '';
    const dateTo = typeof req.query.dateTo === 'string' ? req.query.dateTo.trim() : '';
    const exactDate = typeof req.query.date === 'string' ? req.query.date.trim() : '';
    const floorFilter = typeof req.query.floor === 'string' ? req.query.floor.trim() : '';
    const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

    const filtered = all
      .filter((b) => {
        if (exactDate && b.date !== exactDate) return false;
        if (dateFrom && b.date < dateFrom) return false;
        if (dateTo && b.date > dateTo) return false;
        if (floorFilter === '1' && b.floor !== 1) return false;
        if (floorFilter === '2' && b.floor !== 2) return false;
        if (statusFilter && statusFilter !== 'all' && b.status !== statusFilter) return false;
        if (search) {
          const hay = `${b.code} ${b.name} ${b.phone} ${b.email || ''} ${b.tableNumbers.join(',')} ${b.note}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const counts = {
      total: all.length,
      new: all.filter((b) => b.status === 'new').length,
      confirmed: all.filter((b) => b.status === 'confirmed').length,
      arrived: all.filter((b) => b.status === 'arrived').length,
      seated: all.filter((b) => b.status === 'seated').length,
      done: all.filter((b) => b.status === 'done').length,
      cancelled: all.filter((b) => b.status === 'cancelled').length,
    };

    res.setHeader('Cache-Control', 'private, no-store');
    res.json({ bookings: filtered, counts });
  });

  // Admin: Export bookings CSV (formula-injection protected)
  app.get('/api/bookings/export.csv', requireAuth, async (req, res) => {
    const all = await loadBookings(storageWritable);
    const dateFrom = typeof req.query.dateFrom === 'string' ? req.query.dateFrom.trim() : '';
    const dateTo = typeof req.query.dateTo === 'string' ? req.query.dateTo.trim() : '';
    const floorFilter = typeof req.query.floor === 'string' ? req.query.floor.trim() : '';
    const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim() : '';

    const rows = all
      .filter((b) => {
        if (dateFrom && b.date < dateFrom) return false;
        if (dateTo && b.date > dateTo) return false;
        if (floorFilter === '1' && b.floor !== 1) return false;
        if (floorFilter === '2' && b.floor !== 2) return false;
        if (statusFilter && statusFilter !== 'all' && b.status !== statusFilter) return false;
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const header = [
      'Mã đặt bàn',
      'Trạng thái',
      'Lý do hủy',
      'Ngày đến',
      'Giờ đến',
      'Tầng',
      'Số bàn',
      'Số khách',
      'Họ tên',
      'Số điện thoại',
      'Email',
      'Ưu tiên vị trí',
      'Ghi chú khách',
      'Ghi chú nội bộ',
      'Thời điểm tạo',
    ];

    const lines = [
      header.map(sanitizeCsvCell).join(','),
      ...rows.map((b) =>
        [
          b.code,
          b.status,
          b.cancelReason || '',
          b.date,
          b.time,
          `Tầng ${b.floor}`,
          b.tableNumbers.join(', '),
          b.guests,
          b.name,
          b.phone,
          b.email || '',
          b.preference,
          b.note,
          b.internalNote,
          b.createdAt,
        ]
          .map(sanitizeCsvCell)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="halmaek-bookings-${getHoChiMinhNow().date}.csv"`
    );
    res.send('\uFEFF' + lines.join('\r\n'));
  });

  // Admin: Update booking status / assigned tables / internal note
  app.patch('/api/bookings/:id', requireAuth, async (req, res) => {
    if (!storageWritable && !isGitHubConfigured()) {
      res.status(503).json({ error: 'READ_ONLY_STORAGE' });
      return;
    }
    const id = String(req.params.id || '');
    const body = (req.body || {}) as Record<string, unknown>;
    const bookings = await loadBookings(storageWritable);
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Không tìm thấy đơn đặt bàn.' });
      return;
    }

    const current = bookings[idx];
    const next = { ...current };

    if (typeof body.status === 'string') {
      if (!isValidBookingStatus(body.status)) {
        res.status(400).json({ error: 'Trạng thái đặt bàn không hợp lệ.' });
        return;
      }
      next.status = body.status;
      if (body.status === 'cancelled') {
        if (!next.cancelReason) next.cancelReason = 'admin';
      } else {
        delete next.cancelReason;
      }
    }

    if (typeof body.cancelReason === 'string' && next.status === 'cancelled') {
      next.cancelReason = body.cancelReason.trim().slice(0, 120);
    }

    if (typeof body.email === 'string') {
      const trimmedEmail = body.email.trim().slice(0, 160);
      if (!trimmedEmail || isValidEmail(trimmedEmail)) {
        next.email = trimmedEmail;
      }
    }

    if (typeof body.internalNote === 'string') {
      next.internalNote = body.internalNote.trim().slice(0, 500);
    }

    if (typeof body.note === 'string') {
      next.note = body.note.trim().slice(0, 300);
    }

    if (body.floor === 1 || body.floor === 2) {
      next.floor = body.floor;
    }

    if (Array.isArray(body.tableIds)) {
      const content = await loadLatestContent();
      const floorDef = content.booking.floors.find((f) => f.id === next.floor);
      if (floorDef) {
        const byId = new Map(floorDef.tables.map((t) => [t.id, t]));
        const selected = body.tableIds
          .filter((tid): tid is string => typeof tid === 'string' && byId.has(tid))
          .map((tid) => byId.get(tid)!);
        next.tableIds = selected.map((t) => t.id);
        next.tableNumbers = selected.map((t) => t.number).sort((a, b) => a - b);
      }
    }

    if (typeof body.date === 'string' && isValidDateYMD(body.date)) {
      next.date = body.date;
    }
    if (typeof body.time === 'string' && parseTimeToMinutes(body.time) !== null) {
      next.time = body.time;
    }
    if (body.guests !== undefined) {
      const g = Math.floor(Number(body.guests));
      if (Number.isFinite(g) && g >= 1 && g <= 100) next.guests = g;
    }

    next.updatedAt = new Date().toISOString();
    const updated = [...bookings];
    updated[idx] = next;

    try {
      await saveBookings(
        updated,
        storageWritable,
        `chore(booking): cap nhat don ${next.code} (${next.status})`
      );
      res.json({ booking: next });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Không thể cập nhật đơn đặt bàn.',
      });
    }
  });

  // Admin: Delete a booking
  app.delete('/api/bookings/:id', requireAuth, async (req, res) => {
    if (!storageWritable && !isGitHubConfigured()) {
      res.status(503).json({ error: 'READ_ONLY_STORAGE' });
      return;
    }
    const id = String(req.params.id || '');
    const bookings = await loadBookings(storageWritable);
    const target = bookings.find((b) => b.id === id);
    if (!target) {
      res.status(404).json({ error: 'Không tìm thấy đơn đặt bàn.' });
      return;
    }
    try {
      const remaining = bookings.filter((b) => b.id !== id);
      await saveBookings(
        remaining,
        storageWritable,
        `chore(booking): xoa don ${target.code}`
      );
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Không thể xóa đơn đặt bàn.',
      });
    }
  });

  // Admin: Blocked tables list
  app.get('/api/blocked-tables', requireAuth, async (_req, res) => {
    const items = await loadBlockedTables(storageWritable);
    res.setHeader('Cache-Control', 'private, no-store');
    res.json({ blockedTables: items.sort((a, b) => b.date.localeCompare(a.date)) });
  });

  // Admin: Block a table for maintenance/private event
  app.post('/api/blocked-tables', requireAuth, async (req, res) => {
    if (!storageWritable && !isGitHubConfigured()) {
      res.status(503).json({ error: 'READ_ONLY_STORAGE' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const floor: 1 | 2 = Number(body.floor) === 2 ? 2 : 1;
    const tableId = typeof body.tableId === 'string' ? body.tableId.trim() : '';
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const fromTime = typeof body.fromTime === 'string' ? body.fromTime.trim() : '';
    const toTime = typeof body.toTime === 'string' ? body.toTime.trim() : '';
    const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 200) : '';

    if (!isValidDateYMD(date)) {
      res.status(400).json({ error: 'Ngày khóa bàn không hợp lệ.' });
      return;
    }
    const fromMin = parseTimeToMinutes(fromTime);
    const toMin = parseTimeToMinutes(toTime);
    if (fromMin === null || toMin === null || fromMin >= toMin) {
      res.status(400).json({ error: 'Khoảng giờ khóa bàn không hợp lệ (giờ bắt đầu < giờ kết thúc).' });
      return;
    }

    const content = await loadLatestContent();
    const floorDef = content.booking.floors.find((f) => f.id === floor);
    const table = floorDef?.tables.find((t) => t.id === tableId);
    if (!table) {
      res.status(400).json({ error: 'Không tìm thấy bàn được chọn.' });
      return;
    }

    const item: BlockedTableRecord = {
      id: `blk-${crypto.randomUUID()}`,
      floor,
      tableId: table.id,
      tableNumber: table.number,
      date,
      fromTime,
      toTime,
      reason,
      createdAt: new Date().toISOString(),
    };

    try {
      const existing = await loadBlockedTables(storageWritable);
      await saveBlockedTables(
        [item, ...existing],
        storageWritable,
        `chore(booking): khoa ban ${table.number} (Tang ${floor}) ngay ${date}`
      );
      res.status(201).json({ blockedTable: item });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Không thể lưu khóa bàn.',
      });
    }
  });

  // Admin: Unblock a table
  app.delete('/api/blocked-tables/:id', requireAuth, async (req, res) => {
    if (!storageWritable && !isGitHubConfigured()) {
      res.status(503).json({ error: 'READ_ONLY_STORAGE' });
      return;
    }
    const id = String(req.params.id || '');
    const existing = await loadBlockedTables(storageWritable);
    if (!existing.some((b) => b.id === id)) {
      res.status(404).json({ error: 'Không tìm thấy mục khóa bàn.' });
      return;
    }
    try {
      await saveBlockedTables(
        existing.filter((b) => b.id !== id),
        storageWritable,
        `chore(booking): mo khoa ban (${id})`
      );
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Không thể mở khóa bàn.',
      });
    }
  });

  return app;
}
