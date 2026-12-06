import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart, User, LogOut, Menu, X, Search, Sun, Moon,
  Languages, Shield, ArrowRight, Sprout, Store,
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import { useLang } from '../../context/LangContext';
import { useTheme } from '../../context/ThemeContext';

const iconButton =
  'inline-flex items-center justify-center rounded-xl p-2 text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { itemCount } = useContext(CartContext);
  const { lang, toggleLang, t } = useLang();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const mobileMenuRef = useRef(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  const isAdmin = user && user.is_admin;
  const isSeller = user && (user.role === 'seller' || user.is_admin);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isMobileMenuOpen]);

  const openMobileMenu = () => {
    mobileMenuRef.current?.showModal();
    setIsMobileMenuOpen(true);
  };

  const closeMobileMenu = () => {
    mobileMenuRef.current?.close();
    setIsMobileMenuOpen(false);
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    closeMobileMenu();
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
  };

  const navLinks = [
    { name: t('shop_all'), path: '/products' },
    { name: t('bouquets'), path: '/bouquets' },
    { name: t('ai_doctor'), path: '/ai-doctor' },
    { name: t('care_tips'), path: '/plant-tips' },
  ];

  const searchField = (autoFocus = false) => (
    <form onSubmit={submitSearch} role="search" className="relative w-full">
      <label htmlFor="nav-search" className="sr-only">{t('search_label')}</label>
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 start-3 my-auto text-ink-soft"
      />
      <input
        id="nav-search"
        type="search"
        value={query}
        autoFocus={autoFocus}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t('search_placeholder')}
        className="w-full rounded-xl border border-line bg-page py-2 ps-9 pe-3 text-sm text-ink placeholder:text-ink-soft/70 focus:border-primary focus:outline-none"
      />
    </form>
  );

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[100] border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="Greenify">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Sprout size={20} aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-ink">Greenify</span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="ms-auto hidden w-64 md:block">{searchField()}</div>

          <div className="ms-auto flex items-center gap-1 md:ms-0">
            <button
              type="button"
              onClick={toggleTheme}
              className={iconButton}
              aria-label={t('theme_toggle')}
              title={t('theme_toggle')}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              onClick={toggleLang}
              className={`${iconButton} text-xs font-semibold uppercase tracking-wide`}
              aria-label={t('language_toggle')}
              title={t('language_toggle')}
            >
              <Languages size={16} className="me-1" />
              {lang === 'en' ? 'AR' : 'EN'}
            </button>

            <Link to="/cart" className={`${iconButton} relative`} aria-label={t('cart')}>
              <ShoppingCart size={18} />
              {itemCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            {isSeller && (
              <Link to="/seller" className={`${iconButton} hidden lg:inline-flex`} title={t('seller_hub')}>
                <Store size={18} />
              </Link>
            )}

            {isAdmin && (
              <Link to="/admin" className={`${iconButton} hidden lg:inline-flex`} title={t('admin')}>
                <Shield size={18} />
              </Link>
            )}

            {user ? (
              <>
                <Link to="/profile" className={`${iconButton} hidden sm:inline-flex`} title={t('profile')}>
                  <User size={18} />
                </Link>
                <button type="button" onClick={logout} className={`${iconButton} hidden sm:inline-flex hover:text-danger`} title={t('logout')}>
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="ms-1 hidden rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 sm:inline-flex"
              >
                {t('login')}
              </Link>
            )}

            <button type="button" onClick={openMobileMenu} className={`${iconButton} lg:hidden`} aria-label="Menu">
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={mobileMenuRef}
        className="fixed inset-0 m-0 h-[100dvh] max-h-[100dvh] w-full max-w-full bg-surface p-0 text-ink outline-none"
        onClick={(event) => event.target === mobileMenuRef.current && closeMobileMenu()}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-line px-4">
            <span className="font-display text-lg font-extrabold">Greenify</span>
            <button type="button" onClick={closeMobileMenu} className={iconButton} aria-label="Close">
              <X size={22} />
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto p-4">
            {searchField()}
            {isSeller && (
              <Link to="/seller" onClick={closeMobileMenu} className="flex items-center justify-between rounded-xl border border-line px-4 py-3 font-semibold">
                <span className="flex items-center gap-2"><Store size={18} /> {t('seller_hub')}</span>
                <ArrowRight size={18} className="rtl:rotate-180" />
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin" onClick={closeMobileMenu} className="flex items-center justify-between rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary">
                <span className="flex items-center gap-2"><Shield size={18} /> {t('admin')}</span>
                <ArrowRight size={18} className="rtl:rotate-180" />
              </Link>
            )}
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={closeMobileMenu}
                className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3 font-semibold text-ink"
              >
                {link.name}
                <ArrowRight size={18} className="text-ink-soft rtl:rotate-180" />
              </Link>
            ))}
          </div>

          <div className="mt-auto border-t border-line p-4">
            {user ? (
              <div className="flex gap-3">
                <Link to="/profile" onClick={closeMobileMenu} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line px-3 py-3 text-sm font-semibold">
                  <User size={18} /> {t('profile')}
                </Link>
                <button
                  type="button"
                  onClick={() => { logout(); closeMobileMenu(); }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-surface-2 px-3 py-3 text-sm font-semibold text-danger"
                >
                  <LogOut size={18} /> {t('logout')}
                </button>
              </div>
            ) : (
              <Link to="/login" onClick={closeMobileMenu} className="flex items-center justify-center rounded-xl bg-primary px-3 py-3 text-sm font-semibold text-on-primary">
                {t('login')}
              </Link>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
};

export default Navbar;
