import Logo, { Emblem } from '../common/Logo';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import InstagramLink from './InstagramLink';
import { useLang } from '../../context/LangContext';

const TAGLINE = {
  en: 'An Egyptian agricultural market: plants, seeds, soil, fertilizer, pots and tools from independent sellers, delivered to your door. Pay cash when it arrives.',
  ar: 'سوق زراعي مصري: نباتات وتقاوي وتربة وأسمدة وأصص وأدوات من بائعين مستقلين، لحد باب البيت. والدفع نقدًا عند الاستلام.',
};

const Footer = () => {
  const { t, lang } = useLang();

  const column = (title, links) => (
    <div className="text-start">
      <h4 className="lab mb-2">{title}</h4>
      <ul className="space-y-1.5">
        {links.map((link) => (
          <li key={link.to + link.label}>
            <Link to={link.to} className="text-[15px] text-ink transition-colors hover:text-accent">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className="mt-auto border-t-2 border-ink bg-page">
      <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
          <div className="col-span-2 text-start lg:col-span-1">
            <Link to="/" aria-label="Greenify">
              <Logo size={15} />
            </Link>
            <p className="mt-2 max-w-[34ch] text-[14px] leading-[1.5] text-muted">{TAGLINE[lang] || TAGLINE.en}</p>
            <Link
              to="/about"
              className="btn2 mt-3 !min-h-[38px] !gap-1.5 !px-3 !text-[13px]"
            >
              {lang === 'ar' ? 'عن المشروع' : 'About the project'}
              <ArrowLeft size={14} className="rtl:rotate-0 ltr:rotate-180" aria-hidden="true" />
            </Link>
            <InstagramLink lang={lang} compact className="btn2 mt-3 ms-2 !min-h-[38px] !gap-1.5 !px-3 !text-[13px]" />
          </div>

          {column(t('shop'), [
            { to: '/products', label: t('full_collection') },
            { to: '/products?sort=newest', label: t('newest') },
            { to: '/bouquets', label: t('bouquets') },
          ])}

          {column(t('ecosystem'), [
            { to: '/support', label: t('support_contact') },
            { to: '/ai-doctor', label: t('ai_doctor') },
            { to: '/plant-tips', label: t('care_tips') },
            { to: '/plant-medicines', label: t('medicine_cabinet') },
            { to: '/support', label: t('support_hub') },
            { to: '/faq', label: lang === 'ar' ? 'الأسئلة الشائعة' : 'FAQ' },
            { to: '/shipping', label: lang === 'ar' ? 'الشحن' : 'Shipping' },
          ])}

          <div className="col-span-2 text-start lg:col-span-1">
            <h4 className="lab mb-2">{t('academic_context')}</h4>
            <div className="border border-line bg-surface p-3">
              <div className="flex items-start gap-3">
                <span className="shrink-0 text-ink" title="Greenify">
                  <Emblem height={24} />
                </span>
                <img
                  src="https://res.cloudinary.com/dvbpoxaae/image/upload/f_auto,q_auto,w_160,h_160,c_fit/v1796751598/image-b1be3ca2_yc3zlb.jpg"
                  alt={`${t('pg_university')} seal`}
                  width="56"
                  height="56"
                  loading="lazy"
                  decoding="async"
                  className="h-14 w-14 shrink-0 rounded-full bg-white object-contain p-0.5 ring-1 ring-line"
                />
                <p className="text-[14px] leading-[1.5] text-muted">{t('pg_footer_line')}</p>
              </div>
              <div className="mt-3 flex gap-2" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-brand" />
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span className="h-2 w-2 rounded-full bg-warn" />
                <span className="h-2 w-2 rounded-full bg-brand" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col items-center justify-between gap-2 border-t border-line pt-3 text-[14px] text-muted md:flex-row">
          {/* One sentence per language: a Latin run dropped into an Arabic
              sentence gets pushed to the wrong end by bidi. */}
          <p dir="auto">{t('copyright_line', { year: new Date().getFullYear() })}</p>
          <div className="flex gap-6">
            <Link to="/terms" className="transition-colors hover:text-accent">{t('terms')}</Link>
            <Link to="/privacy" className="transition-colors hover:text-accent">{t('privacy')}</Link>
            <Link to="/security" className="transition-colors hover:text-accent">{t('security')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
