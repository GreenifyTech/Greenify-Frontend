import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import { useLang } from '../../context/LangContext';
import { useTheme } from '../../context/ThemeContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { itemCount } = useContext(CartContext);
  const { lang, toggleLang, t } = useLang();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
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

  const themeLabel = lang === 'ar'
    ? (theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن')
    : (theme === 'dark' ? 'Light mode' : 'Dark mode');
  const langLabel = lang === 'en' ? 'العربية' : 'English';

  const searchField = (id) => (
    <form onSubmit={submitSearch} role="search" className="relative w-full">
      <label htmlFor={id} className="sr-only">{t('search_label')}</label>
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t('search_placeholder')}
        className="field"
      />
    </form>
  );

  return (
    <>
      <header className="sticky top-0 z-[100] bg-page">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-5 sm:px-6">
          <Link to="/" className="shrink-0" aria-label="Greenify">
            <span className="wordmark">Greenify<span className="seed" aria-hidden="true" /></span>
          </Link>

          <nav aria-label="Main" className="order-4 flex w-full flex-wrap items-center gap-x-4 lg:order-none lg:w-auto">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="navlink"
                aria-current={pathname === link.path ? 'page' : undefined}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="ms-auto flex flex-wrap items-center justify-end gap-1.5">
            <div className="hidden w-36 lg:block">{searchField('nav-search')}</div>
            <button type="button" onClick={toggleTheme} className="btn2 !px-3 !text-[13px]" aria-label={themeLabel}>
              <span dir="auto">{themeLabel}</span>
            </button>
            <button type="button" onClick={toggleLang} className="btn2 !px-3 !text-[13px]" aria-label={t('language_toggle')}>
              <span dir="auto">{langLabel}</span>
            </button>
            <Link to="/cart" className="btn2 !px-3 !text-[13px]" aria-label={`${t('cart')} (${itemCount})`}>
              <span dir="ltr">{t('cart')} ({itemCount})</span>
            </Link>
            {isSeller && (
              <Link to="/seller" className="btn2 hidden lg:inline-flex !px-3 !text-[13px]">{t('seller_hub')}</Link>
            )}
            {isAdmin && (
              <Link to="/admin" className="btn2 hidden lg:inline-flex !px-3 !text-[13px]">{t('admin')}</Link>
            )}
            {user ? (
              <>
                <Link to="/profile" className="btn2 hidden sm:inline-flex !px-3 !text-[13px]">{t('profile')}</Link>
                <button type="button" onClick={logout} className="btn2 hidden sm:inline-flex !px-3 !text-[13px]">{t('logout')}</button>
              </>
            ) : (
              <Link to="/login" className="btn !px-4 !text-[15px]">{t('login')}</Link>
            )}
            <button type="button" onClick={openMobileMenu} className="btn2 lg:hidden" aria-label="Menu">Menu</button>
          </div>
        </div>
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <hr className={pathname === '/' ? 'rule-header-home' : 'rule-header'} />
        </div>
      </header>

      <dialog
        ref={mobileMenuRef}
        className="fixed inset-0 m-0 h-[100dvh] max-h-[100dvh] w-full max-w-full bg-page p-0 text-ink outline-none"
        onClick={(event) => event.target === mobileMenuRef.current && closeMobileMenu()}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="wordmark">Greenify<span className="seed" aria-hidden="true" /></span>
            <button type="button" onClick={closeMobileMenu} className="btn2" aria-label="Close">Close</button>
          </div>

          <div className="space-y-2 overflow-y-auto p-4">
            {searchField('nav-search-mobile')}
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={closeMobileMenu}
                className="flex items-center justify-between border border-line bg-surface px-4 py-3 text-[17px] font-semibold"
              >
                {link.name}
              </Link>
            ))}
            {isSeller && (
              <Link to="/seller" onClick={closeMobileMenu} className="flex items-center justify-between border border-line bg-surface px-4 py-3 text-[17px] font-semibold">
                {t('seller_hub')}
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin" onClick={closeMobileMenu} className="flex items-center justify-between border border-line bg-surface px-4 py-3 text-[17px] font-semibold">
                {t('admin')}
              </Link>
            )}
          </div>

          <div className="mt-auto border-t border-line p-4">
            {user ? (
              <div className="flex gap-2">
                <Link to="/profile" onClick={closeMobileMenu} className="btn2 flex-1">{t('profile')}</Link>
                <button type="button" onClick={() => { logout(); closeMobileMenu(); }} className="btn2 flex-1">{t('logout')}</button>
              </div>
            ) : (
              <Link to="/login" onClick={closeMobileMenu} className="btn w-full">{t('login')}</Link>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
};

export default Navbar;
