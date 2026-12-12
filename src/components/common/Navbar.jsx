import Logo from './Logo';
import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Flower2, Globe, House, Info, LayoutDashboard, LogIn, LogOut, Menu, Moon, Phone,
  Search, ShoppingBag, Sprout, Stethoscope, Store, Sun, User, X,
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import { useLang } from '../../context/LangContext';
import { useTheme } from '../../context/ThemeContext';
import { FIELD, FIELD_TEXT } from '../ui/field';
import { btn, NAVLINK } from '../ui/button';


const ICON = 18;

/* One chip for every item in the utility row: a line icon that carries the
   meaning, and the word beside it. Same stroke weight as the rest of the set. */
const Chip = ({ as: Tag = 'button', icon: Icon, label, children, className = '', labelClass = 'hidden sm:inline', ...rest }) => (
  <Tag className={`${btn('secondary', 'chip')} ${className || 'inline-flex'}`} aria-label={label} {...rest}>
    <Icon size={ICON} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
    <span className={labelClass} dir="auto">{label}</span>
    {children}
  </Tag>
);

/* A control whose word has gone. The tooltip is the label: it is the title
   attribute, so it appears on hover on a desktop and is read out as the name
   of the button by a screen reader, and it needs no JavaScript.
   The box is 44 by 44 so the target is the same size as a finger, and every
   icon in the row is drawn at the same weight and size, so the four read as
   one set rather than four different buttons. */
/* The control's box as utilities: 44 by 44, one 4px corner, the field ring,
   ink on hover. Tailwind puts hover behind a real-pointer query, so a tap on
   a touch screen no longer leaves the button inverted. Display is left to the
   caller: the row uses inline-flex, and the search control needs `hidden` at
   phone width. */
const CTL =
  'h-11 w-11 shrink-0 items-center justify-center rounded-medium border border-field bg-transparent p-0 ' +
  'text-ink transition-colors hover:border-ink hover:bg-ink hover:text-page ' +
  'active:shadow-[inset_0_0_0_1px_var(--page)] disabled:cursor-not-allowed disabled:opacity-45';

const IconButton = ({ as: Tag = 'button', icon: Icon, label, className = '', children, ...rest }) => (
  <Tag
    className={`${CTL} relative ${className}`}
    aria-label={label}
    title={label}
    {...rest}
  >
    <Icon size={ICON} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
    {children}
  </Tag>
);

const NAV_ICONS = {
  '/products': ShoppingBag,
  '/bouquets': Flower2,
  '/ai-doctor': Stethoscope,
  '/plant-tips': Sprout,
  '/about': Info,
};

/* Drawer buttons: display is spelled at the call site, never in the shared string. */
const DRAWER_BTN2 = `${btn('secondary')} inline-flex flex-1`;
const DRAWER_BTN = `${btn('primary')} inline-flex w-full`;

/* One row shape for the drawer: icon, label, and the current page marked. */
const DrawerItem = ({ to, icon: Icon, label, onNavigate, active }) => (
  <Link
    to={to}
    onClick={onNavigate}
    aria-current={active ? 'page' : undefined}
    className={`flex items-center gap-3 border px-4 py-3 text-[17px] font-semibold ${
      active ? 'border-primary bg-primary/5 text-primary' : 'border-line bg-surface text-ink'
    }`}
  >
    <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
    <span dir="auto">{label}</span>
  </Link>
);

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
    { name: lang === 'ar' ? 'عن المشروع' : 'About', path: '/about' },
  ];

  const langLabel = lang === 'en' ? 'العربية' : 'English';
  // The drawer keeps the words, because it has the room and a phone user has no
  // hover to reveal a tooltip with.
  const themeLabel = lang === 'ar'
    ? (theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن')
    : (theme === 'dark' ? 'Light mode' : 'Dark mode');

  const searchField = (id) => (
    <form onSubmit={submitSearch} role="search" className="relative w-full">
      <label htmlFor={id} className="sr-only">{t('search_label')}</label>
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t('search_placeholder')}
        className={`${FIELD} ${FIELD_TEXT}`}
      />
    </form>
  );

  return (
    <>
      <header className="sticky top-0 z-[100] bg-page">
        <div className="mx-auto flex max-w-[1200px] items-center gap-x-3 px-4 py-3 sm:px-6">
          {/* Below 360 the lockup keeps the emblem and drops the wordmark:
              the four controls and the full lockup cannot both fit, and the
              emblem alone still says whose site this is. */}
          <Link to="/" className="shrink-0" aria-label="Greenify">
            <Logo size={32} fluid wordmarkClassName="text-[clamp(19px,6.1vw,32px)] max-[359px]:hidden" />
          </Link>

          <nav aria-label={t('pg_nav_main')} className="hidden min-w-0 items-center gap-x-3 xl:flex 2xl:gap-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`${NAVLINK} inline-flex whitespace-nowrap`}
                aria-current={pathname === link.path ? 'page' : undefined}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="ms-auto flex shrink-0 items-center justify-end gap-2">
            {/* Wide enough for its own placeholder: at 160px the field left
                110px of text room for a 124px placeholder, so "Search the shop"
                was cut at the edge of the box. */}
            <div className="hidden w-48 2xl:block">{searchField('nav-search')}</div>
            <Link to="/products" aria-label={t('search_label')} title={t('search_label')} className={`${CTL} hidden xl:inline-flex 2xl:hidden`}>
              <Search size={ICON} strokeWidth={1.75} aria-hidden="true" />
            </Link>

            {/* Theme and language live in the mobile menu below xl. On a
                phone every control in this row costs width the row does not
                have, and the row widening the layout viewport is what clipped
                the menu button. From xl the menu button is gone, so they come
                back here where there is room. */}
            <IconButton
              type="button"
              onClick={toggleTheme}
              icon={theme === 'dark' ? Sun : Moon}
              label={theme === 'dark' ? (lang === 'ar' ? 'خلي الوضع الفاتح' : 'Switch to light mode') : (lang === 'ar' ? 'خلي الوضع الداكن' : 'Switch to dark mode')}
              className="hidden xl:inline-flex"
            />
            <Chip type="button" onClick={toggleLang} icon={Globe} label={langLabel} aria-label={t('language_toggle')} className="hidden xl:inline-flex" />
            <IconButton
              as={Link}
              to="/cart"
              icon={ShoppingBag}
              label={itemCount > 0 ? `${t('cart')} (${itemCount})` : t('cart')}
              className="inline-flex"
            >
              {itemCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1.5 -end-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-on-brand"
                >
                  {itemCount}
                </span>
              )}
            </IconButton>
            <Chip as={Link} to="/support" icon={Phone} label={t('support_contact')} className="hidden lg:inline-flex" />
            {isSeller && (
              <Chip as={Link} to="/seller" icon={Store} label={t('seller_hub')} className="hidden xl:inline-flex" />
            )}
            {isAdmin && (
              <Chip as={Link} to="/admin" icon={LayoutDashboard} label={t('admin')} className="hidden xl:inline-flex" />
            )}
            {user ? (
              <>
                {/* Signed in, the row carries four controls beside the lockup and
                    at 360 it ran past the edge. Both of these are in the drawer
                    already, so on a phone they stay there and the row keeps two. */}
                <IconButton type="button" onClick={logout} icon={LogOut} label={t('logout')} className="hidden sm:inline-flex" />
                <IconButton as={Link} to="/profile" icon={User} label={t('profile')} className="hidden sm:inline-flex" />
              </>
            ) : (
              <Chip as={Link} to="/login" icon={LogIn} label={t('login')} />
            )}

            <IconButton
              type="button"
              onClick={openMobileMenu}
              icon={Menu}
              label={t('menu')}
              aria-expanded={isMobileMenuOpen}
              /* The box stays on the gutter: it is the visible edge of the row,
                 level with the emblem, and pulling the icon out to the gutter
                 would leave the 44px box 3px from the screen edge. */
              className="inline-flex xl:hidden"
            />
          </div>
        </div>
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <hr className={pathname === '/' ? 'rule-header-home' : 'rule-header'} />
        </div>
      </header>

      <dialog
        ref={mobileMenuRef}
        className="fixed inset-y-0 end-0 m-0 h-[100dvh] max-h-[100dvh] w-[86%] max-w-sm border-s border-line bg-page p-0 text-ink outline-none"
        onClick={(event) => event.target === mobileMenuRef.current && closeMobileMenu()}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <Logo size={24} />
            <button
              type="button"
              onClick={closeMobileMenu}
              className={`${CTL} inline-flex`}
              aria-label={t('close')}
              title={t('close')}
            >
              <X size={ICON} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
            </button>

          </div>

          <div className="space-y-2 overflow-y-auto p-4">
            {searchField('nav-search-mobile')}
            <DrawerItem to="/" icon={House} label={t('nav_home')} onNavigate={closeMobileMenu} active={pathname === '/'} />
            {navLinks.map((link) => (
              <DrawerItem
                key={link.path}
                to={link.path}
                icon={NAV_ICONS[link.path]}
                label={link.name}
                onNavigate={closeMobileMenu}
                active={pathname === link.path}
              />
            ))}
            <DrawerItem to="/support" icon={Phone} label={t('support_contact')} onNavigate={closeMobileMenu} active={pathname === '/support'} />
            {isSeller && (
              <DrawerItem to="/seller" icon={Store} label={t('seller_hub')} onNavigate={closeMobileMenu} active={pathname === '/seller'} />
            )}
            {isAdmin && (
              <DrawerItem to="/admin" icon={LayoutDashboard} label={t('admin')} onNavigate={closeMobileMenu} active={pathname === '/admin'} />
            )}

            <div className="pt-4">
              <p className="lab">{t('display_settings')}</p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={toggleLang} className={DRAWER_BTN2}>
                  <span dir="auto">{langLabel}</span>
                </button>
                <button type="button" onClick={toggleTheme} className={DRAWER_BTN2}>
                  <span dir="auto">{themeLabel}</span>
                </button>

              </div>
            </div>
          </div>

          <div className="mt-auto border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {user ? (
              <div className="flex gap-2">
                <Link to="/profile" onClick={closeMobileMenu} className={DRAWER_BTN2}>{t('profile')}</Link>
                <button type="button" onClick={() => { logout(); closeMobileMenu(); }} className={DRAWER_BTN2}>{t('logout')}</button>
              </div>
            ) : (
              <Link to="/login" onClick={closeMobileMenu} className={DRAWER_BTN}>{t('login')}</Link>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
};

export default Navbar;
