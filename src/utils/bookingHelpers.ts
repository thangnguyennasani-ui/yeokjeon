import { BookingConfig, TableSpot } from '../data/defaultContent';
import { BookingRecord } from '../types/booking';

export function parseTimeToMinutes(hhmm: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hhmm || '').trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatMinutesToHHMM(totalMin: number): string {
  const clamped = ((totalMin % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getHoChiMinhNowClient(): { date: string; minutes: number; time: string } {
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
  const h = Number(map.hour === '24' ? '0' : map.hour || '0');
  const m = Number(map.minute || '0');
  const date = `${map.year}-${map.month}-${map.day}`;
  return {
    date,
    minutes: h * 60 + m,
    time: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
  };
}

function addDaysYMD(ymd: string, days: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function getDefaultBookingDateTime(bookingCfg: BookingConfig): {
  date: string;
  time: string;
} {
  const now = getHoChiMinhNowClient();
  const openMin = parseTimeToMinutes(bookingCfg.openingHours.open) ?? 600;
  const closeMin = parseTimeToMinutes(bookingCfg.openingHours.close) ?? 1410;
  const rawNotice = Number(bookingCfg.minNoticeMinutes);
  const notice = Number.isFinite(rawNotice) ? Math.max(0, rawNotice) : 180;

  const earliest = now.minutes + notice;
  // Next full half-hour (:00 or :30)
  const nextHalfHour = Math.ceil(earliest / 30) * 30;

  if (nextHalfHour <= openMin) {
    return { date: now.date, time: formatMinutesToHHMM(openMin) };
  }
  if (nextHalfHour <= closeMin) {
    return { date: now.date, time: formatMinutesToHHMM(nextHalfHour) };
  }
  return { date: addDaysYMD(now.date, 1), time: formatMinutesToHHMM(openMin) };
}

export function normalizeVnPhoneClient(raw: string): string {
  return String(raw || '').replace(/[\s.-]+/g, '').trim();
}

export function isValidVnPhoneClient(raw: string): boolean {
  return /^(0|\+84)[0-9]{9}$/.test(normalizeVnPhoneClient(raw));
}

export function isValidEmailClient(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(raw || '').trim());
}

export function formatMinNoticeError(
  templateError: string,
  minNoticeMinutes: number,
  lang: 'VN' | 'EN' | 'KR',
  hotline: string
): string {
  if (minNoticeMinutes === 180 || minNoticeMinutes <= 0) {
    return templateError;
  }
  const isWholeHours = minNoticeMinutes >= 60 && minNoticeMinutes % 60 === 0;
  const hrs = Math.round(minNoticeMinutes / 60);
  if (lang === 'EN') {
    const span = isWholeHours
      ? `${hrs} ${hrs === 1 ? 'hour' : 'hours'}`
      : `${minNoticeMinutes} minutes`;
    return `Please book at least ${span} in advance. For urgent requests, call hotline ${hotline}.`;
  }
  if (lang === 'KR') {
    const span = isWholeHours ? `${hrs}시간` : `${minNoticeMinutes}분`;
    return `최소 ${span} 전에 예약해 주세요. 급한 경우 핫라인 ${hotline} 로 전화해 주세요.`;
  }
  const span = isWholeHours ? `${hrs} tiếng` : `${minNoticeMinutes} phút`;
  return `Vui lòng đặt trước ít nhất ${span}. Cần gấp, hãy gọi hotline ${hotline}.`;
}

export function validateBookingDateTimeClient(
  date: string,
  time: string,
  bookingCfg: BookingConfig
): 'timePast' | 'timeNotice' | 'timeHours' | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'timePast';
  const targetMin = parseTimeToMinutes(time);
  if (targetMin === null) return 'timeHours';

  const openMin = parseTimeToMinutes(bookingCfg.openingHours.open) ?? 600;
  const closeMin = parseTimeToMinutes(bookingCfg.openingHours.close) ?? 1410;
  if (targetMin < openMin || targetMin > closeMin) return 'timeHours';

  const now = getHoChiMinhNowClient();
  if (date < now.date) return 'timePast';
  if (date === now.date) {
    const diff = targetMin - now.minutes;
    if (diff < 0) return 'timePast';
    if (diff < bookingCfg.minNoticeMinutes) return 'timeNotice';
  }
  return null;
}

export function parseTableNumbersInput(raw: string): number[] {
  const tokens = raw
    .split(/[,\s;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const nums: number[] = [];
  const seen = new Set<number>();
  for (const tok of tokens) {
    const n = Number(tok);
    if (Number.isInteger(n) && n > 0 && !seen.has(n)) {
      seen.add(n);
      nums.push(n);
    }
  }
  return nums;
}

export function findSuggestedTables(
  tables: TableSpot[],
  bookedSet: Set<string>,
  guests: number,
  maxTables: number
): { recommendedIds: string[]; highlightIds: string[] } {
  const available = tables.filter((t) => t.active && !bookedSet.has(t.id));
  if (available.length === 0) return { recommendedIds: [], highlightIds: [] };

  // 1. Highlight up to 3 best single-table candidates (or largest available)
  const fitting = available
    .filter((t) => t.seats >= guests)
    .sort((a, b) => a.seats - b.seats || a.number - b.number);

  if (fitting.length > 0) {
    return {
      recommendedIds: [fitting[0].id],
      highlightIds: fitting.slice(0, 3).map((t) => t.id),
    };
  }

  // 2. Need multiple tables to seat `guests`: prefer adjacent numbers / largest capacity
  const bySeats = [...available].sort((a, b) => b.seats - a.seats || a.number - b.number);
  const picked: TableSpot[] = [];
  let sum = 0;
  for (const t of bySeats) {
    if (picked.length >= maxTables) break;
    picked.push(t);
    sum += t.seats;
    if (sum >= guests) break;
  }

  return {
    recommendedIds: picked.map((t) => t.id),
    highlightIds: picked.slice(0, 3).map((t) => t.id),
  };
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsUtcStamp(dateStr: string, timeStr: string, offsetMinutes = 0): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  // Asia/Ho_Chi_Minh is UTC+7
  const utcMs = Date.UTC(y, m - 1, d, hh - 7, mm + offsetMinutes, 0);
  const dt = new Date(utcMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(
    dt.getUTCHours()
  )}${pad(dt.getUTCMinutes())}00Z`;
}

export function downloadBookingIcs(
  booking: BookingRecord,
  durationMinutes: number,
  address: string
): void {
  const startUtc = toIcsUtcStamp(booking.date, booking.time, 0);
  const endUtc = toIcsUtcStamp(booking.date, booking.time, durationMinutes || 120);
  const nowUtc = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const tablesStr =
    booking.tableNumbers.length > 0 ? `Bàn ${booking.tableNumbers.join(', ')}` : 'Chờ xếp bàn';
  const summary = `Halmaek Bia Bà Ngoại - ${booking.code} (Tầng ${booking.floor} · ${tablesStr})`;
  const desc = [
    `Mã đặt bàn: ${booking.code}`,
    `Số khách: ${booking.guests}`,
    `Tầng ${booking.floor} · ${tablesStr}`,
    booking.note ? `Ghi chú: ${booking.note}` : '',
    'Hotline: 0985 898 965 / 0969 559 951',
  ]
    .filter(Boolean)
    .join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Yeokjeon Halmaek Vietnam//Booking//VI',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${booking.id}@yeokjeonvn.com`,
    `DTSTAMP:${nowUtc}`,
    `DTSTART:${startUtc}`,
    `DTEND:${endUtc}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(address)}`,
    `DESCRIPTION:${escapeIcsText(desc)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `halmaek-booking-${booking.code}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
