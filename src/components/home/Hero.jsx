import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { useLang } from '../../context/LangContext';
import './Hero.css';

// Two photographs already in the repo, used as they are.
const PHOTOS = ['/images/products/monstera.webp', '/images/products/areca-palm.webp'];
const HOLD_MS = 4500;

const Hero = () => {
  const { t, lang } = useLang();
  const heroRef = useRef(null);
  const signRef = useRef(null);
  const [active, setActive] = useState(0);
  const [rotating, setRotating] = useState(false);

  // The sign is sized so its ink fills the text column, whatever the word is.
  useEffect(() => {
    const hero = heroRef.current;
    const sign = signRef.current;
    if (!hero || !sign) return undefined;

    let cancelled = false;

    const fit = async () => {
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // No Font Loading API: measure what the browser has.
        }
      }
      if (cancelled) return;
      const frame = hero.getBoundingClientRect();
      // Never wider than the screen itself: if anything on the page pushes the
      // hero wider than the viewport, the word still has to fit what the visitor
      // can see, not the box it was given.
      const columnWidth = Math.min(480, frame.width, window.innerWidth) - 32;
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

    fit();
    const onResize = () => fit();
    window.addEventListener('resize', onResize);
    const fonts = document.fonts;
    if (fonts && fonts.addEventListener) fonts.addEventListener('loadingdone', onResize);
    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
      if (fonts && fonts.removeEventListener) fonts.removeEventListener('loadingdone', onResize);
    };
  }, []);

  // The second photograph is preloaded so the first swap is not a blank frame.
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = PHOTOS[1];
    document.head.appendChild(link);
    return () => {
      if (link.parentNode) link.parentNode.removeChild(link);
    };
  }, []);

  // Rotation runs only while the hero is on screen and the tab is visible, and
  // it does not run at all when the visitor asked for reduced motion.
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
      if (timer || reduced.matches || document.hidden || !onScreen) return;
      timer = window.setInterval(() => {
        setActive((current) => (current + 1) % PHOTOS.length);
      }, HOLD_MS);
      setRotating(true);
    };
    const sync = () => {
      if (reduced.matches || document.hidden || !onScreen) stop();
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
  }, []);

  const arrow = lang === 'ar' ? '\u2190' : '\u2192';

  return (
    <section className="hero" ref={heroRef} aria-label={t('hero_sign')} data-rotating={rotating}>
      <div className="hero__frame">
        {PHOTOS.map((src, index) => (
          <div className="hero__panel" key={src} data-active={index === active} aria-hidden={index !== active}>
            <img
              src={src}
              alt=""
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={index === 0 ? 'high' : 'auto'}
            />
          </div>
        ))}
      </div>
      <div className="hero__scrim" aria-hidden="true" />
      <div className="hero__text" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <h1 className="hero__signwrap">
          <span className="hero__sign" ref={signRef}>{t('hero_sign')}</span>
        </h1>
        <p className="hero__sub">
          {t('hero_line_1')}
          <br />
          {t('hero_line_2')}
        </p>
        <Link to="/products" className="hero__btn">
          <span>{t('hero_cta')}</span>
          <span aria-hidden="true">{arrow}</span>
        </Link>
      </div>
    </section>
  );
};

export default Hero;
