import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Loader2, Send, X } from 'lucide-react';

import { aiApi } from '../../api/aiApi';
import { useLang } from '../../context/LangContext';

const COPY = {
  en: {
    open: 'Ask the plant doctor',
    greeting: 'Hi, I am the Greenify doctor. Ask me about a sick plant.',
    dismiss: 'Dismiss greeting',
    close: 'Close the doctor',
    title: 'Plant doctor',
    hint: 'Describe what you see: the plant, the leaves, the soil.',
    placeholder: 'Ask me about your plant or about its problem',
    send: 'Ask',
    thinking: 'Looking at it...',
    error: 'The doctor could not answer just now. Try again in a moment.',
    again: 'Ask something else',
    confidence: { high: 'Confident', medium: 'Fairly sure', low: 'Not sure yet' },
  },
  ar: {
    open: 'اسأل طبيب النباتات',
    greeting: 'أهلاً، أنا طبيب جرينيفاي. اسألني عن نبات تعبان.',
    dismiss: 'إغلاق الترحيب',
    close: 'إغلاق الطبيب',
    title: 'طبيب النباتات',
    hint: 'اوصف اللي شايفه: النبات، الأوراق، التربة.',
    placeholder: 'اسألني عن نباتك أو عن مشكلته',
    send: 'اسأل',
    thinking: 'بص على الحالة...',
    error: 'الطبيب مش قادر يجاوب دلوقتي. جرّب تاني بعد لحظة.',
    again: 'اسأل عن حاجة تانية',
    confidence: { high: 'واثق', medium: 'شبه متأكد', low: 'لسه مش متأكد' },
  },
};

const GREETING_KEY = 'greenify_doctor_greeting_seen';

const Robot = ({ className = '' }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={className} fill="none">
    <path d="M24 6v5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="24" cy="5" r="2.5" fill="currentColor" />
    <rect x="9" y="11" width="30" height="24" rx="8" stroke="currentColor" strokeWidth="2.5" />
    <circle cx="18" cy="22" r="2.6" fill="currentColor" />
    <circle cx="30" cy="22" r="2.6" fill="currentColor" />
    <path d="M18 28h12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M15 35v4M33 35v4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M20 15c1.6-2 6.4-2 8 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const FloatingDoctor = () => {
  const { lang } = useLang();
  const copy = COPY[lang] || COPY.en;
  const location = useLocation();
  // On a phone the round button sits over the last fields of a form and eats
  // the tap. Pages that are forms do not show it below the sm breakpoint; the
  // doctor stays one tap away in the menu.
  const path = location.pathname;
  const formPage = ['/login', '/register', '/forgot-password', '/checkout', '/profile'].includes(path)
    || path.startsWith('/seller/products/') || path.startsWith('/admin');

  const [open, setOpen] = useState(false);
  const [greeting, setGreeting] = useState(false);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [failed, setFailed] = useState(false);
  const hideOnPhone = formPage && !open ? 'max-sm:hidden ' : '';

  const inputRef = useRef(null);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const greetingRef = useRef(null);
  // Whether the greeting bubble is currently clear to show: see the effect below.
  const [greetingClear, setGreetingClear] = useState(true);

  // The robot waits, then says one line. Once dismissed it stays quiet for the
  // rest of the session.
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(GREETING_KEY) === '1';
    } catch {
      seen = false;
    }
    if (seen) return undefined;
    const timer = window.setTimeout(() => setGreeting(true), 3500);
    return () => window.clearTimeout(timer);
  }, []);

  // The greeting is a bubble over the page, so it steps out of the way rather
  // than covering anything: it hides while the page is scrolled (someone reading
  // numbers is scrolling) and whenever a control sits underneath it.
  useEffect(() => {
    if (!greeting || open) return undefined;
    let frame = 0;
    const check = () => {
      frame = 0;
      const el = greetingRef.current;
      if (!el) return;
      if (window.scrollY > 60) {
        setGreetingClear(false);
        return;
      }
      const rect = el.getBoundingClientRect();
      const points = [
        [rect.left + rect.width / 2, rect.top + rect.height / 2],
        [rect.left + 12, rect.top + 12],
        [rect.right - 12, rect.top + 12],
        [rect.left + 12, rect.bottom - 12],
        [rect.right - 12, rect.bottom - 12],
      ];
      const covered = points.some(([x, y]) =>
        document.elementsFromPoint(x, y).some((node) => {
          if (el.contains(node)) return false;
          const tag = node.tagName;
          return (
            tag === 'BUTTON' ||
            tag === 'A' ||
            tag === 'INPUT' ||
            tag === 'SELECT' ||
            tag === 'TEXTAREA' ||
            node.getAttribute?.('role') === 'button'
          );
        }),
      );
      setGreetingClear(!covered);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const timer = window.setInterval(check, 800);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.clearInterval(timer);
    };
  }, [greeting, open]);

  const rememberGreeting = () => {
    setGreeting(false);
    try {
      sessionStorage.setItem(GREETING_KEY, '1');
    } catch {
      /* private mode: the greeting simply comes back next visit */
    }
  };

  // Close the panel when the route changes, so it never follows a page it does
  // not belong to.
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const openPanel = () => {
    rememberGreeting();
    setOpen(true);
  };

  const ask = async (event) => {
    event.preventDefault();
    const text = question.trim();
    if (text.length < 3 || busy) return;
    setBusy(true);
    setFailed(false);
    setAnswer(null);
    try {
      const data = await aiApi.diagnose(text, { lang });
      setAnswer(data);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setAnswer(null);
    setFailed(false);
    setQuestion('');
    inputRef.current?.focus();
  };

  const plant = answer ? (lang === 'ar' ? answer.possible_disease_ar || answer.possible_disease : answer.possible_disease) : '';
  const cause = answer ? (lang === 'ar' ? answer.cause_ar || answer.cause : answer.cause) : '';
  const treatment = answer ? (lang === 'ar' ? answer.treatment_ar || answer.treatment : answer.treatment) : '';

  return (
    <>
      {/* A greeting bubble, above the robot, that never traps a click. */}
      {greeting && !open && (
        <div
          ref={greetingRef}
          aria-hidden={!greetingClear}
          className={`${hideOnPhone}fixed bottom-24 end-4 z-40 max-w-[15rem] rounded-2xl border-2 border-ink bg-surface p-3 text-start shadow-lg transition-opacity duration-200 sm:bottom-28 ${greetingClear ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
        >
          <p className="text-[14px] leading-[1.4] text-ink">{copy.greeting}</p>
          <button
            type="button"
            onClick={rememberGreeting}
            aria-label={copy.dismiss}
            className="absolute -top-2 -end-2 rounded-full border-2 border-ink bg-page p-1 text-ink"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? setOpen(false) : openPanel())}
        aria-label={copy.open}
        aria-expanded={open}
        aria-controls="floating-doctor-panel"
        className={`${hideOnPhone}fixed bottom-4 end-4 z-40 flex h-14 w-14 items-center justify-center rounded-full border-2 border-ink bg-primary text-on-primary shadow-lg transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
      >
        <Robot className="h-8 w-8" />
      </button>

      {open && (
        <section
          id="floating-doctor-panel"
          ref={panelRef}
          role="dialog"
          aria-label={copy.title}
          className="fixed bottom-24 end-4 z-40 flex max-h-[70vh] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border-2 border-ink bg-surface text-ink shadow-2xl"
        >
          <header className="flex items-center justify-between gap-3 border-b-2 border-ink bg-page px-4 py-3">
            <span className="flex items-center gap-2">
              <Robot className="h-6 w-6 text-primary" />
              <span className="text-[15px] font-bold">{copy.title}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
              aria-label={copy.close}
              className="rounded-lg p-1 text-ink hover:bg-surface-2"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-3 text-start">
            {!answer && !busy && !failed && <p className="text-[13px] leading-[1.5] text-ink-soft">{copy.hint}</p>}

            {busy && (
              <p className="flex items-center gap-2 text-[13px] text-ink-soft">
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                {copy.thinking}
              </p>
            )}

            {failed && <p className="text-[13px] leading-[1.5] text-clay">{copy.error}</p>}

            {answer && (
              <div className="space-y-2">
                <p className="text-[15px] font-bold">{plant}</p>
                {cause && <p className="text-[13px] leading-[1.5] text-ink-soft">{cause}</p>}
                {treatment && <p className="text-[13px] leading-[1.5]">{treatment}</p>}
                <p className="text-[11px] uppercase tracking-wide text-ink-soft">
                  {copy.confidence[answer.confidence] || copy.confidence.low}
                </p>
                <button type="button" onClick={reset} className="text-[13px] font-bold text-primary underline">
                  {copy.again}
                </button>
              </div>
            )}
          </div>

          <form onSubmit={ask} className="border-t-2 border-ink bg-page px-3 py-2">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder={copy.placeholder}
                aria-label={copy.placeholder}
                maxLength={500}
                className="min-w-0 flex-1 rounded-xl border border-field-line bg-surface px-3 py-2 text-[13px] text-ink"
              />
              <button
                type="submit"
                disabled={busy || question.trim().length < 3}
                aria-label={copy.send}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary disabled:opacity-40"
              >
                <Send size={16} aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      )}
    </>
  );
};

export default FloatingDoctor;
