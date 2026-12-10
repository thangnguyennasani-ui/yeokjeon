import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { BookingConfig } from '../src/data/defaultContent.js';
import { BlockedTableRecord, BookingRecord, BookingStatus } from '../src/types/booking.js';
import { commitFileToGitHub, isGitHubConfigured, readGitHubFileText } from './githubSync.js';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const BOOKINGS_FILE = path.resolve(DATA_DIR, 'bookings.json');
const BLOCKED_FILE = path.resolve(DATA_DIR, 'blocked-tables.json');

const CACHE_TTL_MS = 5_000;
let cachedBookings: BookingRecord[] | null = null;
let cachedBookingsAt = 0;
let cachedBlocked: BlockedTableRecord[] | null = null;
let cachedBlockedAt = 0;

export function parseTimeToMinutes(hhmm: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hhmm || '').trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function isValidDateYMD(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || '').trim())) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function getHoChiMinhNow(): { date: string; minutes: number; time: string } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const hourNum = Number(map.hour === '24' ? '0' : map.hour || '0');
  const minNum = Number(map.minute || '0');
  const date = `${map.year}-${map.month}-${map.day}`;
  const time = `${String(hourNum).padStart(2, '0')}:${String(minNum).padStart(2, '0')}`;
  return { date, minutes: hourNum * 60 + minNum, time };
}

export function normalizeVnPhone(raw: string): string {
  return String(raw || '').replace(/[\s.-]+/g, '').trim();
}

export function isValidVnPhone(raw: string): boolean {
  const cleaned = normalizeVnPhone(raw);
  return /^(0|\+84)[0-9]{9}$/.test(cleaned);
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(raw || '').trim());
}

export function getHoChiMinhArrivalMs(dateStr: string, timeStr: string): number | null {
  if (!isValidDateYMD(dateStr)) return null;
  const mins = parseTimeToMinutes(timeStr);
  if (mins === null) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const hh = Math.floor(mins / 60);
  const mm = mins % 60;
  // Asia/Ho_Chi_Minh is permanently UTC+7 (no DST)
  return Date.UTC(y, m - 1, d, hh - 7, mm, 0);
}

export function generateBookingCode(dateStr?: string): string {
  const hcmDate =
    dateStr && isValidDateYMD(dateStr) ? dateStr : getHoChiMinhNow().date;
  const yymmdd = hcmDate.replace(/-/g, '').slice(2);
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(4);
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `HM-${yymmdd}-${suffix}`;
}

export async function loadBookings(storageWritable: boolean): Promise<BookingRecord[]> {
  const now = Date.now();
  if (cachedBookings && now - cachedBookingsAt < CACHE_TTL_MS) {
    return cachedBookings;
  }

  if (isGitHubConfigured() && (!storageWritable || process.env.VERCEL === '1')) {
    try {
      const raw = await readGitHubFileText('data/bookings.json');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          cachedBookings = parsed as BookingRecord[];
          cachedBookingsAt = now;
          return cachedBookings;
        }
      }
    } catch {
      // fallback to local
    }
  }

  try {
    if (!fs.existsSync(BOOKINGS_FILE)) {
      if (storageWritable) {
        if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
        fs.writeFileSync(BOOKINGS_FILE, '[]\n', 'utf8');
      }
      cachedBookings = [];
      cachedBookingsAt = now;
      return [];
    }
    const raw = fs.readFileSync(BOOKINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    cachedBookings = Array.isArray(parsed) ? (parsed as BookingRecord[]) : [];
    cachedBookingsAt = now;
    return cachedBookings;
  } catch {
    return [];
  }
}

export async function saveBookings(
  records: BookingRecord[],
  storageWritable: boolean,
  commitMessage: string
): Promise<void> {
  const jsonBody = JSON.stringify(records, null, 2) + '\n';
  if (storageWritable) {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(BOOKINGS_FILE, jsonBody, 'utf8');
  }

  if (isGitHubConfigured()) {
    const base64 = Buffer.from(jsonBody, 'utf8').toString('base64');
    const res = await commitFileToGitHub('data/bookings.json', base64, commitMessage);
    if (!res.committed && !storageWritable) {
      throw new Error(res.error || 'GITHUB_BOOKING_COMMIT_FAILED');
    }
  } else if (!storageWritable) {
    throw new Error('READ_ONLY_STORAGE');
  }

  cachedBookings = records;
  cachedBookingsAt = Date.now();
}

export async function loadBlockedTables(storageWritable: boolean): Promise<BlockedTableRecord[]> {
  const now = Date.now();
  if (cachedBlocked && now - cachedBlockedAt < CACHE_TTL_MS) {
    return cachedBlocked;
  }

  if (isGitHubConfigured() && (!storageWritable || process.env.VERCEL === '1')) {
    try {
      const raw = await readGitHubFileText('data/blocked-tables.json');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          cachedBlocked = parsed as BlockedTableRecord[];
          cachedBlockedAt = now;
          return cachedBlocked;
        }
      }
    } catch {
      // fallback
    }
  }

  try {
    if (!fs.existsSync(BLOCKED_FILE)) {
      if (storageWritable) {
        if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
        fs.writeFileSync(BLOCKED_FILE, '[]\n', 'utf8');
      }
      cachedBlocked = [];
      cachedBlockedAt = now;
      return [];
    }
    const raw = fs.readFileSync(BLOCKED_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    cachedBlocked = Array.isArray(parsed) ? (parsed as BlockedTableRecord[]) : [];
    cachedBlockedAt = now;
    return cachedBlocked;
  } catch {
    return [];
  }
}

export async function saveBlockedTables(
  records: BlockedTableRecord[],
  storageWritable: boolean,
  commitMessage: string
): Promise<void> {
  const jsonBody = JSON.stringify(records, null, 2) + '\n';
  if (storageWritable) {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(BLOCKED_FILE, jsonBody, 'utf8');
  }

  if (isGitHubConfigured()) {
    const base64 = Buffer.from(jsonBody, 'utf8').toString('base64');
    const res = await commitFileToGitHub('data/blocked-tables.json', base64, commitMessage);
    if (!res.committed && !storageWritable) {
      throw new Error(res.error || 'GITHUB_BLOCKED_COMMIT_FAILED');
    }
  } else if (!storageWritable) {
    throw new Error('READ_ONLY_STORAGE');
  }

  cachedBlocked = records;
  cachedBlockedAt = Date.now();
}

export function computeUnavailableTables(
  bookings: BookingRecord[],
  blockedTables: BlockedTableRecord[],
  date: string,
  time: string,
  durationMinutes: number,
  excludeBookingId?: string
): { bookedTableIds: Set<string>; blockedTableIds: Set<string> } {
  const targetMin = parseTimeToMinutes(time);
  const bookedTableIds = new Set<string>();
  const blockedTableIds = new Set<string>();

  if (targetMin === null || !isValidDateYMD(date)) {
    return { bookedTableIds, blockedTableIds };
  }

  for (const b of bookings) {
    if (excludeBookingId && b.id === excludeBookingId) continue;
    if (b.status === 'cancelled') continue;
    if (b.date !== date) continue;
    const bMin = parseTimeToMinutes(b.time);
    if (bMin === null) continue;
    if (Math.abs(targetMin - bMin) < durationMinutes) {
      for (const tid of b.tableIds) {
        bookedTableIds.add(tid);
      }
    }
  }

  for (const bl of blockedTables) {
    if (bl.date !== date) continue;
    const fromMin = parseTimeToMinutes(bl.fromTime);
    const toMin = parseTimeToMinutes(bl.toTime);
    if (fromMin === null || toMin === null) continue;
    if (targetMin < toMin && targetMin + durationMinutes > fromMin) {
      blockedTableIds.add(bl.tableId);
      bookedTableIds.add(bl.tableId);
    }
  }

  return { bookedTableIds, blockedTableIds };
}

export function validateBookingTiming(
  date: string,
  time: string,
  bookingCfg: BookingConfig
): { ok: true } | { ok: false; code: 'timePast' | 'timeNotice' | 'timeHours' | 'invalid' } {
  if (!isValidDateYMD(date)) return { ok: false, code: 'invalid' };
  const targetMin = parseTimeToMinutes(time);
  if (targetMin === null) return { ok: false, code: 'invalid' };

  const openMin = parseTimeToMinutes(bookingCfg.openingHours.open) ?? 600;
  const closeMin = parseTimeToMinutes(bookingCfg.openingHours.close) ?? 1410;
  if (targetMin < openMin || targetMin > closeMin) {
    return { ok: false, code: 'timeHours' };
  }

  const nowHcm = getHoChiMinhNow();
  if (date < nowHcm.date) {
    return { ok: false, code: 'timePast' };
  }
  if (date === nowHcm.date) {
    const diff = targetMin - nowHcm.minutes;
    if (diff < 0) return { ok: false, code: 'timePast' };
    if (diff < bookingCfg.minNoticeMinutes) return { ok: false, code: 'timeNotice' };
  }

  return { ok: true };
}

export function sanitizeCsvCell(val: unknown): string {
  let str = String(val ?? '').replace(/\r\n|\r|\n/g, ' ');
  if (/^[\s]*[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export const BOOKING_STATUS_ORDER: BookingStatus[] = [
  'new',
  'confirmed',
  'arrived',
  'seated',
  'done',
  'cancelled',
];

export function isValidBookingStatus(val: string): val is BookingStatus {
  return (BOOKING_STATUS_ORDER as string[]).includes(val);
}

let autoCancelInFlight: Promise<number> | null = null;

export async function autoCancelNoShowBookings(
  storageWritable: boolean,
  holdMinutes: number
): Promise<number> {
  if (autoCancelInFlight) return autoCancelInFlight;

  autoCancelInFlight = (async () => {
    const safeHold = Math.max(1, Number(holdMinutes) || 15);
    const holdMs = safeHold * 60_000;
    const bookings = await loadBookings(storageWritable);
    if (bookings.length === 0) return 0;

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    let changedCount = 0;

    const updated = bookings.map((b) => {
      if (b.status !== 'new' && b.status !== 'confirmed') {
        return b;
      }
      const arrivalMs = getHoChiMinhArrivalMs(b.date, b.time);
      if (arrivalMs !== null && nowMs > arrivalMs + holdMs) {
        changedCount += 1;
        return {
          ...b,
          status: 'cancelled' as BookingStatus,
          cancelReason: 'no-show',
          updatedAt: nowIso,
        };
      }
      return b;
    });

    if (changedCount > 0 && (storageWritable || isGitHubConfigured())) {
      await saveBookings(
        updated,
        storageWritable,
        `chore(booking): tu dong huy ${changedCount} don qua gio giu ban (no-show)`
      );
    }

    return changedCount;
  })()
    .catch((err) => {
      console.error('[Halmaek AutoCancel Error]', err instanceof Error ? err.message : err);
      return 0;
    })
    .finally(() => {
      autoCancelInFlight = null;
    });

  return autoCancelInFlight;
}
