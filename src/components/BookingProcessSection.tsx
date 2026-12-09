import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  MapPin,
  PhoneCall,
  QrCode,
  Beer,
  Info,
  Phone,
  Mail,
  Search,
  X,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  CalendarX2,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { MotionTitle } from './MotionTitle';
import { BookingRecord, BookingStatus } from '../types/booking';

interface BookingProcessSectionProps {
  onBookingCancelled?: () => void;
}

interface LookupResult {
  booking: Pick<
    BookingRecord,
    | 'id'
    | 'code'
    | 'floor'
    | 'tableNumbers'
    | 'name'
    | 'phone'
    | 'email'
    | 'guests'
    | 'date'
    | 'time'
    | 'preference'
    | 'note'
    | 'status'
    | 'cancelReason'
    | 'language'
  >;
  canCancel: boolean;
  cancelBeforeMinutes: number;
}

const STEP_ICONS = [MapPin, PhoneCall, QrCode, Beer];

export const BookingProcessSection: React.FC<BookingProcessSectionProps> = ({
  onBookingCancelled,
}) => {
  const { language, t } = useLanguage();
  const { content } = useContent();
  const prefersReducedMotion = useReducedMotion();

  const copy = t.bookingPage;
  const processCopy = copy.process;
  const cancelCopy = copy.cancellation;
  const modalCopy = copy.lookupModal;

  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupCode, setLookupCode] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [justCancelled, setJustCancelled] = useState(false);

  const hotline1 = content.settings.hotline1 || '0985 898 965';
  const hotline2 = content.settings.hotline2 || '0969 559 951';
  const tel1 = hotline1.replace(/\s+/g, '');
  const cancelEmail = 'admin@yeokjeonvn.com';
  const emailSubject =
    language === 'EN'
      ? 'Halmaek - Request to change / cancel booking'
      : language === 'CN'
      ? 'Halmaek - 更改 / 取消预订申请'
      : 'Halmaek - Yêu cầu đổi / hủy đặt bàn';
  const mailtoHref = `mailto:${cancelEmail}?subject=${encodeURIComponent(emailSubject)}`;

  const openModal = () => {
    setLookupOpen(true);
    setLookupError('');
    setConfirmingCancel(false);
    setJustCancelled(false);
  };

  const closeModal = () => {
    if (lookupLoading || cancelling) return;
    setLookupOpen(false);
    setConfirmingCancel(false);
  };

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lookupLoading) return;

    const cleanCode = lookupCode.trim().toUpperCase();
    const cleanPhone = lookupPhone.trim();
    if (!cleanCode || !cleanPhone) {
      setLookupError(modalCopy.notFoundError);
      return;
    }

    setLookupLoading(true);
    setLookupError('');
    setLookupResult(null);
    setConfirmingCancel(false);
    setJustCancelled(false);

    try {
      const res = await fetch('/api/bookings/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: cleanCode, phone: cleanPhone }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        setLookupError(data?.message || modalCopy.rateLimitedError);
        return;
      }
      if (!res.ok || !data?.booking) {
        setLookupError(modalCopy.notFoundError);
        return;
      }
      setLookupResult(data as LookupResult);
    } catch {
      setLookupError(modalCopy.notFoundError);
    } finally {
      setLookupLoading(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!lookupResult || cancelling) return;
    setCancelling(true);
    setLookupError('');
    try {
      const res = await fetch('/api/bookings/cancel-by-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: lookupResult.booking.code,
          phone: lookupPhone.trim() || lookupResult.booking.phone,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.booking) {
        setLookupError(data?.message || modalCopy.tooLateMsg);
        setConfirmingCancel(false);
        return;
      }
      setLookupResult((prev) =>
        prev ? { ...prev, booking: data.booking, canCancel: false } : null
      );
      setConfirmingCancel(false);
      setJustCancelled(true);
      onBookingCancelled?.();
    } catch {
      setLookupError(modalCopy.tooLateMsg);
    } finally {
      setCancelling(false);
    }
  };

  const getStatusLabel = (status: BookingStatus): string => {
    const map: Record<BookingStatus, Record<'VN' | 'EN' | 'CN', string>> = {
      new: { VN: 'Chờ xác nhận', EN: 'Pending', CN: '待确认' },
      confirmed: { VN: 'Đã xác nhận', EN: 'Confirmed', CN: '已确认' },
      arrived: { VN: 'Đã đến', EN: 'Arrived', CN: '已到店' },
      seated: { VN: 'Đang phục vụ', EN: 'Seated', CN: '已入座' },
      done: { VN: 'Hoàn thành', EN: 'Completed', CN: '已完成' },
      cancelled: { VN: modalCopy.cancelledBadge, EN: modalCopy.cancelledBadge, CN: modalCopy.cancelledBadge },
    };
    return map[status]?.[language] || status;
  };

  return (
    <section className="px-4 sm:px-6 mt-24 pb-20">
      <div className="max-w-[1280px] mx-auto space-y-20">
        {/* B1) QUY TRÌNH ĐẶT BÀN */}
        <div>
          <div className="text-center max-w-[680px] mx-auto mb-12">
            <p className="font-display font-bold text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#E60012] mb-2">
              {processCopy.eyebrow}
            </p>
            <div className="inline-flex flex-col items-center">
              <MotionTitle
                as="h2"
                lines={[{ segments: [{ text: processCopy.title }] }]}
                className="font-black text-3xl sm:text-4xl md:text-[42px] tracking-tight text-white uppercase leading-[1.08]"
              />
              <svg
                viewBox="0 0 240 14"
                fill="none"
                aria-hidden="true"
                className="w-40 sm:w-48 h-3 mt-1.5"
              >
                <motion.path
                  d="M12 8 C70 5, 136 11, 184 7"
                  stroke="#E60012"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.circle
                  cx="202"
                  cy="8"
                  r="2.5"
                  fill="#E60012"
                  initial={prefersReducedMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ delay: 0.45 }}
                />
              </svg>
            </div>
            <p className="mt-3 text-sm text-[#B8B8B8] leading-relaxed">
              {processCopy.subtitle}
            </p>
          </div>

          {/* Responsive Timeline */}
          <div className="relative">
            {/* Desktop Horizontal Connecting Track */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-[44px] left-[12.5%] right-[12.5%] h-[2px] bg-white/10 overflow-hidden pointer-events-none"
            >
              <motion.div
                className="h-full w-full bg-gradient-to-r from-[#E60012] via-[#ff4b58] to-[#E60012] origin-left"
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            {/* Mobile Vertical Connecting Track */}
            <div
              aria-hidden="true"
              className="lg:hidden absolute top-6 bottom-6 left-[19px] w-[2px] bg-white/10 overflow-hidden pointer-events-none"
            >
              <motion.div
                className="w-full h-full bg-gradient-to-b from-[#E60012] via-[#ff4b58] to-[#E60012] origin-top"
                initial={prefersReducedMotion ? { scaleY: 1 } : { scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 lg:gap-6 relative z-10">
              {processCopy.steps.map((step, idx) => {
                const Icon = STEP_ICONS[idx % STEP_ICONS.length];
                const stepNum = String(idx + 1).padStart(2, '0');
                return (
                  <div key={`${stepNum}-${step.title}`} className="flex lg:block gap-4 items-stretch">
                    {/* Mobile Timeline Node */}
                    <div className="lg:hidden pt-5 shrink-0">
                      <div className="w-10 h-10 rounded-full bg-[#15080A] border-2 border-[#E60012] flex items-center justify-center shadow-[0_0_16px_rgba(230,0,18,0.35)]">
                        <Icon className="w-4 h-4 text-[#FF5C6A]" />
                      </div>
                    </div>

                    <motion.div
                      initial={
                        prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }
                      }
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.48,
                        delay: prefersReducedMotion ? 0 : idx * 0.1,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="group flex-1 bg-[#121212] border border-white/12 hover:border-[#E60012]/65 rounded-[12px] p-5 sm:p-6 transition-all duration-300 lg:hover:-translate-y-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.45)] hover:shadow-[0_20px_42px_rgba(230,0,18,0.16)]"
                    >
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <div className="hidden lg:flex w-11 h-11 rounded-[10px] bg-[#1C0B0D] border border-[#E60012]/45 group-hover:bg-[#E60012] group-hover:border-[#E60012] items-center justify-center transition-colors duration-300">
                          <Icon className="w-5 h-5 text-[#FF5C6A] group-hover:text-white transition-colors duration-300" />
                        </div>
                        <span
                          className="font-display font-black text-4xl sm:text-[44px] leading-none tabular-nums select-none text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.22)] group-hover:text-[#E60012] group-hover:[-webkit-text-stroke:0px] transition-all duration-300"
                        >
                          {stepNum}
                        </span>
                      </div>

                      <h3 className="font-display font-black text-base sm:text-lg uppercase text-white tracking-tight mb-2 group-hover:text-[#FF8A93] transition-colors">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-[#B8B8B8] leading-relaxed">
                        {step.desc}
                      </p>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Muted Info Note */}
          {processCopy.note && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.4 }}
              className="mt-6 bg-[#141416] border border-white/10 rounded-[10px] px-4 sm:px-5 py-3.5 flex items-start sm:items-center gap-3 text-xs sm:text-sm text-[#B8B8B8]"
            >
              <Info className="w-4 h-4 text-[#E60012] shrink-0 mt-0.5 sm:mt-0" />
              <p className="leading-relaxed">{processCopy.note}</p>
            </motion.div>
          )}
        </div>

        {/* B2) QUY TRÌNH HỦY / ĐỔI ĐẶT BÀN */}
        <div>
          <div className="text-center max-w-[680px] mx-auto mb-10">
            <p className="font-display font-bold text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#E60012] mb-2">
              {cancelCopy.eyebrow}
            </p>
            <div className="inline-flex flex-col items-center">
              <MotionTitle
                as="h2"
                lines={[{ segments: [{ text: cancelCopy.title }] }]}
                className="font-black text-3xl sm:text-4xl md:text-[42px] tracking-tight text-white uppercase leading-[1.08]"
              />
              <svg
                viewBox="0 0 240 14"
                fill="none"
                aria-hidden="true"
                className="w-40 sm:w-48 h-3 mt-1.5"
              >
                <motion.path
                  d="M12 8 C72 5, 138 11, 188 7"
                  stroke="#E60012"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </div>
            <p className="mt-3 text-sm text-[#B8B8B8] leading-relaxed">
              {cancelCopy.subtitle}
            </p>
          </div>

          <motion.div
            initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.5 }}
            className="relative bg-[#111114]/95 backdrop-blur-md border border-[#E60012]/35 rounded-[14px] p-6 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#E60012]/10 blur-3xl"
            />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Policy Items */}
              <div className="lg:col-span-7 space-y-4">
                {cancelCopy.items.map((item, idx) => (
                  <div
                    key={`${idx}-${item.title}`}
                    className="flex items-start gap-3.5 pb-3.5 border-b border-white/8 last:border-b-0 last:pb-0"
                  >
                    <span className="w-7 h-7 rounded-[7px] bg-[#E60012]/15 border border-[#E60012]/45 text-[#FF6B77] font-display font-black text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-[#B8B8B8] mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right: Contact Card */}
              <div className="lg:col-span-5 bg-[#180A0C] border border-[#E60012]/40 rounded-[12px] p-5 sm:p-6 space-y-4">
                <div>
                  <h3 className="font-display font-black text-lg uppercase text-white tracking-tight">
                    {cancelCopy.contactTitle}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#CCCCCC] mt-1.5 leading-relaxed">
                    {cancelCopy.contactDesc}
                  </p>
                </div>

                <div className="bg-black/35 border border-white/10 rounded-[8px] px-4 py-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#9A9A9A]">{t.footer.hotlineLabel}:</span>
                    <span className="font-bold text-white tabular-nums">
                      {hotline1} / {hotline2}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#9A9A9A]">Email:</span>
                    <span className="font-semibold text-[#FF8A93]">{cancelEmail}</span>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <a
                    href={`tel:${tel1}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#E60012] hover:bg-[#B3000F] text-white font-display font-extrabold text-xs uppercase tracking-wider py-3 px-4 rounded-[8px] shadow-[0_8px_22px_rgba(230,0,18,0.35)] transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{cancelCopy.callHotlineBtn}</span>
                  </a>

                  <a
                    href={mailtoHref}
                    className="w-full inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/12 border border-white/20 hover:border-white/40 text-white font-bold text-xs uppercase tracking-wider py-3 px-4 rounded-[8px] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#FF6B77]" />
                    <span>{cancelCopy.emailCancelBtn}</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Subtle Lookup / Self-Cancel Link */}
          <div className="mt-4 flex justify-center sm:justify-end">
            <button
              type="button"
              onClick={openModal}
              className="inline-flex items-center gap-2 text-xs sm:text-[13px] text-[#B8B8B8] hover:text-white underline underline-offset-4 decoration-[#E60012]/70 hover:decoration-[#E60012] transition-colors cursor-pointer py-1"
            >
              <Search className="w-3.5 h-3.5 text-[#E60012]" />
              <span>{cancelCopy.lookupLink}</span>
            </button>
          </div>
        </div>
      </div>

      {/* B3) Self-Service Lookup & Cancel Modal */}
      <AnimatePresence>
        {lookupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="lookup-modal-title"
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }
              }
              transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
              className="w-full max-w-[480px] bg-[#121215] border border-[#E60012]/40 rounded-[14px] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.85)] relative"
            >
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-[#CCCCCC] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="pr-8 mb-5">
                <h3
                  id="lookup-modal-title"
                  className="font-display font-black text-xl uppercase text-white"
                >
                  {modalCopy.title}
                </h3>
                <p className="text-xs text-[#9E9E9E] mt-1 leading-relaxed">
                  {modalCopy.subtitle}
                </p>
              </div>

              <form onSubmit={handleLookupSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="lookup-code"
                      className="block text-xs font-bold text-[#D4D4D4] mb-1.5"
                    >
                      {modalCopy.codeLabel}
                    </label>
                    <input
                      id="lookup-code"
                      type="text"
                      value={lookupCode}
                      onChange={(e) => {
                        setLookupCode(e.target.value.toUpperCase());
                        if (lookupError) setLookupError('');
                      }}
                      placeholder={modalCopy.codePlaceholder}
                      className="w-full bg-[#1A1A1F] border border-white/15 focus:border-[#E60012] rounded-[7px] px-3 py-2.5 text-sm text-white placeholder-[#6D6D6D] font-mono uppercase focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="lookup-phone"
                      className="block text-xs font-bold text-[#D4D4D4] mb-1.5"
                    >
                      {modalCopy.phoneLabel}
                    </label>
                    <input
                      id="lookup-phone"
                      type="tel"
                      value={lookupPhone}
                      onChange={(e) => {
                        setLookupPhone(e.target.value);
                        if (lookupError) setLookupError('');
                      }}
                      placeholder={modalCopy.phonePlaceholder}
                      className="w-full bg-[#1A1A1F] border border-white/15 focus:border-[#E60012] rounded-[7px] px-3 py-2.5 text-sm text-white placeholder-[#6D6D6D] tabular-nums focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#E60012] hover:bg-[#B3000F] disabled:opacity-60 text-white font-display font-extrabold text-xs uppercase tracking-wider py-3 px-4 rounded-[7px] transition-colors cursor-pointer"
                >
                  {lookupLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{modalCopy.searchingBtn}</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      <span>{modalCopy.searchBtn}</span>
                    </>
                  )}
                </button>
              </form>

              {lookupError && (
                <div className="mt-4 bg-[#E60012]/15 border border-[#E60012]/45 rounded-[8px] p-3 text-xs text-[#FF8A93] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#E60012] shrink-0 mt-0.5" />
                  <span>{lookupError}</span>
                </div>
              )}

              {lookupResult && (
                <div className="mt-5 pt-5 border-t border-white/10 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono font-black text-base text-white tracking-wider">
                      {lookupResult.booking.code}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-[5px] text-[11px] font-bold uppercase ${
                        lookupResult.booking.status === 'cancelled'
                          ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                          : lookupResult.booking.status === 'done'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                      }`}
                    >
                      {getStatusLabel(lookupResult.booking.status)}
                    </span>
                  </div>

                  <div className="bg-[#18181D] border border-white/10 rounded-[9px] p-4 space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#8E8E8E]">{copy.form.nameLabel}:</span>
                      <span className="font-bold text-white">{lookupResult.booking.name}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#8E8E8E]">{copy.form.dateTimeLabel}:</span>
                      <span className="font-bold text-white tabular-nums">
                        {lookupResult.booking.time} · {lookupResult.booking.date}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#8E8E8E]">{copy.form.floorLabel}:</span>
                      <span className="font-bold text-[#FF6B77]">
                        {copy.floorLabel} {lookupResult.booking.floor}
                        {lookupResult.booking.tableNumbers.length > 0
                          ? ` · ${lookupResult.booking.tableNumbers.join(', ')}`
                          : ''}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#8E8E8E]">{copy.form.guestsLabel}:</span>
                      <span className="font-bold text-white tabular-nums">
                        {lookupResult.booking.guests} {copy.seatsUnit}
                      </span>
                    </div>
                    {lookupResult.booking.email && (
                      <div className="flex justify-between gap-2">
                        <span className="text-[#8E8E8E]">{copy.form.emailLabel}:</span>
                        <span className="text-white truncate">{lookupResult.booking.email}</span>
                      </div>
                    )}
                  </div>

                  {justCancelled && (
                    <div className="bg-emerald-500/15 border border-emerald-500/40 rounded-[8px] p-3 text-xs text-emerald-200 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{modalCopy.cancelSuccessMsg}</span>
                    </div>
                  )}

                  {lookupResult.booking.status !== 'cancelled' &&
                    lookupResult.booking.status !== 'done' && (
                      <>
                        {lookupResult.canCancel ? (
                          !confirmingCancel ? (
                            <button
                              type="button"
                              onClick={() => setConfirmingCancel(true)}
                              className="w-full inline-flex items-center justify-center gap-2 bg-[#E60012]/15 hover:bg-[#E60012] border border-[#E60012]/60 text-[#FF8A93] hover:text-white font-display font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-[7px] transition-colors cursor-pointer"
                            >
                              <CalendarX2 className="w-4 h-4" />
                              <span>{modalCopy.cancelBtn}</span>
                            </button>
                          ) : (
                            <div className="bg-[#1C0B0D] border border-[#E60012]/50 rounded-[9px] p-4 space-y-3">
                              <div>
                                <p className="font-bold text-sm text-white">
                                  {modalCopy.confirmTitle}
                                </p>
                                <p className="text-xs text-[#CCCCCC] mt-1 leading-relaxed">
                                  {modalCopy.confirmDesc}
                                </p>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  disabled={cancelling}
                                  onClick={handleConfirmCancel}
                                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#E60012] hover:bg-[#B3000F] disabled:opacity-60 text-white font-bold text-xs py-2.5 px-3 rounded-[6px] cursor-pointer"
                                >
                                  {cancelling && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                  <span>{modalCopy.confirmCancelBtn}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={cancelling}
                                  onClick={() => setConfirmingCancel(false)}
                                  className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold text-xs py-2.5 px-3 rounded-[6px] cursor-pointer"
                                >
                                  {modalCopy.keepBookingBtn}
                                </button>
                              </div>
                            </div>
                          )
                        ) : (
                          <div className="bg-amber-500/12 border border-amber-500/35 rounded-[8px] p-3 text-xs text-amber-200 flex items-start gap-2">
                            <Phone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <div>
                              <p>{modalCopy.tooLateMsg}</p>
                              <a
                                href={`tel:${tel1}`}
                                className="inline-block font-bold text-white hover:text-[#FF6B77] underline mt-1 tabular-nums"
                              >
                                {hotline1}
                              </a>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
