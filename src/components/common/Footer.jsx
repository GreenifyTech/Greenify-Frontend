import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useLang } from '../../context/LangContext';

const Footer = () => {
  const { t } = useLang();

  const column = (title, links) => (
    <div className="text-start">
      <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">{title}</h4>
      <ul className="space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.to + link.label}>
            <Link to={link.to} className="text-ink transition-colors hover:text-primary">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4 text-start">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Sprout size={20} aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-extrabold">Greenify</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-ink-soft">{t('footer_tagline')}</p>
          </div>

          {column(t('shop'), [
            { to: '/products', label: t('full_collection') },
            { to: '/products?sort=newest', label: t('newest') },
            { to: '/bouquets', label: t('bouquets') },
          ])}

          {column(t('ecosystem'), [
            { to: '/ai-doctor', label: t('ai_doctor') },
            { to: '/plant-tips', label: t('care_tips') },
            { to: '/plant-medicines', label: t('medicine_cabinet') },
            { to: '/support', label: t('support_hub') },
          ])}

          <div className="text-start">
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">{t('academic_context')}</h4>
            <div className="rounded-2xl border border-line bg-page p-4">
              <p className="text-sm leading-relaxed text-ink-soft">
                Project Greenify V2 | BIDT #15 | Helwan National University 2026
              </p>
              <div className="mt-4 flex gap-2" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                <span className="h-2.5 w-2.5 rounded-full bg-clay" />
                <span className="h-2.5 w-2.5 rounded-full bg-wheat" />
                <span className="h-2.5 w-2.5 rounded-full bg-sprout" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 md:flex-row">
          {/* One sentence per language: a Latin run dropped into an Arabic
              sentence gets pushed to the wrong end by bidi. */}
          <p className="text-xs text-ink-soft" dir="auto">
            {t('copyright_line', { year: new Date().getFullYear() })}
          </p>
          <div className="flex gap-6 text-xs font-medium text-ink-soft">
            <Link to="/terms" className="transition-colors hover:text-primary">{t('terms')}</Link>
            <Link to="/privacy" className="transition-colors hover:text-primary">{t('privacy')}</Link>
            <Link to="/security" className="transition-colors hover:text-primary">{t('security')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
