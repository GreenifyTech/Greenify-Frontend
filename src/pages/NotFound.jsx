import { Link } from 'react-router-dom';
import { ArrowLeft, Sprout } from 'lucide-react';

import { useLang } from '../context/LangContext';

/* The page someone lands on when a link is old or mistyped: still the site, with
   the header and the footer around it and a way back to the shop. */
const NotFound = () => {
  const { t } = useLang();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
        <Sprout size={26} aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-extrabold">{t('not_found_title')}</h1>
      <p className="mt-2 text-sm text-ink-soft">{t('not_found_body')}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link to="/products" className="inline-flex items-center gap-2 rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary">
          <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" /> {t('not_found_shop')}
        </Link>
        <Link to="/" className="rounded-medium border border-line px-5 py-3 text-sm font-semibold text-ink">
          {t('not_found_home')}
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
