import React, { useState } from 'react';
import { X, CheckCircle2, Calendar, Clock, Users, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  defaultNote?: string;
}

export const BookingModal: React.FC<BookingModalProps> = ({ open, onClose, defaultNote = '' }) => {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState('4');
  const [notes, setNotes] = useState(defaultNote);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.trim().length < 8) {
      setError(t.bookingModal.errorRequired);
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[520px] bg-[#121212] border border-white/15 rounded-[12px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.7)] text-white"
          >
            {/* Top red accent bar */}
            <div className="h-1.5 w-full bg-[#E60012]" />

            <button
              type="button"
              onClick={handleResetAndClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-[#E60012] flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 sm:p-7">
              {!submitted ? (
                <>
                  <h2
                    id="booking-modal-title"
                    className="font-display font-black text-2xl uppercase tracking-tight text-white"
                  >
                    {t.bookingModal.title}
                  </h2>
                  <p className="text-[12px] text-[#B8B8B8] mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#E60012] shrink-0" />
                    <span>{t.bookingModal.subtitle}</span>
                  </p>

                  <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
                          {t.bookingModal.nameLabel} *
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t.bookingModal.namePlaceholder}
                          className="w-full bg-[#1C1C1C] border border-white/15 focus:border-[#E60012] rounded-[6px] px-3.5 py-2.5 text-[13px] text-white placeholder-[#666666] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
                          {t.bookingModal.phoneLabel} *
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={t.bookingModal.phonePlaceholder}
                          className="w-full bg-[#1C1C1C] border border-white/15 focus:border-[#E60012] rounded-[6px] px-3.5 py-2.5 text-[13px] text-white placeholder-[#666666] focus:outline-none tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
                          <Calendar className="w-3 h-3 text-[#E60012]" />
                          <span>{t.bookingModal.dateLabel}</span>
                        </label>
                        <input
                          type="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full bg-[#1C1C1C] border border-white/15 focus:border-[#E60012] rounded-[6px] px-2.5 py-2.5 text-[12px] text-white focus:outline-none tabular-nums"
                        />
                      </div>

                      <div>
                        <label className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
                          <Clock className="w-3 h-3 text-[#E60012]" />
                          <span>{t.bookingModal.timeLabel}</span>
                        </label>
                        <select
                          value={time}
                          onChange={(e) => setTime(e.target.value)}
                          className="w-full bg-[#1C1C1C] border border-white/15 focus:border-[#E60012] rounded-[6px] px-2.5 py-2.5 text-[12px] text-white focus:outline-none tabular-nums"
                        >
                          {['17:00', '18:00', '19:00', '19:30', '20:00', '21:00', '22:00', '23:00'].map(
                            (slot) => (
                              <option key={slot} value={slot}>
                                {slot}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
                          <Users className="w-3 h-3 text-[#E60012]" />
                          <span>{t.bookingModal.guestsLabel}</span>
                        </label>
                        <select
                          value={guests}
                          onChange={(e) => setGuests(e.target.value)}
                          className="w-full bg-[#1C1C1C] border border-white/15 focus:border-[#E60012] rounded-[6px] px-2.5 py-2.5 text-[12px] text-white focus:outline-none tabular-nums"
                        >
                          {['2', '4', '6', '8', '10+'].map((count) => (
                            <option key={count} value={count}>
                              {count}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5">
                        {t.bookingModal.notesLabel}
                      </label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={t.bookingModal.notesPlaceholder}
                        className="w-full bg-[#1C1C1C] border border-white/15 focus:border-[#E60012] rounded-[6px] px-3.5 py-2 text-[13px] text-white placeholder-[#666666] focus:outline-none resize-none"
                      />
                    </div>

                    {error && (
                      <p className="text-[12px] text-[#E60012] font-medium">{error}</p>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-[#E60012] hover:bg-[#B3000F] text-white font-display font-black uppercase text-[13px] tracking-wider py-3 rounded-[6px] transition-colors cursor-pointer"
                    >
                      {t.bookingModal.submit}
                    </button>
                  </form>
                </>
              ) : (
                <div className="py-6 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="font-display font-black text-xl uppercase text-white">
                    {t.bookingModal.successTitle}
                  </h3>
                  <p className="text-[13px] text-[#B8B8B8] max-w-[380px] mx-auto leading-relaxed">
                    {t.bookingModal.successDesc}
                  </p>
                  <div className="bg-white/5 border border-white/10 rounded-[8px] px-4 py-3 text-[12px] text-white/90 tabular-nums">
                    {name} · {phone} · {date} ({time}) · {guests}
                  </div>
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="bg-[#E60012] hover:bg-[#B3000F] text-white font-display font-bold text-[12px] uppercase px-8 py-2.5 rounded-[5px] cursor-pointer"
                  >
                    {t.bookingModal.done}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
