import nodemailer from 'nodemailer';
import net from 'net';
import { BookingConfig } from '../src/data/defaultContent';
import { BookingRecord } from '../src/types/booking';

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isPrivateOrLocalHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower === '0.0.0.0' ||
    lower === '::1' ||
    lower === '[::1]'
  ) {
    return true;
  }

  const cleanIp = lower.replace(/^\[|\]$/g, '');
  if (net.isIPv4(cleanIp)) {
    const parts = cleanIp.split('.').map(Number);
    if (
      parts[0] === 127 ||
      parts[0] === 10 ||
      parts[0] === 0 ||
      (parts[0] === 169 && parts[1] === 254) ||
      (parts[0] === 192 && parts[1] === 168) ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31)
    ) {
      return true;
    }
  }
  if (net.isIPv6(cleanIp)) {
    if (cleanIp === '::1' || cleanIp.startsWith('fc') || cleanIp.startsWith('fd') || cleanIp.startsWith('fe80')) {
      return true;
    }
  }
  return false;
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    if (isPrivateOrLocalHost(u.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

export function dispatchBookingNotifications(
  booking: BookingRecord,
  bookingConfig: BookingConfig
): void {
  // Run completely async without blocking HTTP response
  void (async () => {
    const tasks: Promise<void>[] = [];

    // 1. Email via SMTP (Nodemailer)
    const smtpHost = process.env.SMTP_HOST?.trim();
    const emailTo =
      bookingConfig.notifications?.emailTo?.trim() ||
      process.env.BOOKING_NOTIFY_EMAIL?.trim() ||
      'admin@yeokjeonvn.com';

    if (smtpHost && emailTo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTo)) {
      tasks.push(
        (async () => {
          const port = Number(process.env.SMTP_PORT || 587);
          const transporter = nodemailer.createTransport({
            host: smtpHost,
            port,
            secure: port === 465,
            auth:
              process.env.SMTP_USER && process.env.SMTP_PASS
                ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
                : undefined,
          });

          const tablesText =
            booking.tableNumbers.length > 0
              ? `Bàn ${booking.tableNumbers.join(', ')}`
              : 'Chưa chọn bàn cụ thể';

          const html = `
            <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:20px;background:#111;color:#fff;border-radius:10px;border:1px solid #333">
              <div style="border-bottom:2px solid #E60012;padding-bottom:12px;margin-bottom:16px">
                <h2 style="margin:0;color:#fff">ĐẶT BÀN MỚI — ${escapeHtml(booking.code)}</h2>
                <p style="margin:4px 0 0;color:#aaa;font-size:13px">Yeokjeon Halmaek Bia Bà Ngoại</p>
              </div>
              <table style="width:100%;border-collapse:collapse;font-size:14px">
                <tr><td style="padding:6px 0;color:#aaa">Khách hàng:</td><td style="padding:6px 0;font-weight:bold">${escapeHtml(booking.name)}</td></tr>
                <tr><td style="padding:6px 0;color:#aaa">Số điện thoại:</td><td style="padding:6px 0;font-weight:bold">${escapeHtml(booking.phone)}</td></tr>
                <tr><td style="padding:6px 0;color:#aaa">Thời gian đến:</td><td style="padding:6px 0;font-weight:bold">${escapeHtml(booking.time)} · ${escapeHtml(booking.date)}</td></tr>
                <tr><td style="padding:6px 0;color:#aaa">Số lượng khách:</td><td style="padding:6px 0">${booking.guests} người</td></tr>
                <tr><td style="padding:6px 0;color:#aaa">Khu vực / Bàn:</td><td style="padding:6px 0;color:#ff4d5a;font-weight:bold">Tầng ${booking.floor} · ${escapeHtml(tablesText)}</td></tr>
                <tr><td style="padding:6px 0;color:#aaa">Yêu cầu vị trí:</td><td style="padding:6px 0">${escapeHtml(booking.preference || 'Không yêu cầu')}</td></tr>
                <tr><td style="padding:6px 0;color:#aaa">Ghi chú:</td><td style="padding:6px 0">${escapeHtml(booking.note || '—')}</td></tr>
              </table>
            </div>
          `;

          await transporter.sendMail({
            from: process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@yeokjeonvn.com',
            to: emailTo,
            subject: `[Halmaek] Đặt bàn mới ${booking.code} - Tầng ${booking.floor} (${booking.guests} khách)`,
            html,
          });
        })().catch((err) => {
          console.error('[Halmaek Booking Email Error]', err instanceof Error ? err.message : err);
        })
      );
    }

    // 2. Telegram Bot Notification
    const tgToken =
      process.env.TELEGRAM_BOT_TOKEN?.trim() ||
      bookingConfig.notifications?.telegramBotToken?.trim();
    const tgChatId =
      process.env.TELEGRAM_CHAT_ID?.trim() ||
      bookingConfig.notifications?.telegramChatId?.trim();

    if (tgToken && tgChatId) {
      tasks.push(
        (async () => {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 5000);
          try {
            const tablesText =
              booking.tableNumbers.length > 0
                ? booking.tableNumbers.join(', ')
                : 'Chưa chọn';
            const message = [
              `🍺 <b>ĐẶT BÀN MỚI — ${escapeHtml(booking.code)}</b>`,
              `👤 Khách: <b>${escapeHtml(booking.name)}</b>`,
              `📞 SĐT: <b>${escapeHtml(booking.phone)}</b>`,
              `🕒 Giờ đến: <b>${escapeHtml(booking.time)}</b> (${escapeHtml(booking.date)})`,
              `👥 Số khách: <b>${booking.guests} người</b>`,
              `📍 Vị trí: <b>Tầng ${booking.floor} · Bàn ${escapeHtml(tablesText)}</b>`,
              booking.preference ? `🏷️ Ưu tiên: ${escapeHtml(booking.preference)}` : '',
              booking.note ? `📝 Ghi chú: ${escapeHtml(booking.note)}` : '',
            ]
              .filter(Boolean)
              .join('\n');

            await fetch(
              `https://api.telegram.org/bot${encodeURIComponent(tgToken)}/sendMessage`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  chat_id: tgChatId,
                  text: message,
                  parse_mode: 'HTML',
                }),
                signal: controller.signal,
              }
            );
          } finally {
            clearTimeout(timer);
          }
        })().catch((err) => {
          console.error('[Halmaek Booking Telegram Error]', err instanceof Error ? err.message : err);
        })
      );
    }

    // 3. Generic Webhook URL
    const webhookUrl =
      process.env.BOOKING_WEBHOOK_URL?.trim() ||
      bookingConfig.notifications?.webhookUrl?.trim();

    if (webhookUrl && isSafeWebhookUrl(webhookUrl)) {
      tasks.push(
        (async () => {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 5000);
          try {
            await fetch(webhookUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                event: 'booking.created',
                booking: {
                  id: booking.id,
                  code: booking.code,
                  floor: booking.floor,
                  tableNumbers: booking.tableNumbers,
                  name: booking.name,
                  phone: booking.phone,
                  guests: booking.guests,
                  date: booking.date,
                  time: booking.time,
                  preference: booking.preference,
                  note: booking.note,
                  status: booking.status,
                  createdAt: booking.createdAt,
                },
              }),
              signal: controller.signal,
            });
          } finally {
            clearTimeout(timer);
          }
        })().catch((err) => {
          console.error('[Halmaek Booking Webhook Error]', err instanceof Error ? err.message : err);
        })
      );
    }

    await Promise.allSettled(tasks);
  })();
}
