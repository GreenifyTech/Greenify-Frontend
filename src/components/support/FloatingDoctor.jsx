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
  // Whether each floating piece is clear to show: see the effect below.
  const [greetingClear, setGreetingClear] = useState(true);
  const [buttonClear, setButtonClear] = useState(true);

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

  // Neither floating piece may settle on anything that carries meaning: not a
  // link, button or field, and not a badge, chip or label either. Each check
  // compares a piece's box, with a margin, against every control and every small
  // drawn box that holds a piece of text, and hides the piece when the boxes
  // meet. It runs again on scroll, on resize, and whenever the page's content
  // changes, so a piece can never be left sitting on something new. The greeting
  // also steps away while the page is scrolled, so it cannot cover what someone
  // is reading.
  useEffect(() => {
    if (open) return undefined;
    const MARGIN = 8;
    const meets = (a, b) =>
      !(
        a.right + MARGIN <= b.left ||
        a.left - MARGIN >= b.right ||
        a.bottom + MARGIN <= b.top ||
        a.top - MARGIN >= b.bottom
      );
    const boxOf = (node) => {
      if (!node) return null;
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 ? rect : null;
    };
    // A drawn box that is small enough to be a label rather than a container.
    const isTag = (node, rect) => {
      if (rect.width > 320 || rect.height > 120) return false;
      const style = window.getComputedStyle(node);
      const bg = style.backgroundColor;
      const painted = Boolean(bg) && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)';
      return (
        painted ||
        parseFloat(style.borderTopWidth) > 0 ||
        parseFloat(style.borderBottomWidth) > 0
      );
    };
    const obstacles = (pieces) => {
      const rects = [];
      document
        .querySelectorAll(
          'a[href], button, input, select, textarea, [role="button"], [role="link"], label, summary',
        )
        .forEach((node) => {
          if (node.closest('[data-doctor-ui]')) return;
          const rect = boxOf(node);
          if (rect) rects.push(rect);
        });
      // Badges, chips and labels are found through their text: follow each run of
      // text up to three boxes and take the first one that is drawn, which is the
      // pill itself rather than the card it sits in.
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          return node.nodeValue && node.nodeValue.trim()
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_REJECT;
        },
      });
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        let el = node.parentElement;
        for (let hop = 0; el && el !== document.body && hop < 3; hop += 1) {
          const rect = boxOf(el);
          if (rect && pieces.some((piece) => meets(piece, rect))) {
            const tag = isTag(el, rect);
            if (tag) rects.push(rect);
            if (tag || rect.width > 320 || rect.height > 120) break;
          }
          el = el.parentElement;
        }
      }
      return rects;
    };
    let frame = 0;
    const check = () => {
      frame = 0;
      const pieces = [buttonRef.current, greetingRef.current]
        .filter(Boolean)
        .map((node) => boxOf(node))
        .filter(Boolean);
      if (!pieces.length) {
        setButtonClear(true);
        setGreetingClear(true);
        return;
      }
      const rects = obstacles(pieces);
      const blocked = (node) => {
        const rect = boxOf(node);
        if (!rect) return false;
        return rects.some((other) => meets(rect, other));
      };
      setButtonClear(!blocked(buttonRef.current));
      setGreetingClear(window.scrollY <= 60 && !blocked(greetingRef.current));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    const timer = window.setInterval(check, 700);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [open, greeting]);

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
          data-doctor-ui="true"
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

      {!open && (
        <button
          ref={buttonRef}
          type="button"
          data-doctor-ui="true"
          onClick={() => (open ? setOpen(false) : openPanel())}
          aria-label={copy.open}
          aria-expanded={open}
          aria-controls="floating-doctor-panel"
          aria-hidden={!buttonClear}
          className={`${hideOnPhone}fixed bottom-4 end-4 z-40 flex h-14 w-14 items-center justify-center rounded-full border-2 border-ink bg-primary text-on-primary shadow-lg transition-opacity duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${buttonClear ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        >
          <Robot className="h-8 w-8" />
        </button>
      )}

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
