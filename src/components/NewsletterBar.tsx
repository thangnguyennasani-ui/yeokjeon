import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const NewsletterBar: React.FC = () => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!valid) {
      setStatus('error');
      return;
    }
    setStatus('success');
    setEmail('');
    setTimeout(() => setStatus('idle'), 5000);
  };

  return (
    <section className="bg-[#0A0A0A] border-t border-white/10 py-10 px-4">
      <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h3 className="font-display font-black text-[clamp(1.25rem,2.2vw,1.65rem)] uppercase tracking-tight">
            <span className="text-white">{t.newsletter.headingWhite} </span>
            <span className="text-[#E60012]">{t.newsletter.headingRed}</span>
          </h3>
          <p className="text-[12px] text-[#B8B8B8] mt-1">{t.newsletter.subtitle}</p>
        </div>

        <div className="w-full md:w-auto">
          <form
            onSubmit={handleSubmit}
            className="flex items-center bg-[#181818] border border-white/15 rounded-full p-1 pl-4 w-full md:w-[420px] focus-within:border-[#E60012] transition-colors"
            noValidate
          >
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== 'idle') setStatus('idle');
              }}
              placeholder={t.newsletter.placeholder}
              aria-label={t.newsletter.placeholder}
              className="flex-1 bg-transparent text-[13px] text-white placeholder-[#777777] focus:outline-none min-w-0"
            />
            <button
              type="submit"
              className="bg-[#E60012] hover:bg-[#B3000F] text-white font-display font-bold text-[12px] px-5 py-2 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.newsletter.submit}
            </button>
          </form>

          {status === 'success' && (
            <div className="mt-2 flex items-center gap-1.5 text-[12px] text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{t.newsletter.success}</span>
            </div>
          )}
          {status === 'error' && (
            <div className="mt-2 flex items-center gap-1.5 text-[12px] text-[#E60012]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{t.newsletter.invalid}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
