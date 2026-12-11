import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, Send, ShoppingBag, X } from 'lucide-react';

import { aiApi } from '../../api/aiApi';
import { chatApi } from '../../api/chatApi';
import { AuthContext } from '../../context/AuthContext';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';

const COPY = {
  en: {
    open: 'Ask the Greenify assistant',
    greeting: 'Need a hand picking a plant? I am right here.',
    dismiss: 'Dismiss greeting',
    close: 'Close the assistant',
    title: 'Greenify Assistant',
    subtitle: 'Plants, care and the shop',
    hint: 'Ask me what suits your home, how to care for it, or what the shop has.',
    placeholder: 'Type your message',
    send: 'Send',
    thinking: 'Thinking...',
    error: 'I could not answer just now. Try again in a moment.',
    again: 'Ask something else',
    signin: 'Sign in to chat',
    signinNote: 'The assistant answers signed-in customers, so the free questions go to real customers.',
    ended: 'Your session ended. Sign in again to keep chatting.',
    doctor: 'Ask the plant doctor',
    products: 'From the shop',
    confidence: { high: 'Confident', medium: 'Fairly sure', low: 'Not sure yet' },
  },
  ar: {
    open: 'اسأل مساعد جرينيفاي',
    greeting: 'محتاج مساعدة تختار نبات؟ أنا هنا.',
    dismiss: 'إغلاق الترحيب',
    close: 'إغلاق المساعد',
    title: 'مساعد جرينيفاي',
    subtitle: 'نباتات وعناية والمتجر',
    hint: 'اسألني إيه اللي يناسب بيتك، أو إزاي تعتني بيه، أو إيه اللي في المتجر.',
    placeholder: 'اكتب رسالتك',
    send: 'إرسال',
    thinking: 'بفكر...',
    error: 'مش قادر أجاوب دلوقتي. جرّب تاني بعد لحظة.',
    again: 'اسأل عن حاجة تانية',
    signin: 'سجّل الدخول عشان تتكلم',
    signinNote: 'المساعد بيجاوب العملاء المسجلين، عشان الأسئلة المجانية تفضل للعملاء الحقيقيين.',
    ended: 'انتهت جلستك. سجّل الدخول تاني عشان تكمل.',
    doctor: 'اسأل طبيب النباتات',
    products: 'من المتجر',
    confidence: { high: 'واثق', medium: 'شبه متأكد', low: 'لسه مش متأكد' },
  },
};

const GREETING_KEY = 'greenify_doctor_greeting_seen';

// The opening questions are the ones the shop can answer from its own data: what
// suits a room, how to water a plant, what is in stock, and a health question that
// hands off to the doctor. Nothing here promises an answer the assistant cannot give.
const STARTERS = {
  en: [
    { label: 'What suits a low-light room?', text: 'What plant suits a low-light room?' },
    { label: 'How often do I water a pothos?', text: 'How often should I water a golden pothos?' },
    { label: 'What is in the shop now?', text: 'What plants do you have in stock right now?' },
    { label: 'My plant leaves are yellowing', text: 'My plant leaves are turning yellow, what should I do?' },
  ],
  ar: [
    { label: 'إيه اللي يناسب أوضة قليلة الضوء؟', text: 'إيه النبات اللي يناسب أوضة قليلة الضوء؟' },
    { label: 'أسقي البوتس كل قد إيه؟', text: 'أسقي البوتس الذهبي كل قد إيه؟' },
    { label: 'إيه الموجود في المتجر دلوقتي؟', text: 'إيه النباتات المتوفرة عندكم دلوقتي؟' },
    { label: 'أوراق نباتي بتبقى صفرا', text: 'أوراق نباتي بتبقى صفرا، أعمل إيه؟' },
  ],
};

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

const LeafMark = ({ className = '' }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={className} fill="none">
    <path d="M38 10c0 13-7.6 22-19 22-3.2 0-6-.8-8-2.2C11 16.9 20.6 10 38 10Z" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M11 40c3-8.5 8.4-15 16.6-20" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

const FloatingDoctor = () => {
  const { lang } = useLang();
  const copy = COPY[lang] || COPY.en;
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  // On a phone the round button sits over the last fields of a form and eats
  // the tap. Pages that are forms do not show it below the sm breakpoint; the
  // doctor stays one tap away in the menu.
  const path = location.pathname;
  const formPage = ['/login', '/register', '/forgot-password', '/checkout', '/profile'].includes(path)
    || path.startsWith('/seller/products/') || path.startsWith('/admin');

  const [open, setOpen] = useState(false);

  // Any page can put the doctor in its own layout instead of leaving it to the
  // corner button: that button is only the way in from anywhere.
  useEffect(() => {
    const openIt = () => setOpen(true);
    window.addEventListener('greenify:open-doctor', openIt);
    return () => window.removeEventListener('greenify:open-doctor', openIt);
  }, []);
  const [greeting, setGreeting] = useState(false);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  // The conversation, one entry per message, so each side keeps its own bubble.
  const [messages, setMessages] = useState([]);
  // The stored thread this conversation belongs to, so it survives a refresh.
  const threadIdRef = useRef(null);
  const loadedRef = useRef(false);
  // The phone keyboard shrinks the visible page; the panel follows that height so
  // the input row stays on screen instead of falling behind the keyboard.
  const [viewport, setViewport] = useState(null);
  const [phone, setPhone] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches,
  );
  const hideOnPhone = formPage && !open ? 'max-sm:hidden ' : '';

  const inputRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);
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
          // The pieces are not obstacles to themselves: the greeting's own line
          // is a painted box, and counting it hid the bubble every time.
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          if (node.parentElement && node.parentElement.closest('[data-doctor-ui]')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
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

  // Follow the visible viewport while the panel is open: on a phone that is the
  // area left above the keyboard.
  useEffect(() => {
    if (!open) return undefined;
    const mq = window.matchMedia('(max-width: 639px)');
    const onPhone = () => setPhone(mq.matches);
    if (mq.addEventListener) mq.addEventListener('change', onPhone);
    else mq.addListener(onPhone);
    onPhone();
    const vp = window.visualViewport;
    const sync = () => {
      if (vp) setViewport({ height: vp.height, top: vp.offsetTop });
    };
    sync();
    if (vp) {
      vp.addEventListener('resize', sync);
      vp.addEventListener('scroll', sync);
    }
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onPhone);
      else mq.removeListener(onPhone);
      if (vp) {
        vp.removeEventListener('resize', sync);
        vp.removeEventListener('scroll', sync);
      }
    };
  }, [open]);

  // The newest message stays in view, including the one being written.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, busy, open]);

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

  // The doctor answers signed-in customers only, so a tap from a visitor goes to
  // the sign-in screen with the reason attached.
  const openPanel = () => {
    rememberGreeting();
    if (!user) {
      navigate('/login?reason=doctor');
      return;
    }
    setOpen(true);
  };

  // A stored reply comes back as the answer the panel drew the first time, so a
  // reopened conversation shows the same product cards and suggestions.
  const asAnswer = (row) => {
    let payload = row.payload;
    if (typeof payload === 'string') {
      try {
        payload = JSON.parse(payload);
      } catch {
        payload = null;
      }
    }
    if (payload && payload.answer) return payload;
    return { answer: row.content, source: '', health_handoff: false, products: [], quick_actions: [] };
  };

  // Reopen the customer's last conversation when the panel opens. A refresh is
  // not a new customer, and the assistant should remember the plant it was told
  // about an hour ago.
  useEffect(() => {
    if (!open || !user || loadedRef.current) return undefined;
    loadedRef.current = true;
    let alive = true;
    (async () => {
      try {
        const threads = await chatApi.threads();
        const last = threads[0];
        if (!last) return;
        const rows = await chatApi.messages(last.id);
        if (!alive || !rows.length) return;
        threadIdRef.current = last.id;
        setMessages(rows.map((row) => (
          row.role === 'user'
            ? { id: `u-${row.id}`, role: 'user', text: row.content }
            : { id: `a-${row.id}`, role: 'assistant', answer: asAnswer(row) }
        )));
      } catch {
        // History is a convenience: without it the panel still answers.
      }
    })();
    return () => { alive = false; };
  }, [open, user]);

  // Every turn is written back to the thread. A failed write never interrupts the
  // answer the customer already has; it only means that turn is not remembered.
  const keep = async (entry) => {
    if (!user) return;
    try {
      let id = threadIdRef.current;
      if (!id) {
        const thread = await chatApi.createThread(entry.role === 'user' ? entry.content : undefined);
        id = thread && thread.id ? thread.id : null;
        if (id) threadIdRef.current = id;
      }
      if (id) await chatApi.addMessage(id, entry);
    } catch {
      // Best effort by design.
    }
  };

  const send = async (raw) => {
    const text = String(raw || '').trim();
    if (text.length < 3 || busy) return;
    // The conversation goes with the message, so the assistant follows what was
    // already said instead of starting over on every line.
    const history = messages
      .filter((message) => message.text || (message.answer && message.answer.answer))
      .map((message) => ({
        role: message.role === 'user' ? 'user' : 'assistant',
        text: message.role === 'user' ? message.text : message.answer.answer,
      }));
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text }]);
    setQuestion('');
    setBusy(true);
    keep({ role: 'user', content: text, lang });
    try {
      const data = await aiApi.assistant(text, { lang, history });
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', answer: data }]);
      keep({ role: 'assistant', content: data.answer, lang, payload: data });
    } catch (error) {
      const auth = error && error.code === 'auth';
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', failed: !auth, auth },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const ask = (event) => {
    event.preventDefault();
    send(question);
  };

  const answerOf = (answer) => ({
    plant: lang === 'ar'
      ? answer.possible_disease_ar || answer.possible_disease
      : answer.possible_disease,
    cause: lang === 'ar' ? answer.cause_ar || answer.cause : answer.cause,
    treatment: lang === 'ar' ? answer.treatment_ar || answer.treatment : answer.treatment,
  });

  const bubble = (message) => {
    if (message.role === 'user') {
      return (
        <div key={message.id} className="flex justify-end">
          <p
            dir="auto"
            className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3 py-2 text-[13px] leading-[1.5] text-on-primary [unicode-bidi:plaintext]"
          >
            {message.text}
          </p>
        </div>
      );
    }
    if (message.auth) {
      return (
        <div key={message.id} className="flex justify-start">
          <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-page px-3 py-2 text-[13px] leading-[1.5]">
            <p>{copy.ended}</p>
            <Link to="/login?reason=doctor" className="mt-1 inline-block font-bold text-primary underline">
              {copy.signin}
            </Link>
          </div>
        </div>
      );
    }
    if (message.failed) {
      return (
        <div key={message.id} className="flex justify-start">
          <p className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-page px-3 py-2 text-[13px] leading-[1.5] text-clay">
            {copy.error}
          </p>
        </div>
      );
    }
    const parts = answerOf(message.answer);
    return (
      <div key={message.id} className="flex justify-start">
        <div
          dir="auto"
          className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-page px-3 py-2 text-[13px] leading-[1.5] [unicode-bidi:plaintext]"
        >
          {parts.plant && <p className="font-bold">{parts.plant}</p>}
          {!parts.plant && !parts.cause && !parts.treatment && message.answer && message.answer.answer && (
            <p className="[unicode-bidi:plaintext]">{message.answer.answer}</p>
          )}
          {parts.cause && <p className="mt-1 text-ink-soft">{parts.cause}</p>}
          {parts.treatment && <p className="mt-1">{parts.treatment}</p>}
          {message.answer && message.answer.confidence && message.answer.source !== 'greeting' && (
            <p className="mt-1 text-[11px] uppercase tracking-wide text-ink-soft">
              {copy.confidence[message.answer.confidence] || copy.confidence.low}
            </p>
          )}
          {message.answer && message.answer.follow_up && message.answer.follow_up.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {message.answer.follow_up.slice(0, 3).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setQuestion(item);
                    inputRef.current?.focus();
                  }}
                  className="rounded-full border border-line px-2 py-0.5 text-[11px] text-ink-soft hover:border-primary hover:text-primary"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
          {message.answer && message.answer.product ? (
            <Link
              to={`/products/${message.answer.product.id}`}
              className="mt-2 flex items-center gap-2 rounded-lg border border-line px-2 py-1.5 text-[11px] font-semibold text-primary hover:border-primary"
            >
              <ShoppingBag size={12} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate" dir="auto">
                {lang === 'ar' && message.answer.product.name_ar
                  ? message.answer.product.name_ar
                  : message.answer.product.name}
              </span>
              <span className="shrink-0 text-ink-soft">{formatPrice(message.answer.product.price, lang)}</span>
            </Link>
          ) : null}
          {message.answer && message.answer.products && message.answer.products.length > 0 && (
            <div className="mt-2 space-y-1">
              {message.answer.products.slice(0, 3).map((product) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="flex items-center gap-2 rounded-lg border border-line px-2 py-1.5 text-[11px] font-semibold text-primary hover:border-primary"
                >
                  <ShoppingBag size={12} aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate" dir="auto">
                    {lang === 'ar' && product.name_ar ? product.name_ar : product.name}
                  </span>
                  <span className="shrink-0 text-ink-soft">{formatPrice(product.price, lang)}</span>
                </Link>
              ))}
            </div>
          )}
          {message.answer && message.answer.health_handoff && (
            <Link
              to="/ai-doctor"
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg border-2 border-ink px-2 py-1 text-[11px] font-bold text-ink hover:bg-primary hover:text-on-primary"
            >
              {copy.doctor}
            </Link>
          )}
        </div>
      </div>
    );
  };

  // The site's own header sits above the page at a high layer, so the panel goes
  // higher still: a panel with its title cut off by the header is a broken panel.
  const sheet = phone
    ? 'fixed inset-x-0 bottom-0 z-[110] flex h-[72vh] flex-col overflow-hidden border-t-2 border-ink bg-surface text-ink shadow-2xl'
    : 'fixed bottom-24 end-4 z-[110] flex max-h-[70vh] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border-2 border-ink bg-surface text-ink shadow-2xl';
  // Only when the keyboard has actually taken part of the screen does the panel
  // leave its corner and cover the visible area exactly.
  const keyboard = phone && viewport && typeof window !== 'undefined'
    && viewport.height < window.innerHeight - 60;
  const sheetStyle = keyboard
    ? {
      top: viewport.top,
      bottom: 'auto',
      left: 0,
      right: 0,
      height: viewport.height,
      maxHeight: 'none',
    }
    : undefined;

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
          onClick={openPanel}
          aria-label={copy.open}
          aria-expanded={open}
          aria-controls="floating-doctor-panel"
          aria-hidden={!buttonClear}
          className={`${hideOnPhone}fixed bottom-4 end-4 z-40 flex h-14 w-14 items-center justify-center rounded-full border-2 border-ink bg-primary text-on-primary shadow-lg transition-opacity duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${buttonClear ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        >
          <LeafMark className="h-8 w-8" />
        </button>
      )}

      {open && (
        <section
          id="floating-doctor-panel"
          role="dialog"
          aria-label={copy.title}
          data-doctor-ui="true"
          style={sheetStyle}
          className={sheet}
        >
          <header className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-ink bg-page px-4 py-3">
            <span className="flex items-center gap-2">
              <LeafMark className="h-6 w-6 shrink-0 text-primary" />
              <span className="flex min-w-0 flex-col">
                <span className="text-[15px] font-bold leading-tight">{copy.title}</span>
                <span className="text-[11px] leading-tight text-ink-soft">{copy.subtitle}</span>
              </span>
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

          <div ref={listRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-3 py-3">
            {messages.length === 0 && !busy && (
              <div className="space-y-3">
                <p className="text-[13px] leading-[1.5] text-ink-soft">{copy.hint}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(STARTERS[lang] || STARTERS.en).map((starter) => (
                    <button
                      key={starter.label}
                      type="button"
                      onClick={() => send(starter.text)}
                      className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-primary hover:text-primary"
                    >
                      {starter.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map(bubble)}
            {busy && (
              <div className="flex justify-start">
                <p className="flex max-w-[85%] items-center gap-2 rounded-2xl rounded-bl-md border border-line bg-page px-3 py-2 text-[13px] text-ink-soft">
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                  {copy.thinking}
                </p>
              </div>
            )}
          </div>

          <form onSubmit={ask} className="shrink-0 border-t-2 border-ink bg-page px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder={copy.placeholder}
                aria-label={copy.placeholder}
                maxLength={500}
                dir="auto"
                className="min-w-0 flex-1 rounded-medium border border-field-line bg-surface px-3 py-2 text-base text-ink sm:text-[13px] [unicode-bidi:plaintext]"
              />
              <button
                type="submit"
                disabled={busy || question.trim().length < 3}
                aria-label={copy.send}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-medium bg-primary text-on-primary disabled:opacity-40"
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
