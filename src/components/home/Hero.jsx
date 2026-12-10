import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { useLang } from '../../context/LangContext';
import './Hero.css';

// One slide per thing the market offers: its picture, its line, where it goes.
const SLIDES = [
  { key: 'identity', src: '/images/hero/identity.webp', to: '/products' },
  { key: 'doctor', src: '/images/hero/doctor.webp', to: '/ai-doctor' },
  { key: 'plants', src: '/images/hero/plants.webp', to: '/products?category=1' },
  { key: 'seeds', src: '/images/hero/seeds.webp', to: '/products?category=2' },
  { key: 'tools', src: '/images/hero/tools.webp', to: '/products?category=4' },
];
const PHOTOS = SLIDES.map((slide) => slide.src);
const HOLD_MS = 4500;
const SWIPE_PX = 40;

const Hero = () => {
  const { t, lang } = useLang();
  const heroRef = useRef(null);
  const signRef = useRef(null);
  const [active, setActive] = useState(0);
  const [rotating, setRotating] = useState(false);
  const [tick, setTick] = useState(0);
  // The carousel holds still while someone is reading it: a pointer resting on
  // it, or the keyboard inside it. It picks up again when they leave.
  const [hovered, setHovered] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const touchX = useRef(null);

  // The sign is sized so its ink fills the text column, whatever the word is,
  // and it is sized before it is ever painted. The word starts hidden, the fit
  // writes the final size, and only then is the word shown: the first frame that
  // carries the word carries it at the size it keeps, so there is nothing to see
  // grow and nothing to shift. A later fit (a resize, or a face that lands after
  // the page) hides and shows inside one task, which the browser paints once, at
  // the new size.
  useLayoutEffect(() => {
    const hero = heroRef.current;
    const sign = signRef.current;
    if (!hero || !sign) return undefined;

    let cancelled = false;
    const word = t('hero_sign');

    const measure = () => {
      const frame = hero.getBoundingClientRect();
      // Never wider than the screen itself: if anything on the page pushes the
      // hero wider than the viewport, the word still has to fit what the visitor
      // can see, not the box it was given.
      // The advance width is not the ink: Aref Ruqaa's swashes and dots reach
      // past the measured box, which is how the word was being cut at the right
      // edge at 100 percent zoom. Fit to 93 percent of the column so the ink,
      // not just the box, stays inside the picture and nothing scrolls.
      const columnWidth = (Math.min(480, frame.width, window.innerWidth) - 32) * 0.93;
      // On a phone the hero is shorter, so the sign gives up part of its width
      // fill: frame and type come down together instead of a tall sign in a short
      // picture.
      const heightCap = window.matchMedia('(max-width: 767px)').matches
        ? Math.max(72, frame.height * 0.3)
        : 340;
      const set = (size) => {
        sign.style.fontSize = `${size}px`;
        sign.style.lineHeight = `${size * 1.1}px`;
        return sign.getBoundingClientRect().width;
      };
      let lo = 20;
      let hi = 340;
      let best = 104;
      for (let i = 0; i < 24 && hi - lo >= 0.5; i += 1) {
        const mid = (lo + hi) / 2;
        if (set(mid) <= columnWidth) {
          best = mid;
          lo = mid;
        } else {
          hi = mid;
        }
      }
      best = Math.min(best, heightCap);
      set(best);
      // The measurement above uses whatever font is on screen at that moment. A
      // webfont that lands late, or a substitute that is wider, would push the
      // word back out of the picture, so the last word is the rendered width:
      // shrink until it is inside the column. This is what guarantees the hero
      // word cannot overflow, whatever the font does.
      let width = sign.getBoundingClientRect().width;
      for (let guard = 0; width > columnWidth && guard < 8; guard += 1) {
        best = Math.max(20, best * (columnWidth / width) * 0.98);
        set(best);
        width = sign.getBoundingClientRect().width;
      }
      // Aref Ruqaa's tails drop below a 1.1em box; this keeps the subline off them.
      if (sign.parentNode) sign.parentNode.style.paddingBottom = `${best * 0.17}px`;
    };

    const fit = () => {
      if (cancelled || !sign.isConnected) return;
      sign.dataset.fitted = 'false';
      measure();
      sign.dataset.fitted = 'true';
    };

    const fontSpec = '700 100px "Aref Ruqaa"';
    const fonts = document.fonts;
    const haveSign = () => !fonts || !fonts.check || fonts.check(fontSpec, word);

    if (haveSign()) {
      // The face is already there, so the first painted frame is the final one.
      fit();
    } else if (fonts && fonts.load) {
      // Otherwise the word stays hidden and appears the moment the face lands.
      fonts.load(fontSpec, word).then(fit).catch(fit);
    }
    // A face that never arrives must not leave the hero without its word.
    const safety = setTimeout(() => {
      if (sign.dataset.fitted !== 'true') fit();
    }, 3000);

    const onResize = () => fit();
    window.addEventListener('resize', onResize);
    if (fonts && fonts.addEventListener) fonts.addEventListener('loadingdone', onResize);
    return () => {
      cancelled = true;
      clearTimeout(safety);
      window.removeEventListener('resize', onResize);
      if (fonts && fonts.removeEventListener) fonts.removeEventListener('loadingdone', onResize);
    };
  }, [t, lang]);

  // The second photograph is preloaded so the first swap is not a blank frame.
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = PHOTOS[1];
    document.head.appendChild(link);
    PHOTOS.slice(2).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    return () => {
      if (link.parentNode) link.parentNode.removeChild(link);
    };
  }, []);

  // Rotation runs only while the hero is on screen and the tab is visible, and
  // it does not run at all when the visitor asked for reduced motion.
  const holding = hovered || focusInside;
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let onScreen = true;
    let timer = 0;

    const stop = () => {
      if (timer) window.clearInterval(timer);
      timer = 0;
      setRotating(false);
    };
    const start = () => {
      if (timer || reduced.matches || document.hidden || !onScreen || holding) return;
      timer = window.setInterval(() => {
        setActive((current) => (current + 1) % SLIDES.length);
      }, HOLD_MS);
      setRotating(true);
    };
    const sync = () => {
      if (reduced.matches || document.hidden || !onScreen || holding) stop();
      else start();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
        sync();
      },
      { threshold: 0.15 },
    );
    observer.observe(hero);
    document.addEventListener('visibilitychange', sync);
    if (reduced.addEventListener) reduced.addEventListener('change', sync);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      if (reduced.removeEventListener) reduced.removeEventListener('change', sync);
      stop();
    };
  }, [tick, holding]);

  const go = (index) => {
    setActive((index + SLIDES.length) % SLIDES.length);
    setTick((n) => n + 1); // a manual move restarts the hold
  };
  const onTouchStart = (event) => {
    touchX.current = event.touches[0].clientX;
  };
  const onTouchEnd = (event) => {
    if (touchX.current === null) return;
    const dx = event.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < SWIPE_PX) return;
    // Swiping towards the reading direction's end moves forward.
    const forward = lang === 'ar' ? dx > 0 : dx < 0;
    go(active + (forward ? 1 : -1));
  };

  const arrow = lang === 'ar' ? '\u2190' : '\u2192';

  return (
    <section
      className="hero"
      ref={heroRef}
      aria-label={t('hero_sign')}
      aria-roledescription="carousel"
      data-rotating={rotating}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse' || event.pointerType === 'pen') setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse' || event.pointerType === 'pen') setHovered(false);
      }}
      onFocus={() => setFocusInside(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusInside(false);
      }}
    >
      <div className="hero__frame">
        {SLIDES.map(({ src }, index) => (
          <div className="hero__panel" key={src} data-active={index === active} aria-hidden={index !== active}>
            <img
              src={src}
              alt=""
              loading="eager"
              decoding="async"
              fetchPriority={index === 0 ? 'high' : 'auto'}
            />
          </div>
        ))}
      </div>
      <div className="hero__scrim" aria-hidden="true" />
      <div className="hero__text" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <h1 className="hero__signwrap">
          <span className="hero__sign" ref={signRef} data-fitted="false">{t('hero_sign')}</span>
        </h1>
        <p className="hero__sub" aria-live="off">{t(`hero_slide_${SLIDES[active].key}`)}</p>
        <Link to={SLIDES[active].to} className="hero__btn">
          <span>{t(`hero_cta_${SLIDES[active].key}`)}</span>
          <span aria-hidden="true">{arrow}</span>
        </Link>
      </div>
      <button type="button" className="hero__nav hero__nav--prev" aria-label={t('hero_prev')} onClick={() => go(active - 1)}>
        <span aria-hidden="true">{lang === 'ar' ? '\u203A' : '\u2039'}</span>
      </button>
      <button type="button" className="hero__nav hero__nav--next" aria-label={t('hero_next')} onClick={() => go(active + 1)}>
        <span aria-hidden="true">{lang === 'ar' ? '\u2039' : '\u203A'}</span>
      </button>
      <div className="hero__dots" role="group" aria-label={t('hero_slides')}>
        {SLIDES.map((slide, index) => (
          <button
            key={slide.key}
            type="button"
            className="hero__dot"
            data-active={index === active}
            aria-label={t(`hero_cta_${slide.key}`)}
            aria-current={index === active}
            onClick={() => go(index)}
          />
        ))}
      </div>
    </section>
  );
};

export default Hero;
