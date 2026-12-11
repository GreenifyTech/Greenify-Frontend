import { Component } from 'react';
import { btn } from '../ui/button';

/* A page that throws used to leave an empty document: React unmounts the whole
   tree when nothing catches. The commonest throw is a code chunk that no longer
   exists because the site was redeployed while the tab was open. Reloading once
   fetches the new build and fixes it; anything else gets a readable screen. */
const RELOAD_KEY = 'greenify_chunk_reload_at';

export const isChunkError = (error) => /dynamically imported module|Importing a module script failed|Loading chunk|Unable to preload|error loading dynamically/i.test(String(error?.message || error || ''));

export const reloadOnceForNewBuild = () => {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < 30000) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
};

const COPY = {
  en: { title: 'This page did not load', body: 'Something went wrong while opening it. Your account and cart are safe.', reload: 'Reload the page', home: 'Back to the shop' },
  ar: { title: 'تعذّر تحميل هذه الصفحة', body: 'حدث خطأ أثناء فتحها. حسابك وسلتك بخير.', reload: 'أعد تحميل الصفحة', home: 'العودة إلى المتجر' },
};

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    if (isChunkError(error)) reloadOnceForNewBuild();
  }

  componentDidUpdate(previous) {
    // Moving to another page clears the failure.
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    let lang = 'en';
    try { lang = localStorage.getItem('lang') === 'ar' ? 'ar' : 'en'; } catch { /* keep en */ }
    const copy = COPY[lang];
    return (
      <div dir={lang === 'ar' ? 'rtl' : 'ltr'} role="alert" className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center text-ink">
        <h1 className="text-2xl font-bold">{copy.title}</h1>
        <p className="text-muted">{copy.body}</p>
        <div className="flex gap-2">
          <button type="button" className={`${btn('primary')} inline-flex`} onClick={() => window.location.reload()}>{copy.reload}</button>
          <a className={`${btn('secondary')} inline-flex`} href="/products">{copy.home}</a>
        </div>
      </div>
    );
  }
}
