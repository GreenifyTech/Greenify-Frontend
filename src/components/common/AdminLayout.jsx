import { useContext, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Flower2, History, LayoutDashboard, LogOut, Menu, MessageSquare, Package, ShoppingCart, Store, Tag, Truck, Users, X } from 'lucide-react';

import { Emblem } from './Logo';
import { AuthContext } from '../../context/AuthContext';
import { useLang } from '../../context/LangContext';

const AdminLayout = () => {
  const { t } = useLang();
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const items = [
    { to: '/admin', label: t('admin_dashboard'), Icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: t('admin_products'), Icon: Package },
    { to: '/admin/categories', label: t('admin_categories'), Icon: Tag },
    { to: '/admin/orders', label: t('admin_orders'), Icon: ShoppingCart },
    { to: '/admin/shipping', label: t('admin_shipping'), Icon: Truck },
    { to: '/admin/sellers', label: t('admin_sellers'), Icon: Store },
    { to: '/admin/users', label: t('admin_users'), Icon: Users },
    { to: '/admin/support', label: t('admin_support'), Icon: MessageSquare },
    { to: '/admin/bouquets', label: t('admin_bouquets'), Icon: Flower2 },
    { to: '/admin/activity', label: t('admin_activity'), Icon: History },
    { to: '/admin/knowledge', label: t('admin_knowledge'), Icon: BookOpen },
  ];

  const navLink = ({ isActive }) =>
    `flex min-h-11 items-center gap-3 rounded-medium px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-primary-soft text-primary' : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
    }`;

  const navList = () => (
    <nav className="space-y-1">
      {items.map(({ to, label, Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={navLink} onClick={() => setOpen(false)}>
          <Icon size={18} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-page">
      <header className="sticky top-0 z-30 border-b border-line bg-surface lg:hidden">
        <div className="flex items-center justify-between px-[clamp(16px,4vw,32px)] py-3">
          <span className="font-display text-lg font-bold">{t('admin_title')}</span>
          <button type="button" onClick={() => setOpen(true)} className="rounded-lg p-2 text-ink-soft" aria-label={t('admin_menu')}>
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-[clamp(16px,4vw,32px)] py-[clamp(24px,3vw,32px)]">
        <aside className="sticky top-6 hidden h-fit w-56 shrink-0 rounded-2xl border border-line bg-surface p-4 lg:block">
          <Link to="/" className="flex items-center gap-2 px-2 py-1 font-display text-lg font-bold">
            <Emblem height={20} className="text-ink" />
            {t('admin_title')}
          </Link>
          <div className="mt-4">
            {navList()}
          </div>
          <div className="mt-6 space-y-1 border-t border-line pt-4">
            <Link to="/" className="flex min-h-11 items-center gap-3 rounded-medium px-3 py-2 text-sm text-ink-soft hover:bg-surface-2">
              <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
              {t('admin_back_to_shop')}
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-medium px-3 py-2 text-sm text-ink-soft hover:bg-surface-2"
            >
              <LogOut size={18} aria-hidden="true" />
              {t('admin_logout')}
            </button>
          </div>
        </aside>

        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              aria-label={t('admin_close_menu')}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-black/40"
            />
            <div className="absolute inset-y-0 start-0 w-64 bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold">{t('admin_title')}</span>
                <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 text-ink-soft">
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <div className="mt-4">
                {navList()}
              </div>
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
