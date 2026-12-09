import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin,
  Minus,
  Plus,
  CheckCircle2,
  CalendarPlus,
  Phone,
  AlertTriangle,
  Send,
  RotateCcw,
  Home,
  ArrowDown,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { MotionTitle } from '../components/MotionTitle';
import { FloorPlanPicker } from '../components/FloorPlanPicker';
import { BookingProcessSection } from '../components/BookingProcessSection';
import { Footer } from '../components/Footer';
import { TableSpot } from '../data/defaultContent';
import { AvailabilityResponse, BookingRecord } from '../types/booking';
import {
  downloadBookingIcs,
  formatMinNoticeError,
  getDefaultBookingDateTime,
  isValidEmailClient,
  isValidVnPhoneClient,
  normalizeVnPhoneClient,
  parseTableNumbersInput,
  validateBookingDateTimeClient,
} from '../utils/bookingHelpers';

interface BookingPageProps {
  onNavigate: (to: string) => void;
  onOpenBooking: (note?: string) => void;
  preloaderDone: boolean;
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  dateTime?: string;
  tables?: string;
  general?: string;
}

const CLIENT_RATE_KEY = 'halmaek_client_booking_ts_v1';

export const BookingPage: React.FC<BookingPageProps> = ({
  onNavigate,
  onOpenBooking,
  preloaderDone,
}) => {
  const { language, t } = useLanguage();
  const { content } = useContent();
  const [searchParams] = useSearchParams();
  const copy = t.bookingPage;
  const bookingCfg = content.booking;

  const defaultDt = useMemo(() => getDefaultBookingDateTime(bookingCfg), [bookingCfg]);

  const [activeFloor, setActiveFloor] = useState<1 | 2>(1);
  const [selectedIdsByFloor, setSelectedIdsByFloor] = useState<Record<1 | 2, string[]>>({
    1: [],
    2: [],
  });
  const [tableInputText, setTableInputText] = useState('');
  const [tableInputFocused, setTableInputFocused] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [guests, setGuests] = useState(4);
  const [date, setDate] = useState(defaultDt.date);
  const [time, setTime] = useState(defaultDt.time);
  const [preference, setPreference] = useState<string>(copy.form.prefNone);
  const [note, setNote] = useState(() => searchParams.get('note') || '');
  const [honeypot, setHoneypot] = useState('');

  const [bookedTableIds, setBookedTableIds] = useState<string[]>([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [deselectedBanner, setDeselectedBanner] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const tableInputRef = useRef<HTMLInputElement>(null);
  const formSectionRef = useRef<HTMLDivElement>(null);

  // Update default note when URL ?note= changes
  useEffect(() => {
    const paramNote = searchParams.get('note');
    if (paramNote) setNote(paramNote);
  }, [searchParams]);

  // Keep preference label localized if user hasn't picked a custom value
  useEffect(() => {
    const presets = [
      t.bookingPage.form.prefNone,
      t.bookingPage.form.prefNearBar,
      t.bookingPage.form.prefOutdoor,
    ];
    if (!presets.includes(preference)) {
      setPreference(copy.form.prefNone);
    }
  }, [copy.form.prefNone, preference, t.bookingPage.form.prefNearBar, t.bookingPage.form.prefNone, t.bookingPage.form.prefOutdoor]);

  const currentFloorCfg = useMemo(
    () => bookingCfg.floors.find((f) => f.id === activeFloor) || bookingCfg.floors[0],
    [bookingCfg.floors, activeFloor]
  );

  const activeTablesOnFloor = useMemo(
    () => (currentFloorCfg?.tables || []).filter((t) => t.active),
    [currentFloorCfg]
  );

  const selectedTablesOnFloor = useMemo(() => {
    const ids = selectedIdsByFloor[activeFloor] || [];
    return ids
      .map((id) => activeTablesOnFloor.find((tb) => tb.id === id))
      .filter((tb): tb is TableSpot => Boolean(tb))
      .sort((a, b) => a.number - b.number);
  }, [selectedIdsByFloor, activeFloor, activeTablesOnFloor]);

  // Sync text input when map selection changes (unless user is actively typing)
  useEffect(() => {
    if (!tableInputFocused) {
      setTableInputText(selectedTablesOnFloor.map((tb) => tb.number).join(', '));
    }
  }, [selectedTablesOnFloor, tableInputFocused]);

  // Debounced availability fetch
  const fetchAvailability = useCallback(async (targetDate: string, targetTime: string) => {
    setLoadingAvailability(true);
    try {
      const res = await fetch(
        `/api/bookings/availability?date=${encodeURIComponent(targetDate)}&time=${encodeURIComponent(
          targetTime
        )}`,
        { cache: 'no-store' }
      );
      if (!res.ok) return;
      const data = (await res.json()) as AvailabilityResponse;
      const booked = Array.isArray(data.bookedTableIds) ? data.bookedTableIds : [];
      setBookedTableIds(booked);

      const bookedSet = new Set(booked);
      setSelectedIdsByFloor((prev) => {
        const next1 = prev[1].filter((id) => !bookedSet.has(id));
        const next2 = prev[2].filter((id) => !bookedSet.has(id));
        if (next1.length !== prev[1].length || next2.length !== prev[2].length) {
          setDeselectedBanner(true);
          return { 1: next1, 2: next2 };
        }
        return prev;
      });
    } catch {
      // Degrade gracefully when server unavailable
    } finally {
      setLoadingAvailability(false);
    }
  }, []);

  useEffect(() => {
    if (!bookingCfg.enabled) return;
    const timer = setTimeout(() => {
      fetchAvailability(date, time);
    }, 400);
    return () => clearTimeout(timer);
  }, [date, time, bookingCfg.enabled, fetchAvailability]);

  const bookedSet = useMemo(() => new Set(bookedTableIds), [bookedTableIds]);

  const handleToggleTable = (floor: 1 | 2, table: TableSpot) => {
    if (bookedSet.has(table.id)) return;
    setErrors((prev) => ({ ...prev, tables: undefined, general: undefined }));
    setSelectedIdsByFloor((prev) => {
      const cur = prev[floor] || [];
      if (cur.includes(table.id)) {
        return { ...prev, [floor]: cur.filter((id) => id !== table.id) };
      }
      if (cur.length >= bookingCfg.maxTablesPerBooking) {
        setErrors((err) => ({
          ...err,
          tables: copy.errors.maxTables.replace('{max}', String(bookingCfg.maxTablesPerBooking)),
        }));
        setShakeKey((k) => k + 1);
        return prev;
      }
      return { ...prev, [floor]: [...cur, table.id] };
    });
  };

  const handleApplySuggested = (floor: 1 | 2, tableIds: string[]) => {
    setErrors((prev) => ({ ...prev, tables: undefined, general: undefined }));
    setSelectedIdsByFloor((prev) => ({
      ...prev,
      [floor]: tableIds.slice(0, bookingCfg.maxTablesPerBooking),
    }));
  };

  const handleRemoveTable = (floor: 1 | 2, tableId: string) => {
    setSelectedIdsByFloor((prev) => ({
      ...prev,
      [floor]: (prev[floor] || []).filter((id) => id !== tableId),
    }));
  };

  // Bidirectional sync from typed table numbers ("6, 7") to map
  const handleTableTextChange = (raw: string) => {
    setTableInputText(raw);
    const nums = parseTableNumbersInput(raw);
    const byNum = new Map(activeTablesOnFloor.map((tb) => [tb.number, tb]));

    const nextIds: string[] = [];
    let invalidFound = false;
    let bookedFound = false;

    for (const num of nums) {
      const found = byNum.get(num);
      if (!found) {
        invalidFound = true;
      } else if (bookedSet.has(found.id)) {
        bookedFound = true;
      } else if (nextIds.length < bookingCfg.maxTablesPerBooking && !nextIds.includes(found.id)) {
        nextIds.push(found.id);
      }
    }

    setSelectedIdsByFloor((prev) => ({ ...prev, [activeFloor]: nextIds }));

    if (nums.length > bookingCfg.maxTablesPerBooking) {
      setErrors((prev) => ({
        ...prev,
        tables: copy.errors.maxTables.replace('{max}', String(bookingCfg.maxTablesPerBooking)),
      }));
    } else if (bookedFound) {
      setErrors((prev) => ({ ...prev, tables: copy.errors.tableBooked }));
    } else if (invalidFound && raw.trim().length > 0) {
      setErrors((prev) => ({ ...prev, tables: copy.errors.tableInvalid }));
    } else {
      setErrors((prev) => ({ ...prev, tables: undefined }));
    }
  };

  const handleReset = () => {
    const dt = getDefaultBookingDateTime(bookingCfg);
    setSelectedIdsByFloor({ 1: [], 2: [] });
    setTableInputText('');
    setName('');
    setPhone('');
    setEmail('');
    setGuests(4);
    setDate(dt.date);
    setTime(dt.time);
    setPreference(copy.form.prefNone);
    setNote('');
    setErrors({});
    setDeselectedBanner(false);
  };

  const validateAll = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = copy.errors.nameInvalid;
    }
    if (!isValidVnPhoneClient(phone)) {
      nextErrors.phone = copy.errors.phoneInvalid;
    }
    const emailRequired = bookingCfg.emailRequired !== false;
    const trimmedEmail = email.trim();
    if (emailRequired && !trimmedEmail) {
      nextErrors.email = copy.errors.emailRequired;
    } else if (trimmedEmail && !isValidEmailClient(trimmedEmail)) {
      nextErrors.email = copy.errors.emailInvalid;
    }
    const timeErr = validateBookingDateTimeClient(date, time, bookingCfg);
    if (timeErr === 'timePast') {
      nextErrors.dateTime = copy.errors.timePast;
    } else if (timeErr === 'timeNotice') {
      nextErrors.dateTime = formatMinNoticeError(
        copy.errors.timeNotice,
        bookingCfg.minNoticeMinutes,
        language,
        content.settings.hotline1 || '0985 898 965'
      );
    } else if (timeErr === 'timeHours') {
      nextErrors.dateTime = copy.errors.timeHours
        .replace('{open}', bookingCfg.openingHours.open)
        .replace('{close}', bookingCfg.openingHours.close);
    }

    if (tableInputText.trim().length > 0) {
      const nums = parseTableNumbersInput(tableInputText);
      const byNum = new Map(activeTablesOnFloor.map((tb) => [tb.number, tb]));
      if (nums.some((n) => !byNum.has(n))) {
        nextErrors.tables = copy.errors.tableInvalid;
      } else if (nums.some((n) => bookedSet.has(byNum.get(n)!.id))) {
        nextErrors.tables = copy.errors.tableBooked;
      } else if (nums.length > bookingCfg.maxTablesPerBooking) {
        nextErrors.tables = copy.errors.maxTables.replace(
          '{max}',
          String(bookingCfg.maxTablesPerBooking)
        );
      }
    }

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validateAll();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShakeKey((k) => k + 1);
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.phone) phoneRef.current?.focus();
      else if (nextErrors.email) emailRef.current?.focus();
      else if (nextErrors.dateTime) dateRef.current?.focus();
      else if (nextErrors.tables) tableInputRef.current?.focus();
      return;
    }

    // Client-side rate guard (max 5 / hr)
    try {
      const now = Date.now();
      const rawArr = JSON.parse(localStorage.getItem(CLIENT_RATE_KEY) || '[]') as number[];
      const recent = rawArr.filter((ts) => typeof ts === 'number' && now - ts < 3600_000);
      if (recent.length >= 5) {
        setErrors({
          general:
            language === 'EN'
              ? 'Too many booking requests from this browser. Please call our hotline directly.'
              : language === 'CN'
              ? '提交过于频繁，请稍后再试或直接致电门店热线。'
              : 'Bạn đã gửi quá nhiều yêu cầu đặt bàn trong giờ qua. Vui lòng gọi hotline để được hỗ trợ ngay.',
        });
        setShakeKey((k) => k + 1);
        return;
      }
    } catch {
      // ignore storage failure
    }

    setSubmitting(true);
    setErrors({});
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          floor: activeFloor,
          tableIds: selectedIdsByFloor[activeFloor] || [],
          name: name.trim(),
          phone: normalizeVnPhoneClient(phone),
          email: email.trim(),
          guests,
          date,
          time,
          preference,
          note: note.trim(),
          language,
          website: honeypot,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 409) {
        const conflictIds: string[] = Array.isArray(data.conflictingTableIds)
          ? data.conflictingTableIds
          : [];
        if (conflictIds.length > 0) {
          const conflictSet = new Set(conflictIds);
          setSelectedIdsByFloor((prev) => ({
            ...prev,
            [activeFloor]: prev[activeFloor].filter((id) => !conflictSet.has(id)),
          }));
        }
        await fetchAvailability(date, time);
        setErrors({
          tables: data.message || copy.errors.tableBooked,
        });
        setShakeKey((k) => k + 1);
        return;
      }

      if (!res.ok) {
        setErrors({
          general: data?.message || 'Không thể gửi yêu cầu đặt bàn. Vui lòng thử lại.',
        });
        setShakeKey((k) => k + 1);
        return;
      }

      // Record client-side timestamp
      try {
        const now = Date.now();
        const prevTs = JSON.parse(localStorage.getItem(CLIENT_RATE_KEY) || '[]') as number[];
        const nextTs = [...prevTs.filter((ts) => now - ts < 3600_000), now];
        localStorage.setItem(CLIENT_RATE_KEY, JSON.stringify(nextTs));
      } catch {
        // ignore
      }

      setConfirmedBooking(data.booking as BookingRecord);
      fetchAvailability(date, time);
    } catch {
      setErrors({
        general:
          language === 'EN'
            ? 'Network error. Please call our hotline directly.'
            : language === 'CN'
            ? '网络异常，请直接致电门店热线。'
            : 'Lỗi kết nối máy chủ. Vui lòng thử lại hoặc gọi hotline.',
      });
      setShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const tel1 = content.settings.hotline1.replace(/\s+/g, '');
  const tel2 = content.settings.hotline2.replace(/\s+/g, '');
  const floorLabelText =
    currentFloorCfg?.label[language] || `${copy.floorLabel} ${activeFloor}`;
  const selectedNumsText =
    selectedTablesOnFloor.length > 0
      ? selectedTablesOnFloor.map((tb) => tb.number).join(', ')
      : '';

  const prefOptions = [
    copy.form.prefNone,
    copy.form.prefNearBar,
    copy.form.prefOutdoor,
  ];

  const scrollToForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white pt-28 pb-20 lg:pb-0">
      {/* Hero Header (mau-dat-ban.png inspired with hand-drawn red underline + 2 dots) */}
      <section className="relative px-4 sm:px-6 pt-4 pb-10">
        <div className="max-w-[1280px] mx-auto text-center">
          <p className="font-display font-bold text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#E60012] mb-2">
            {copy.eyebrow}
          </p>

          <div className="inline-flex flex-col items-center">
            <MotionTitle
              as="h1"
              immediate={preloaderDone}
              delayMs={80}
              lines={[{ segments: [{ text: copy.heroTitle }] }]}
              className="font-black text-4xl sm:text-5xl md:text-[54px] tracking-tight text-white uppercase leading-[1.06]"
            />

            {/* Hand-drawn red underline + 2 small dots (exact mau-dat-ban.png signature detail) */}
            <svg
              viewBox="0 0 240 16"
              fill="none"
              aria-hidden="true"
              className="w-40 sm:w-52 h-3.5 mt-1.5"
            >
              <motion.path
                d="M14 9 C65 6, 128 11, 178 8"
                stroke="#E60012"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.75, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.circle
                cx="196"
                cy="9"
                r="2.6"
                fill="#E60012"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.75 }}
              />
              <motion.path
                d="M208 9 L224 9"
                stroke="#E60012"
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.35, delay: 0.85 }}
              />
            </svg>
          </div>

          <p className="mt-3 text-sm text-[#B8B8B8] max-w-[560px] mx-auto leading-relaxed">
            {copy.heroSubtitle}
          </p>
        </div>
      </section>

      {/* Main 2-Column Booking Studio */}
      <section className="px-4 sm:px-6 pb-20">
        <div className="max-w-[1280px] mx-auto">
          {deselectedBanner && (
            <div className="mb-6 bg-amber-500/15 border border-amber-500/40 rounded-[8px] px-4 py-3 text-xs text-amber-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{copy.errors.deselectedNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setDeselectedBanner(false)}
                className="text-amber-300 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex flex-col lg:flex-row items-start gap-10">
            {/* Left Column (≈58%): Interactive Floor Plan */}
            <div className="w-full lg:w-[58%]">
              <FloorPlanPicker
                floors={bookingCfg.floors}
                activeFloor={activeFloor}
                onFloorChange={setActiveFloor}
                selectedIdsByFloor={selectedIdsByFloor}
                onToggleTable={handleToggleTable}
                onApplySuggested={handleApplySuggested}
                onRemoveTable={handleRemoveTable}
                bookedTableIds={bookedTableIds}
                guests={guests}
                maxTables={bookingCfg.maxTablesPerBooking}
                loadingAvailability={loadingAvailability}
                language={language}
                copy={copy}
              />
            </div>

            {/* Right Column (≈42%): Form / Success Card / Disabled Hotline Notice */}
            <div
              id="booking-form-section"
              ref={formSectionRef}
              className="w-full lg:w-[42%] scroll-mt-24"
            >
              <AnimatePresence mode="wait">
                {!bookingCfg.enabled ? (
                  <motion.div
                    key="disabled-notice"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#121212] border border-white/15 rounded-[12px] p-6 sm:p-7 space-y-5 shadow-2xl"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#E60012]/15 border border-[#E60012]/40 flex items-center justify-center">
                      <Phone className="w-5 h-5 text-[#E60012]" />
                    </div>
                    <div>
                      <h2 className="font-display font-black text-xl uppercase text-white">
                        {copy.disabledNotice.title}
                      </h2>
                      <p className="text-sm text-[#B8B8B8] mt-2 leading-relaxed">
                        {bookingCfg.disabledMessage[language] || copy.disabledNotice.desc}
                      </p>
                    </div>
                    <div className="bg-[#1A1A1A] border border-white/10 rounded-[8px] p-4 space-y-2 text-sm">
                      <a
                        href={`tel:${tel1}`}
                        className="flex items-center gap-2 font-bold text-white hover:text-[#E60012]"
                      >
                        <Phone className="w-4 h-4 text-[#E60012]" />
                        <span className="tabular-nums">{content.settings.hotline1}</span>
                      </a>
                      <a
                        href={`tel:${tel2}`}
                        className="flex items-center gap-2 font-bold text-white hover:text-[#E60012]"
                      >
                        <Phone className="w-4 h-4 text-[#E60012]" />
                        <span className="tabular-nums">{content.settings.hotline2}</span>
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('/')}
                      className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-[6px] cursor-pointer"
                    >
                      <Home className="w-4 h-4" />
                      <span>{copy.success.homeBtn}</span>
                    </button>
                  </motion.div>
                ) : confirmedBooking ? (
                  <motion.div
                    key="success-card"
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="bg-[#121212] border border-emerald-500/35 rounded-[12px] p-6 sm:p-7 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
                  >
                    <div className="flex items-center gap-3.5">
                      <motion.div
                        initial={{ scale: 0.4, rotate: -15 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                        className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0"
                      >
                        <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                      </motion.div>
                      <div>
                        <h2 className="font-display font-black text-xl uppercase text-white">
                          {copy.success.title}
                        </h2>
                        <p className="text-xs text-[#B8B8B8] mt-0.5">
                          {bookingCfg.successMessage[language] || bookingCfg.successMessage.VN}
                        </p>
                      </div>
                    </div>

                    {/* Booking Code Banner */}
                    <div className="bg-[#1A1A1A] border border-white/10 rounded-[8px] px-4 py-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#9A9A9A]">
                        {copy.success.codeLabel}
                      </span>
                      <span className="font-display font-black text-lg tracking-wider text-[#E60012] tabular-nums">
                        {confirmedBooking.code}
                      </span>
                    </div>

                    {/* Summary Grid */}
                    <div className="bg-[#171717] border border-white/10 rounded-[8px] p-4 space-y-2.5 text-xs">
                      <div className="flex justify-between gap-3">
                        <span className="text-[#8E8E8E]">{copy.form.nameLabel}:</span>
                        <span className="font-bold text-white text-right">{confirmedBooking.name}</span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-[#8E8E8E]">{copy.form.phoneLabel}:</span>
                        <span className="font-bold text-white tabular-nums">{confirmedBooking.phone}</span>
                      </div>
                      {confirmedBooking.email && (
                        <div className="flex justify-between gap-3">
                          <span className="text-[#8E8E8E]">{copy.form.emailLabel}:</span>
                          <span className="font-bold text-white text-right break-all">
                            {confirmedBooking.email}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between gap-3">
                        <span className="text-[#8E8E8E]">{copy.form.dateTimeLabel}:</span>
                        <span className="font-bold text-white tabular-nums">
                          {confirmedBooking.time} · {confirmedBooking.date}
                        </span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-[#8E8E8E]">{copy.form.guestsLabel}:</span>
                        <span className="font-bold text-white tabular-nums">
                          {confirmedBooking.guests} {copy.seatsUnit}
                        </span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-[#8E8E8E]">{copy.form.floorLabel}:</span>
                        <span className="font-bold text-[#FF6B77] text-right">
                          {copy.floorLabel} {confirmedBooking.floor}
                          {confirmedBooking.tableNumbers.length > 0
                            ? ` · Bàn ${confirmedBooking.tableNumbers.join(', ')}`
                            : ''}
                        </span>
                      </div>
                      {confirmedBooking.preference && (
                        <div className="flex justify-between gap-3">
                          <span className="text-[#8E8E8E]">{copy.form.preferenceLabel}:</span>
                          <span className="text-white text-right">{confirmedBooking.preference}</span>
                        </div>
                      )}
                      {confirmedBooking.note && (
                        <div className="pt-1 border-t border-white/10">
                          <span className="text-[#8E8E8E] block mb-0.5">{copy.form.notesLabel}:</span>
                          <span className="text-[#D4D4D4]">{confirmedBooking.note}</span>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-[#9A9A9A] leading-relaxed">
                      {copy.success.hotlineNote}:{' '}
                      <a href={`tel:${tel1}`} className="text-white font-bold hover:text-[#E60012] tabular-nums">
                        {content.settings.hotline1}
                      </a>{' '}
                      /{' '}
                      <a href={`tel:${tel2}`} className="text-white font-bold hover:text-[#E60012] tabular-nums">
                        {content.settings.hotline2}
                      </a>
                    </p>

                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          downloadBookingIcs(
                            confirmedBooking,
                            bookingCfg.durationMinutes,
                            t.footer.addressValue
                          )
                        }
                        className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2.5 rounded-[6px] transition-colors cursor-pointer"
                      >
                        <CalendarPlus className="w-3.5 h-3.5 text-[#E60012]" />
                        <span>{copy.success.addCalendarBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setConfirmedBooking(null);
                          handleReset();
                        }}
                        className="inline-flex items-center gap-1.5 bg-[#E60012] hover:bg-[#B3000F] text-white text-xs font-bold px-4 py-2.5 rounded-[6px] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{copy.success.bookAnotherBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigate('/')}
                        className="inline-flex items-center gap-1.5 border border-white/20 hover:border-white/50 text-[#D4D4D4] hover:text-white text-xs font-bold px-3.5 py-2.5 rounded-[6px] transition-colors cursor-pointer"
                      >
                        <Home className="w-3.5 h-3.5" />
                        <span>{copy.success.homeBtn}</span>
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key={`booking-form-${shakeKey > 0 ? 'has-err' : 'clean'}`}
                    onSubmit={handleSubmit}
                    noValidate
                    animate={
                      shakeKey > 0 ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }
                    }
                    transition={{ duration: 0.36 }}
                    className="bg-[#121212] border border-white/12 rounded-[12px] p-5 sm:p-6 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
                  >
                    {/* Hidden Honeypot Anti-Spam Field */}
                    <div
                      aria-hidden="true"
                      className="absolute -left-[9999px] w-px h-px overflow-hidden opacity-0 pointer-events-none"
                    >
                      <label htmlFor="booking-website">Website</label>
                      <input
                        id="booking-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    {/* 1. Tầng * (Radio Pills synced with Map) */}
                    <div>
                      <span className="block text-xs font-bold text-[#D4D4D4] mb-2">
                        {copy.form.floorLabel} <span className="text-[#E60012]">*</span>
                      </span>
                      <div className="grid grid-cols-2 gap-2.5">
                        {bookingCfg.floors.map((f) => {
                          const active = activeFloor === f.id;
                          return (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setActiveFloor(f.id)}
                              className={`py-2.5 px-3 rounded-[7px] text-xs font-bold border transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#E60012] border-[#E60012] text-white shadow-[0_4px_14px_rgba(230,0,18,0.35)]'
                                  : 'bg-[#1A1A1A] border-white/15 text-[#B8B8B8] hover:border-white/35 hover:text-white'
                              }`}
                            >
                              {f.label[language] || f.label.VN}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. Họ tên * & Số điện thoại * (2-column row like mau-dat-ban.png) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor="bk-name"
                          className="block text-xs font-bold text-[#D4D4D4] mb-1.5"
                        >
                          {copy.form.nameLabel} <span className="text-[#E60012]">*</span>
                        </label>
                        <input
                          ref={nameRef}
                          id="bk-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                          }}
                          placeholder={copy.form.namePlaceholder}
                          className={`w-full bg-[#1A1A1A] border rounded-[7px] px-3.5 py-2.5 text-sm text-white placeholder-[#6D6D6D] focus:outline-none transition-colors ${
                            errors.name
                              ? 'border-[#E60012] ring-1 ring-[#E60012]/40'
                              : 'border-white/15 focus:border-[#E60012]'
                          }`}
                        />
                        {errors.name && (
                          <p className="text-[11px] text-[#FF5C6A] font-medium mt-1">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="bk-phone"
                          className="block text-xs font-bold text-[#D4D4D4] mb-1.5"
                        >
                          {copy.form.phoneLabel} <span className="text-[#E60012]">*</span>
                        </label>
                        <input
                          ref={phoneRef}
                          id="bk-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                          }}
                          placeholder={copy.form.phonePlaceholder}
                          className={`w-full bg-[#1A1A1A] border rounded-[7px] px-3.5 py-2.5 text-sm text-white placeholder-[#6D6D6D] focus:outline-none tabular-nums transition-colors ${
                            errors.phone
                              ? 'border-[#E60012] ring-1 ring-[#E60012]/40'
                              : 'border-white/15 focus:border-[#E60012]'
                          }`}
                        />
                        {errors.phone && (
                          <p className="text-[11px] text-[#FF5C6A] font-medium mt-1">
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Email (right after Số điện thoại) */}
                    <div>
                      <label
                        htmlFor="bk-email"
                        className="block text-xs font-bold text-[#D4D4D4] mb-1.5"
                      >
                        {copy.form.emailLabel}{' '}
                        {bookingCfg.emailRequired !== false && (
                          <span className="text-[#E60012]">*</span>
                        )}
                      </label>
                      <input
                        ref={emailRef}
                        id="bk-email"
                        type="email"
                        required={bookingCfg.emailRequired !== false}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                        }}
                        placeholder={copy.form.emailPlaceholder}
                        className={`w-full bg-[#1A1A1A] border rounded-[7px] px-3.5 py-2.5 text-sm text-white placeholder-[#6D6D6D] focus:outline-none transition-colors ${
                          errors.email
                            ? 'border-[#E60012] ring-1 ring-[#E60012]/40'
                            : 'border-white/15 focus:border-[#E60012]'
                        }`}
                      />
                      {errors.email && (
                        <p className="text-[11px] text-[#FF5C6A] font-medium mt-1">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {/* 3. Số người đi * (stepper) & Thời gian đến * (date + time) */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                      <div className="sm:col-span-4">
                        <span className="block text-xs font-bold text-[#D4D4D4] mb-1.5">
                          {copy.form.guestsLabel} <span className="text-[#E60012]">*</span>
                        </span>
                        <div className="flex items-center bg-[#1A1A1A] border border-white/15 rounded-[7px] h-[42px] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setGuests((g) => Math.max(1, g - 1))}
                            aria-label="Decrease guests"
                            className="w-10 h-full flex items-center justify-center text-[#CCCCCC] hover:bg-white/10 hover:text-white cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={guests}
                            onChange={(e) => {
                              const n = Math.floor(Number(e.target.value));
                              if (Number.isFinite(n)) {
                                setGuests(Math.max(1, Math.min(100, n)));
                              }
                            }}
                            aria-label={copy.form.guestsLabel}
                            className="w-full bg-transparent text-center text-sm font-bold text-white tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <button
                            type="button"
                            onClick={() => setGuests((g) => Math.min(100, g + 1))}
                            aria-label="Increase guests"
                            className="w-10 h-full flex items-center justify-center text-[#CCCCCC] hover:bg-white/10 hover:text-white cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="sm:col-span-8">
                        <label
                          htmlFor="bk-date"
                          className="block text-xs font-bold text-[#D4D4D4] mb-1.5"
                        >
                          {copy.form.dateTimeLabel} <span className="text-[#E60012]">*</span>
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            ref={dateRef}
                            id="bk-date"
                            type="date"
                            value={date}
                            min={defaultDt.date}
                            onChange={(e) => {
                              setDate(e.target.value);
                              if (errors.dateTime) setErrors((p) => ({ ...p, dateTime: undefined }));
                            }}
                            className={`w-full bg-[#1A1A1A] border rounded-[7px] px-2.5 py-2.5 text-xs sm:text-sm text-white [color-scheme:dark] focus:outline-none tabular-nums ${
                              errors.dateTime
                                ? 'border-[#E60012]'
                                : 'border-white/15 focus:border-[#E60012]'
                            }`}
                          />
                          <input
                            id="bk-time"
                            type="time"
                            value={time}
                            onChange={(e) => {
                              setTime(e.target.value);
                              if (errors.dateTime) setErrors((p) => ({ ...p, dateTime: undefined }));
                            }}
                            className={`w-full bg-[#1A1A1A] border rounded-[7px] px-2.5 py-2.5 text-xs sm:text-sm text-white [color-scheme:dark] focus:outline-none tabular-nums ${
                              errors.dateTime
                                ? 'border-[#E60012]'
                                : 'border-white/15 focus:border-[#E60012]'
                            }`}
                          />
                        </div>
                        {errors.dateTime && (
                          <p className="text-[11px] text-[#FF5C6A] font-medium mt-1">
                            {errors.dateTime}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* 4. Vị trí muốn (Selected summary or 3 quick preference chips) */}
                    <div>
                      <span className="block text-xs font-bold text-[#D4D4D4] mb-1.5">
                        {copy.form.preferenceLabel}
                      </span>
                      <div className="bg-[#181818] border border-white/12 rounded-[8px] p-3 space-y-2.5">
                        {selectedTablesOnFloor.length > 0 ? (
                          <div className="flex items-start gap-2 text-xs text-white">
                            <MapPin className="w-4 h-4 text-[#E60012] shrink-0 mt-0.5" />
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold text-[#D4D4D4]">
                                {floorLabelText}:
                              </span>
                              {selectedTablesOnFloor.map((tb) => (
                                <span
                                  key={tb.id}
                                  className="inline-flex items-center gap-1 bg-[#E60012]/20 border border-[#E60012]/50 text-white px-2 py-0.5 rounded-[4px] font-bold"
                                >
                                  <span>Bàn {tb.number}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveTable(activeFloor, tb.id)}
                                    className="hover:text-[#FF8A93] cursor-pointer"
                                    aria-label={`Remove table ${tb.number}`}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="text-[11px] text-[#8E8E8E] flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#E60012] shrink-0" />
                            <span>{copy.form.preferenceHint}</span>
                          </p>
                        )}

                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {prefOptions.map((opt) => {
                            const active = preference === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setPreference(opt)}
                                className={`px-2.5 py-1.5 rounded-[5px] text-[11px] font-semibold border transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-white text-[#111111] border-white font-bold'
                                    : 'bg-[#121212] text-[#B8B8B8] border-white/15 hover:border-white/40 hover:text-white'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* 5. Số bàn (Bidirectional sync with Map) */}
                    <div>
                      <label
                        htmlFor="bk-tables"
                        className="block text-xs font-bold text-[#D4D4D4] mb-1.5"
                      >
                        {copy.form.tableNumbersLabel}
                      </label>
                      <input
                        ref={tableInputRef}
                        id="bk-tables"
                        type="text"
                        value={tableInputText}
                        onFocus={() => setTableInputFocused(true)}
                        onBlur={() => {
                          setTableInputFocused(false);
                          setTableInputText(
                            selectedTablesOnFloor.map((tb) => tb.number).join(', ')
                          );
                        }}
                        onChange={(e) => handleTableTextChange(e.target.value)}
                        placeholder={copy.form.tableNumbersPlaceholder}
                        className={`w-full bg-[#1A1A1A] border rounded-[7px] px-3.5 py-2.5 text-sm text-white placeholder-[#6D6D6D] tabular-nums focus:outline-none transition-colors ${
                          errors.tables
                            ? 'border-[#E60012]'
                            : 'border-white/15 focus:border-[#E60012]'
                        }`}
                      />
                      {errors.tables && (
                        <p className="text-[11px] text-[#FF5C6A] font-medium mt-1">
                          {errors.tables}
                        </p>
                      )}
                    </div>

                    {/* 6. Ghi chú */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="bk-note"
                          className="text-xs font-bold text-[#D4D4D4]"
                        >
                          {copy.form.notesLabel}
                        </label>
                        <span className="text-[10px] text-[#7A7A7A] tabular-nums">
                          {note.length}/300
                        </span>
                      </div>
                      <textarea
                        id="bk-note"
                        rows={3}
                        maxLength={300}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder={copy.form.notesPlaceholder}
                        className="w-full bg-[#1A1A1A] border border-white/15 focus:border-[#E60012] rounded-[7px] px-3.5 py-2.5 text-sm text-white placeholder-[#6D6D6D] focus:outline-none resize-none"
                      />
                    </div>

                    {errors.general && (
                      <div className="bg-[#E60012]/15 border border-[#E60012]/50 rounded-[7px] p-3 text-xs text-[#FF8A93] flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#E60012]" />
                        <span>{errors.general}</span>
                      </div>
                    )}

                    {/* 7. Actions: Send + Reset (mau-dat-ban.png style) */}
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E60012] hover:bg-[#B3000F] disabled:opacity-60 text-white font-display font-extrabold text-xs uppercase tracking-wider py-3.5 px-5 rounded-[7px] shadow-[0_8px_24px_rgba(230,0,18,0.35)] transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{submitting ? copy.form.submittingBtn : copy.form.submitBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleReset}
                        disabled={submitting}
                        className="inline-flex items-center justify-center gap-1.5 border border-white/20 hover:border-white/50 text-[#CCCCCC] hover:text-white font-bold text-xs px-4 py-3.5 rounded-[7px] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{copy.form.resetBtn}</span>
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Quy trình đặt bàn & Quy trình hủy/đổi + Tra cứu/hủy đơn */}
      <BookingProcessSection onBookingCancelled={() => fetchAvailability(date, time)} />

      {/* Mobile Sticky Bottom Summary Bar */}
      {bookingCfg.enabled && !confirmedBooking && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#111111]/95 backdrop-blur-md border-t border-white/15 px-4 py-3 flex items-center justify-between gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.65)]">
          <div className="min-w-0 text-xs">
            <p className="font-bold text-white truncate">
              {floorLabelText}
              {selectedNumsText ? ` · Bàn ${selectedNumsText}` : ''} · {guests} {copy.seatsUnit}
            </p>
            <p className="text-[11px] text-[#9A9A9A] tabular-nums">
              {time} · {date}
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToForm}
            className="shrink-0 inline-flex items-center gap-1.5 bg-[#E60012] hover:bg-[#B3000F] text-white font-display font-bold text-xs uppercase px-4 py-2.5 rounded-[6px] cursor-pointer"
          >
            <span>{copy.map.mobileContinue}</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <Footer onNavigate={onNavigate} onOpenBooking={() => onOpenBooking()} />
    </div>
  );
};
