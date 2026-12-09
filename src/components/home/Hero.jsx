import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import { useLang } from '../../context/LangContext';
import './Hero.css';

// Two photographs already in the repo, used as they are.
const PHOTOS = ['/images/products/monstera.webp', '/images/products/areca-palm.webp'];

const Hero = () => {
  const { t, lang } = useLang();
  const heroRef = useRef(null);
  const stripRef = useRef(null);
  const signRef = useRef(null);

  // One measurement pass: each panel takes the hero's real width, and the sign
  // is sized so its ink fills the text column. Both run again on resize, so a
  // wider hero moves the strip exactly one panel.
  useEffect(() => {
    const hero = heroRef.current;
    const strip = stripRef.current;
    const sign = signRef.current;
    if (!hero || !strip || !sign) return undefined;

    let cancelled = false;

    const fit = async () => {
      // Measuring before the faces load uses the fallback metrics and overshoots.
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // A browser without the Font Loading API just measures what it has.
        }
      }
      if (cancelled) return;

      const width = hero.getBoundingClientRect().width;
      Array.from(strip.children).forEach((panel) => {
        panel.style.width = `${width}px`;
        panel.style.flex = `0 0 ${width}px`;
      });
      strip.style.setProperty('--hero-panel', `${width}px`);

      const columnWidth = Math.min(480, width) - 32;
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
      set(best);
      // Aref Ruqaa's tails drop below a 1.1em box, so the gap under the sign is
      // measured from ink: this padding keeps the subline off the ج tail.
      if (sign.parentNode) sign.parentNode.style.paddingBottom = `${best * 0.17}px`;
    };

    fit();
    const onResize = () => fit();
    window.addEventListener('resize', onResize);
    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // The second photograph is preloaded so the first shift never lands on a blank panel.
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

  const arrow = lang === 'ar' ? '\u2190' : '\u2192';

  return (
    <section className="hero" ref={heroRef} aria-label={t('hero_sign')}>
      <div className="hero__strip" ref={stripRef}>
        {PHOTOS.map((src, index) => (
          <div className="hero__panel" key={src}>
            <img
              src={src}
              alt=""
              aria-hidden="true"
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
