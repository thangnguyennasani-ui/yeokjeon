import nodemailer from 'nodemailer';
import net from 'net';
import { BookingConfig, SiteContent } from '../src/data/defaultContent.js';
import { Language, TRANSLATIONS } from '../src/i18n/translations.js';
import { BookingRecord } from '../src/types/booking.js';

const DEFAULT_MAPS_URL = 'https://maps.app.goo.gl/U9j7JjXaq36S48rs8';
const DEFAULT_ADDRESS = '138 Lê Lai, Bến Thành, TP. Hồ Chí Minh';
const DEFAULT_HOTLINE = '0985 898 965 / 0969 559 951';
const REPLY_TO_EMAIL = 'admin@yeokjeonvn.com';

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
    if (
      cleanIp === '::1' ||
      cleanIp.startsWith('fc') ||
      cleanIp.startsWith('fd') ||
      cleanIp.startsWith('fe80')
    ) {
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

function createSmtpTransporter() {
  const smtpHost = process.env.SMTP_HOST?.trim();
  if (!smtpHost) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: smtpHost,
    port,
    secure: port === 465,
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });
}

function resolveLogoUrl(content?: SiteContent, baseUrl?: string): string {
  const logoPath = content?.media?.logo || '/assets/logo-biabangoai.png';
  if (/^https?:\/\//i.test(logoPath)) return logoPath;
  const cleanOrigin = (baseUrl || 'https://halmaek.vn').replace(/\/+$/, '');
  const cleanPath = logoPath.startsWith('/') ? logoPath : `/${logoPath}`;
  return `${cleanOrigin}${cleanPath}`;
}

interface EmailLocaleStrings {
  subject: string;
  headerTag: string;
  codeLabel: string;
  customerLabel: string;
  phoneLabel: string;
  emailLabel: string;
  timeLabel: string;
  guestsLabel: string;
  guestsUnit: string;
  floorLabel: string;
  floorPrefix: string;
  tablesLabel: string;
  tablesPrefix: string;
  tablesUnassigned: string;
  preferenceLabel: string;
  noteLabel: string;
  processHeading: string;
  cancelHeading: string;
  hotlineLabel: string;
  addressLabel: string;
  mapBtnLabel: string;
}

function getLocaleStrings(lang: Language, code: string): EmailLocaleStrings {
  if (lang === 'EN') {
    return {
      subject: `Halmaek – Table booking confirmation #${code}`,
      headerTag: 'RESERVATION CONFIRMATION',
      codeLabel: 'BOOKING CODE',
      customerLabel: 'Guest name',
      phoneLabel: 'Phone',
      emailLabel: 'Email',
      timeLabel: 'Arrival time',
      guestsLabel: 'Party size',
      guestsUnit: 'guests',
      floorLabel: 'Area & Table',
      floorPrefix: 'Floor',
      tablesLabel: 'Table(s)',
      tablesPrefix: 'Table',
      tablesUnassigned: 'Assigned on arrival',
      preferenceLabel: 'Seating preference',
      noteLabel: 'Notes',
      processHeading: '4-STEP BOOKING PROCESS',
      cancelHeading: 'CANCELLATION & CHANGE POLICY',
      hotlineLabel: 'Hotline',
      addressLabel: 'Address',
      mapBtnLabel: 'OPEN GOOGLE MAPS DIRECTIONS',
    };
  }
  if (lang === 'KR') {
    return {
      subject: `Halmaek – 예약 확인 #${code}`,
      headerTag: '예약 확인서',
      codeLabel: '예약 번호',
      customerLabel: '성함',
      phoneLabel: '연락처',
      emailLabel: '이메일',
      timeLabel: '도착 시간',
      guestsLabel: '인원',
      guestsUnit: '명',
      floorLabel: '층 / 테이블 번호',
      floorPrefix: '제',
      tablesLabel: '테이블 번호',
      tablesPrefix: '테이블 번호',
      tablesUnassigned: '방문 시 직원이 배정해 드립니다',
      preferenceLabel: '좌석 선호',
      noteLabel: '메모',
      processHeading: '예약 절차 4단계',
      cancelHeading: '변경 / 취소 안내',
      hotlineLabel: '문의 핫라인',
      addressLabel: '매장 주소',
      mapBtnLabel: 'GOOGLE 지도에서 길찾기',
    };
  }
  return {
    subject: `Halmaek – Xác nhận đặt bàn #${code}`,
    headerTag: 'XÁC NHẬN ĐẶT BÀN',
    codeLabel: 'MÃ ĐẶT BÀN',
    customerLabel: 'Khách hàng',
    phoneLabel: 'Số điện thoại',
    emailLabel: 'Email',
    timeLabel: 'Thời gian đến',
    guestsLabel: 'Số lượng khách',
    guestsUnit: 'người',
    floorLabel: 'Khu vực / Bàn',
    floorPrefix: 'Tầng',
    tablesLabel: 'Số bàn',
    tablesPrefix: 'Bàn',
    tablesUnassigned: 'Sắp xếp tại quán',
    preferenceLabel: 'Yêu cầu vị trí',
    noteLabel: 'Ghi chú',
    processHeading: 'QUY TRÌNH ĐẶT BÀN 4 BƯỚC',
    cancelHeading: 'QUY ĐỊNH HỦY / ĐỔI ĐẶT BÀN',
    hotlineLabel: 'Hotline hỗ trợ',
    addressLabel: 'Địa chỉ',
    mapBtnLabel: 'XEM CHỈ ĐƯỜNG GOOGLE MAPS',
  };
}

function buildCustomerConfirmationHtml(
  booking: BookingRecord,
  bookingConfig: BookingConfig,
  content?: SiteContent,
  baseUrl?: string
): string {
  const lang: Language = booking.language === 'EN' || booking.language === 'KR' ? booking.language : 'VN';
  const loc = getLocaleStrings(lang, booking.code);
  const i18nBook = content?.i18n?.[lang]?.bookingPage || TRANSLATIONS[lang].bookingPage;
  const tpl = bookingConfig.emailTemplates?.[lang] || {
    greeting: lang === 'EN' ? 'Hello' : lang === 'KR' ? '안녕하세요' : 'Xin chào',
    intro: '',
    cancelNote: '',
    footerNote: 'Yeokjeon Halmaek Vietnam',
  };

  const logoUrl = resolveLogoUrl(content, baseUrl);
  const mapsUrl = content?.settings?.mapsUrl?.trim() || DEFAULT_MAPS_URL;
  const hotlineText =
    [content?.settings?.hotline1, content?.settings?.hotline2].filter(Boolean).join(' / ') ||
    DEFAULT_HOTLINE;
  const addressText =
    content?.i18n?.[lang]?.footer?.addressValue || DEFAULT_ADDRESS;

  const floorText =
    lang === 'KR' ? `${booking.floor}층` : `${loc.floorPrefix} ${booking.floor}`;
  const tablesText =
    booking.tableNumbers.length > 0
      ? `${loc.tablesPrefix} ${booking.tableNumbers.join(', ')}`
      : loc.tablesUnassigned;

  const stepsHtml = (i18nBook.process?.steps || [])
    .slice(0, 6)
    .map(
      (s, i) => `
      <tr>
        <td style="padding:8px 0;vertical-align:top;width:36px;">
          <span style="display:inline-block;width:26px;height:26px;line-height:26px;text-align:center;border-radius:999px;background:#E60012;color:#ffffff;font-weight:800;font-size:12px;">0${i + 1}</span>
        </td>
        <td style="padding:8px 0 8px 8px;vertical-align:top;">
          <div style="color:#ffffff;font-weight:700;font-size:13px;line-height:1.35;">${escapeHtml(s.title)}</div>
          <div style="color:#b8b8c2;font-size:12px;line-height:1.45;margin-top:2px;">${escapeHtml(s.desc)}</div>
        </td>
      </tr>`
    )
    .join('');

  const cancelItemsHtml = (i18nBook.cancellation?.items || [])
    .slice(0, 6)
    .map(
      (item, i) => `
      <li style="margin:0 0 6px;color:#d4d4dc;font-size:12px;line-height:1.5;">
        <strong style="color:#ffffff;">${i + 1}. ${escapeHtml(item.title)}:</strong> ${escapeHtml(item.desc)}
      </li>`
    )
    .join('');

  return `<!doctype html>
<html lang="${lang === 'KR' ? 'ko' : lang.toLowerCase()}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${escapeHtml(loc.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#070709;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#ffffff;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#070709;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#111115;border:1px solid #2b1619;border-radius:18px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#1d0609 0%,#111115 65%);padding:26px 24px 20px;text-align:center;border-bottom:2px solid #E60012;">
              <div style="display:inline-block;background-color:#ffffff;padding:8px 18px;border-radius:999px;margin-bottom:14px;">
                <img src="${escapeHtml(logoUrl)}" alt="Yeokjeon Halmaek" height="44" style="display:block;height:44px;width:auto;border:0;" />
              </div>
              <div style="font-size:11px;font-weight:800;letter-spacing:2px;color:#ff4d5a;text-transform:uppercase;">${escapeHtml(loc.headerTag)}</div>
              <div style="margin-top:10px;display:inline-block;background-color:#1c0a0d;border:1px solid #E60012;border-radius:12px;padding:12px 24px;">
                <div style="font-size:10px;letter-spacing:1.8px;color:#fda4af;font-weight:700;text-transform:uppercase;">${escapeHtml(loc.codeLabel)}</div>
                <div style="font-size:28px;font-weight:900;letter-spacing:3px;color:#ffffff;margin-top:2px;font-family:'Courier New',monospace;">${escapeHtml(booking.code)}</div>
              </div>
            </td>
          </tr>

          <!-- Greeting -->
          <tr>
            <td style="padding:24px 24px 12px;">
              <p style="margin:0 0 8px;font-size:16px;font-weight:700;color:#ffffff;">
                ${escapeHtml(tpl.greeting)} ${escapeHtml(booking.name)},
              </p>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#d4d4dc;">
                ${escapeHtml(tpl.intro)}
              </p>
            </td>
          </tr>

          <!-- Reservation Details -->
          <tr>
            <td style="padding:10px 24px 18px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#18181f;border:1px solid #2a2a35;border-radius:12px;padding:14px 18px;">
                <tr>
                  <td style="padding:7px 0;color:#9ca3af;font-size:13px;border-bottom:1px solid #262630;">${escapeHtml(loc.timeLabel)}</td>
                  <td style="padding:7px 0;color:#ffffff;font-size:14px;font-weight:800;text-align:right;border-bottom:1px solid #262630;">${escapeHtml(booking.time)} · ${escapeHtml(booking.date)}</td>
                </tr>
                <tr>
                  <td style="padding:7px 0;color:#9ca3af;font-size:13px;border-bottom:1px solid #262630;">${escapeHtml(loc.floorLabel)}</td>
                  <td style="padding:7px 0;color:#ff4d5a;font-size:14px;font-weight:800;text-align:right;border-bottom:1px solid #262630;">${escapeHtml(floorText)} · ${escapeHtml(tablesText)}</td>
                </tr>
                <tr>
                  <td style="padding:7px 0;color:#9ca3af;font-size:13px;border-bottom:1px solid #262630;">${escapeHtml(loc.guestsLabel)}</td>
                  <td style="padding:7px 0;color:#ffffff;font-size:14px;font-weight:700;text-align:right;border-bottom:1px solid #262630;">${booking.guests} ${escapeHtml(loc.guestsUnit)}</td>
                </tr>
                <tr>
                  <td style="padding:7px 0;color:#9ca3af;font-size:13px;border-bottom:1px solid #262630;">${escapeHtml(loc.phoneLabel)}</td>
                  <td style="padding:7px 0;color:#ffffff;font-size:13px;text-align:right;border-bottom:1px solid #262630;">${escapeHtml(booking.phone)}</td>
                </tr>
                ${
                  booking.preference
                    ? `<tr>
                  <td style="padding:7px 0;color:#9ca3af;font-size:13px;border-bottom:1px solid #262630;">${escapeHtml(loc.preferenceLabel)}</td>
                  <td style="padding:7px 0;color:#ffffff;font-size:13px;text-align:right;border-bottom:1px solid #262630;">${escapeHtml(booking.preference)}</td>
                </tr>`
                    : ''
                }
                ${
                  booking.note
                    ? `<tr>
                  <td style="padding:7px 0;color:#9ca3af;font-size:13px;">${escapeHtml(loc.noteLabel)}</td>
                  <td style="padding:7px 0;color:#e4e4ec;font-size:13px;text-align:right;">${escapeHtml(booking.note)}</td>
                </tr>`
                    : ''
                }
              </table>
            </td>
          </tr>

          <!-- 4-Step Process -->
          ${
            stepsHtml
              ? `<tr>
            <td style="padding:6px 24px 16px;">
              <div style="font-size:12px;font-weight:800;letter-spacing:1.4px;color:#ff4d5a;text-transform:uppercase;margin-bottom:8px;">${escapeHtml(loc.processHeading)}</div>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#15151a;border:1px solid #262630;border-radius:12px;padding:12px 16px;">
                ${stepsHtml}
              </table>
            </td>
          </tr>`
              : ''
          }

          <!-- Cancellation Instructions -->
          <tr>
            <td style="padding:6px 24px 18px;">
              <div style="background-color:#1a0b0e;border:1px solid #591620;border-radius:12px;padding:16px 18px;">
                <div style="font-size:12px;font-weight:800;letter-spacing:1.4px;color:#ff4d5a;text-transform:uppercase;margin-bottom:8px;">${escapeHtml(loc.cancelHeading)}</div>
                ${
                  tpl.cancelNote
                    ? `<p style="margin:0 0 10px;color:#ffffff;font-size:13px;line-height:1.5;font-weight:600;">${escapeHtml(tpl.cancelNote)}</p>`
                    : ''
                }
                ${
                  cancelItemsHtml
                    ? `<ul style="margin:0;padding-left:16px;">${cancelItemsHtml}</ul>`
                    : ''
                }
              </div>
            </td>
          </tr>

          <!-- Hotline, Address & Maps CTA -->
          <tr>
            <td style="padding:8px 24px 24px;text-align:center;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #262630;padding-top:18px;">
                <tr>
                  <td style="font-size:13px;color:#d4d4dc;line-height:1.6;">
                    <div><strong style="color:#ffffff;">${escapeHtml(loc.hotlineLabel)}:</strong> <a href="tel:0985898965" style="color:#ff4d5a;text-decoration:none;font-weight:700;">${escapeHtml(hotlineText)}</a></div>
                    <div style="margin-top:4px;"><strong style="color:#ffffff;">${escapeHtml(loc.addressLabel)}:</strong> ${escapeHtml(addressText)}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:14px;">
                    <a href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#E60012;color:#ffffff;text-decoration:none;font-weight:800;font-size:12px;letter-spacing:1px;padding:12px 22px;border-radius:999px;">
                      ${escapeHtml(loc.mapBtnLabel)} →
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:14px;font-size:11px;color:#71717a;">
                    ${escapeHtml(tpl.footerNote)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function dispatchBookingNotifications(
  booking: BookingRecord,
  bookingConfig: BookingConfig,
  options?: { content?: SiteContent; baseUrl?: string }
): void {
  // Run completely async without blocking HTTP response
  void (async () => {
    const tasks: Promise<void>[] = [];
    const transporter = createSmtpTransporter();
    const fromAddr =
      process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@yeokjeonvn.com';

    // 1A. Customer HTML Confirmation Email
    if (
      transporter &&
      booking.email &&
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(booking.email)
    ) {
      tasks.push(
        (async () => {
          const lang: Language =
            booking.language === 'EN' || booking.language === 'KR' ? booking.language : 'VN';
          const loc = getLocaleStrings(lang, booking.code);
          const html = buildCustomerConfirmationHtml(
            booking,
            bookingConfig,
            options?.content,
            options?.baseUrl
          );
          await transporter.sendMail({
            from: fromAddr,
            to: booking.email,
            replyTo: REPLY_TO_EMAIL,
            subject: loc.subject,
            html,
          });
        })().catch((err) => {
          console.error(
            '[Halmaek Customer Email Error]',
            err instanceof Error ? err.message : err
          );
        })
      );
    }

    // 1B. Internal Admin Email via SMTP (Nodemailer)
    const emailTo =
      bookingConfig.notifications?.emailTo?.trim() ||
      process.env.BOOKING_NOTIFY_EMAIL?.trim() ||
      'admin@yeokjeonvn.com';

    if (transporter && emailTo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTo)) {
      tasks.push(
        (async () => {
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
                <tr><td style="padding:6px 0;color:#aaa">Email:</td><td style="padding:6px 0">${escapeHtml(booking.email || '—')}</td></tr>
                <tr><td style="padding:6px 0;color:#aaa">Thời gian đến:</td><td style="padding:6px 0;font-weight:bold">${escapeHtml(booking.time)} · ${escapeHtml(booking.date)}</td></tr>
                <tr><td style="padding:6px 0;color:#aaa">Số lượng khách:</td><td style="padding:6px 0">${booking.guests} người</td></tr>
                <tr><td style="padding:6px 0;color:#aaa">Khu vực / Bàn:</td><td style="padding:6px 0;color:#ff4d5a;font-weight:bold">Tầng ${booking.floor} · ${escapeHtml(tablesText)}</td></tr>
                <tr><td style="padding:6px 0;color:#aaa">Yêu cầu vị trí:</td><td style="padding:6px 0">${escapeHtml(booking.preference || 'Không yêu cầu')}</td></tr>
                <tr><td style="padding:6px 0;color:#aaa">Ghi chú:</td><td style="padding:6px 0">${escapeHtml(booking.note || '—')}</td></tr>
              </table>
            </div>
          `;

          await transporter.sendMail({
            from: fromAddr,
            to: emailTo,
            replyTo: booking.email || REPLY_TO_EMAIL,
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
              booking.email ? `✉️ Email: ${escapeHtml(booking.email)}` : '',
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
                  email: booking.email,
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

export function dispatchCancellationNotifications(
  booking: BookingRecord,
  content: SiteContent,
  cancelledBy: 'customer' | 'admin' | 'no-show',
  baseUrl?: string
): void {
  void (async () => {
    const tasks: Promise<void>[] = [];
    const transporter = createSmtpTransporter();
    const fromAddr =
      process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@yeokjeonvn.com';
    const logoUrl = resolveLogoUrl(content, baseUrl);
    const hotlineText =
      [content?.settings?.hotline1, content?.settings?.hotline2].filter(Boolean).join(' / ') ||
      DEFAULT_HOTLINE;
    const lang: Language =
      booking.language === 'EN' || booking.language === 'KR' ? booking.language : 'VN';

    const subjectByLang: Record<Language, string> = {
      VN: `Halmaek – Xác nhận hủy đặt bàn #${booking.code}`,
      EN: `Halmaek – Table booking cancelled #${booking.code}`,
      KR: `Halmaek – 예약 취소 확인 #${booking.code}`,
    };

    const headingByLang: Record<Language, string> = {
      VN: 'ĐẶT BÀN ĐÃ ĐƯỢC HỦY',
      EN: 'RESERVATION CANCELLED',
      KR: '예약이 취소되었습니다',
    };

    const descByLang: Record<Language, string> = {
      VN: `Đơn đặt bàn #${booking.code} (Tầng ${booking.floor}, lúc ${booking.time} ngày ${booking.date}) của quý khách đã được hủy thành công. Rất mong được đón tiếp quý khách vào dịp khác!`,
      EN: `Your reservation #${booking.code} (Floor ${booking.floor}, at ${booking.time} on ${booking.date}) has been cancelled. We look forward to welcoming you soon!`,
      KR: `예약 #${booking.code}(${booking.floor}층, ${booking.date} ${booking.time})이(가) 정상적으로 취소되었습니다. 다음에 또 뵙겠습니다!`,
    };

    // 1. Customer email on cancellation
    if (
      transporter &&
      booking.email &&
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(booking.email)
    ) {
      tasks.push(
        (async () => {
          const html = `<!doctype html>
<html><body style="margin:0;padding:24px 12px;background:#070709;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#ffffff;">
  <div style="max-width:560px;margin:0 auto;background:#111115;border:1px solid #2b1619;border-radius:16px;padding:26px 24px;text-align:center;">
    <div style="display:inline-block;background:#ffffff;padding:8px 16px;border-radius:999px;margin-bottom:14px;">
      <img src="${escapeHtml(logoUrl)}" alt="Yeokjeon Halmaek" height="40" style="display:block;height:40px;width:auto;border:0;" />
    </div>
    <h2 style="margin:0 0 10px;color:#ff4d5a;font-size:20px;">${escapeHtml(headingByLang[lang])}</h2>
    <p style="margin:0 0 18px;color:#d4d4dc;font-size:14px;line-height:1.6;">${escapeHtml(descByLang[lang])}</p>
    <div style="font-size:12px;color:#9ca3af;">Hotline: <strong style="color:#ffffff;">${escapeHtml(hotlineText)}</strong></div>
  </div>
</body></html>`;

          await transporter.sendMail({
            from: fromAddr,
            to: booking.email,
            replyTo: REPLY_TO_EMAIL,
            subject: subjectByLang[lang],
            html,
          });
        })().catch((err) => {
          console.error('[Halmaek Customer Cancel Email Error]', err instanceof Error ? err.message : err);
        })
      );
    }

    // 2. Admin notification email
    const emailTo =
      content.booking?.notifications?.emailTo?.trim() ||
      process.env.BOOKING_NOTIFY_EMAIL?.trim() ||
      'admin@yeokjeonvn.com';

    if (transporter && emailTo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTo)) {
      tasks.push(
        (async () => {
          const reasonLabel =
            cancelledBy === 'customer'
              ? 'Khách tự hủy qua mã đặt bàn'
              : cancelledBy === 'no-show'
              ? 'Tự động hủy do quá giờ giữ bàn (No-show)'
              : 'Quản trị viên hủy';
          const tablesText =
            booking.tableNumbers.length > 0 ? booking.tableNumbers.join(', ') : 'Chưa chọn';
          const html = `
            <div style="font-family:sans-serif;max-width:540px;margin:0 auto;padding:20px;background:#111;color:#fff;border-radius:10px;border:1px solid #442225">
              <h2 style="margin:0 0 8px;color:#ff4d5a">ĐƠN ĐẶT BÀN ĐÃ HỦY — ${escapeHtml(booking.code)}</h2>
              <p style="margin:0 0 12px;color:#ccc;font-size:13px">${escapeHtml(reasonLabel)}</p>
              <table style="width:100%;font-size:13px;border-collapse:collapse;">
                <tr><td style="padding:4px 0;color:#aaa">Khách:</td><td style="padding:4px 0;font-weight:bold">${escapeHtml(booking.name)} (${escapeHtml(booking.phone)})</td></tr>
                <tr><td style="padding:4px 0;color:#aaa">Thời gian:</td><td style="padding:4px 0">${escapeHtml(booking.time)} · ${escapeHtml(booking.date)}</td></tr>
                <tr><td style="padding:4px 0;color:#aaa">Vị trí giải phóng:</td><td style="padding:4px 0">Tầng ${booking.floor} · Bàn ${escapeHtml(tablesText)}</td></tr>
              </table>
            </div>`;
          await transporter.sendMail({
            from: fromAddr,
            to: emailTo,
            subject: `[Halmaek] Hủy đơn ${booking.code} (${reasonLabel})`,
            html,
          });
        })().catch((err) => {
          console.error('[Halmaek Admin Cancel Email Error]', err instanceof Error ? err.message : err);
        })
      );
    }

    // 3. Telegram notification
    const tgToken =
      process.env.TELEGRAM_BOT_TOKEN?.trim() ||
      content.booking?.notifications?.telegramBotToken?.trim();
    const tgChatId =
      process.env.TELEGRAM_CHAT_ID?.trim() ||
      content.booking?.notifications?.telegramChatId?.trim();

    if (tgToken && tgChatId && cancelledBy === 'customer') {
      tasks.push(
        (async () => {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 5000);
          try {
            const tablesText =
              booking.tableNumbers.length > 0 ? booking.tableNumbers.join(', ') : 'Chưa chọn';
            const message = [
              `❌ <b>KHÁCH TỰ HỦY BÀN — ${escapeHtml(booking.code)}</b>`,
              `👤 ${escapeHtml(booking.name)} · ${escapeHtml(booking.phone)}`,
              `🕒 ${escapeHtml(booking.time)} (${escapeHtml(booking.date)})`,
              `📍 Đã giải phóng: Tầng ${booking.floor} · Bàn ${escapeHtml(tablesText)}`,
            ].join('\n');
            await fetch(
              `https://api.telegram.org/bot${encodeURIComponent(tgToken)}/sendMessage`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: tgChatId, text: message, parse_mode: 'HTML' }),
                signal: controller.signal,
              }
            );
          } finally {
            clearTimeout(timer);
          }
        })().catch(() => {
          // ignore
        })
      );
    }

    await Promise.allSettled(tasks);
  })();
}
