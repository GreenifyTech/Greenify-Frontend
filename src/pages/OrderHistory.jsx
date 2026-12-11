import { shippingTail } from '../components/common/shippingText';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Package, Sprout } from 'lucide-react';
import toast from 'react-hot-toast';

import { orderApi } from '../api/orderApi';
import { useLang } from '../context/LangContext';
import { formatPrice } from '../utils/formatCurrency';

const statusTone = {
  pending: 'bg-wheat text-on-wheat',
  confirmed: 'bg-primary-soft text-primary',
  processing: 'bg-primary-soft text-primary',
  shipped: 'bg-clay-soft text-clay',
  delivered: 'bg-sprout/15 text-sprout',
  cancelled: 'bg-surface-2 text-ink-soft',
};

const formatDate = (value, lang) =>
  new Date(value).toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const OrderHistory = () => {
  const { t, tCount, lang } = useLang();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    orderApi
      .getMyOrders()
      .then((data) => {
        if (alive) setOrders(data.items || []);
      })
      .catch(() => {
        toast.error(t('no_orders'));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [t]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
        <div className="skeleton h-8 w-48 rounded-lg" aria-hidden="true" />
        <div className="mt-6 space-y-3">
          <div className="skeleton h-28 rounded-2xl" aria-hidden="true" />
          <div className="skeleton h-28 rounded-2xl" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-[clamp(16px,4vw,32px)] py-[clamp(48px,7vw,80px)]">
        <div className="rounded-2xl border border-line bg-surface p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Package size={26} aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold">{t('no_orders')}</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">{t('no_orders_body')}</p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90"
          >
            <Sprout size={16} aria-hidden="true" />
            {t('start_shopping')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
      <header className="mb-6">
        <h1 className="text-3xl font-bold">{t('orders_title')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t('orders_sub')}</p>
      </header>

      <ul className="space-y-3">
        {orders.map((order) => {
          const tone = statusTone[order.status] || 'bg-surface-2 text-ink-soft';
          const items = order.items || [];
          const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);

          return (
            <li key={order.id}>
              <Link
                to={`/orders/${order.id}`}
                className="block rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-primary"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-lg font-bold">
                        {t('order_number', { id: order.id })}
                      </span>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${tone}`}>
                        {t(`status_${order.status}`)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-soft">
                      {t('ordered_on', { date: formatDate(order.created_at, lang) })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-end">
                      <p className="font-display text-lg font-bold">{formatPrice(order.total_amount, lang)}</p>
                      <p className="text-xs text-ink-soft">{tCount('items_count', totalQty)}</p>
                      {order.shipping_status !== 'quoted' && <p className="text-xs text-ink-soft">{shippingTail(order, lang, formatPrice)}</p>}
                    </div>
                    <ChevronRight size={18} className="text-ink-soft rtl:rotate-180" aria-hidden="true" />
                  </div>
                </div>

                <p className="mt-3 truncate border-t border-line pt-3 text-sm text-ink-soft [unicode-bidi:plaintext]" dir="auto">
                  {items.map((item) => `${item.quantity} x ${item.item_name}`).join(' · ')}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default OrderHistory;
