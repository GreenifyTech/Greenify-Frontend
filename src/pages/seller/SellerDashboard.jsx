import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Banknote, Boxes, PackageCheck, Plus, Sprout } from 'lucide-react';
import toast from 'react-hot-toast';

import { sellerApi } from '../../api/sellerApi';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';

const SellerDashboard = () => {
  const { t, lang } = useLang();
  const [overview, setOverview] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([sellerApi.getOverview(), sellerApi.getOrders({ limit: 5 })])
      .then(([stats, lines]) => {
        if (!alive) return;
        setOverview(stats);
        setOrders(lines || []);
      })
      .catch(() => toast.error(t('seller_load_failed')))
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [t]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
        <div className="skeleton h-8 w-52 rounded-lg" aria-hidden="true" />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-2xl" aria-hidden="true" />
          ))}
        </div>
      </div>
    );
  }

  const stats = overview || {};
  const cards = [
    { key: 'live', label: t('seller_live'), value: stats.live_product_count ?? 0, Icon: Sprout },
    { key: 'open', label: t('seller_open_lines'), value: stats.open_item_count ?? 0, Icon: Boxes },
    { key: 'units', label: t('seller_units'), value: stats.units_sold ?? 0, Icon: PackageCheck },
    { key: 'revenue', label: t('seller_revenue'), value: formatPrice(stats.revenue ?? 0, lang), Icon: Banknote },
  ];

  return (
    <div className="mx-auto max-w-5xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{t('seller_hub')}</h1>
          <p className="mt-1 text-sm text-ink-soft">{t('seller_hub_sub')}</p>
        </div>
        <Link
          to="/seller/products/new"
          className="inline-flex items-center gap-2 rounded-medium bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90"
        >
          <Plus size={16} aria-hidden="true" />
          {t('seller_add_product')}
        </Link>
      </header>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ key, label, value, Icon }) => (
          <div key={key} className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center gap-2 text-ink-soft">
              <Icon size={16} aria-hidden="true" />
              <span className="text-xs font-semibold">{label}</span>
            </div>
            <p className={`mt-2 font-display text-2xl font-bold ${key === 'revenue' ? 'text-clay' : ''}`}>
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">{t('seller_low_stock')}</h2>
            <Link to="/seller/products" className="text-xs font-semibold text-primary hover:underline">
              {t('seller_products')}
            </Link>
          </div>
          {(stats.low_stock || []).length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">{t('seller_no_low_stock')}</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {stats.low_stock.map((product) => (
                <li key={product.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="truncate" dir="auto">
                    {lang === 'ar' && product.name_ar ? product.name_ar : product.name}
                  </span>
                  <span className="rounded-full bg-clay-soft px-2 py-0.5 text-xs font-semibold text-clay">
                    {t('seller_left', { count: product.stock })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">{t('seller_recent_orders')}</h2>
            <Link to="/seller/orders" className="text-xs font-semibold text-primary hover:underline">
              {t('seller_orders')}
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">{t('seller_no_orders')}</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {orders.map((line) => (
                <li key={line.item_id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0 truncate" dir="auto">
                    {line.quantity} x {line.item_name}
                  </span>
                  <span className="shrink-0 text-xs text-ink-soft">{t(`status_${line.item_status}`)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default SellerDashboard;
