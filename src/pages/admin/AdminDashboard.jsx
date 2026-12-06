import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Banknote, Boxes, Clock, Package, ShoppingCart, Users } from 'lucide-react';
import toast from 'react-hot-toast';

import { adminApi } from '../../api/adminApi';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';

const AdminDashboard = () => {
  const { t, lang } = useLang();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([adminApi.getStats(), adminApi.getOrders({ page: 1, page_size: 5 })])
      .then(([statsData, ordersData]) => {
        if (!alive) return;
        setStats(statsData);
        const list = Array.isArray(ordersData) ? ordersData : ordersData.items || [];
        setOrders(list.slice(0, 5));
      })
      .catch(() => toast.error(t('admin_load_failed')))
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [t]);

  if (loading) {
    return (
      <div>
        <div className="skeleton h-8 w-52 rounded-lg" aria-hidden="true" />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton h-24 rounded-2xl" aria-hidden="true" />
          ))}
        </div>
      </div>
    );
  }

  const cards = [
    { key: 'orders', label: t('admin_total_orders'), value: stats?.total_orders ?? 0, Icon: ShoppingCart },
    { key: 'revenue', label: t('admin_total_revenue'), value: formatPrice(stats?.total_revenue ?? 0, lang), Icon: Banknote },
    { key: 'users', label: t('admin_customers'), value: stats?.total_users ?? 0, Icon: Users },
    { key: 'products', label: t('admin_live_products'), value: stats?.total_products ?? 0, Icon: Boxes },
    { key: 'pending', label: t('admin_pending_orders'), value: stats?.pending_orders ?? 0, Icon: Clock },
    { key: 'payments', label: t('admin_pending_payments'), value: stats?.pending_payments ?? 0, Icon: Package },
  ];

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{t('admin_dashboard')}</h1>
          <p className="mt-1 text-sm text-ink-soft">{t('admin_dashboard_sub')}</p>
        </div>
        <Link to="/admin/orders" className="text-sm font-semibold text-primary hover:underline">
          {t('admin_orders')}
        </Link>
      </header>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ key, label, value, Icon }) => (
          <div key={key} className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center gap-2 text-ink-soft">
              <Icon size={16} aria-hidden="true" />
              <span className="text-xs font-semibold">{label}</span>
            </div>
            <p className={`mt-2 font-display text-2xl font-bold ${key === 'revenue' ? 'text-clay' : ''}`}>{value}</p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-base font-bold">{t('admin_recent_orders')}</h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">{t('seller_no_orders')}</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {orders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="font-semibold">{t('order_number', { id: order.id })}</span>
                <span className="text-xs text-ink-soft">{t(`status_${order.status}`)}</span>
                <span className="font-semibold">{formatPrice(order.total_amount, lang)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default AdminDashboard;
