import { orderShipping, shippingWords } from '../../components/common/shippingText';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { adminApi } from '../../api/adminApi';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const TONE = {
  pending: 'bg-wheat text-on-wheat',
  processing: 'bg-primary-soft text-primary',
  shipped: 'bg-primary-soft text-primary',
  delivered: 'bg-sprout/15 text-sprout',
  cancelled: 'bg-clay-soft text-clay',
};

const AdminOrders = () => {
  const { t, tCount, lang } = useLang();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let alive = true;
    adminApi
      .getOrders({ status: filter || undefined })
      .then((data) => {
        if (alive) setOrders(Array.isArray(data) ? data : data?.items || []);
      })
      .catch(() => toast.error(t('adm_load_failed')))
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [filter, t]);

  const shown = useMemo(
    () => (filter ? orders.filter((order) => order.status === filter) : orders),
    [orders, filter],
  );

  const changeStatus = async (order, status) => {
    if (status === order.status) return;
    setBusyId(order.id);
    try {
      await adminApi.updateOrderStatus(order.id, status);
      setOrders((current) => current.map((row) => (row.id === order.id ? { ...row, status } : row)));
      toast.success(t('adm_status_saved'));
    } catch {
      toast.error(t('adm_status_failed'));
    } finally {
      setBusyId(null);
    }
  };

  if (loading && orders.length === 0) {
    return (
      <div>
        <div className="skeleton h-8 w-40 rounded-lg" aria-hidden="true" />
        <div className="skeleton mt-6 h-72 rounded-2xl" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div>
      <header>
        <h1 className="text-3xl font-bold">{t('admin_orders')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t('adm_orders_sub')}</p>
      </header>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter('')}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
            filter === '' ? 'bg-ink text-page' : 'border border-line bg-surface text-ink-soft hover:text-ink'
          }`}
        >
          {t('adm_all_statuses')}
        </button>
        <span className="self-center text-xs font-semibold text-ink-soft ms-auto">{tCount('adm_orders_count', shown.length)}</span>
        {STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              filter === status ? 'bg-ink text-page' : 'border border-line bg-surface text-ink-soft hover:text-ink'
            }`}
          >
            {t(`status_${status}`)}
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
        {shown.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-soft">{t('adm_no_orders')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-semibold text-ink-soft">
                  <th className="px-4 py-3 text-start">{t('adm_col_order')}</th>
                  <th className="px-4 py-3 text-start">{t('adm_col_date')}</th>
                  <th className="px-4 py-3 text-end">{t('adm_col_total')}</th>
                  <th className="px-4 py-3 text-start">{t('adm_col_payment')}</th>
                  <th className="px-4 py-3 text-start">{t('adm_col_fulfilment')}</th>
                  <th className="px-4 py-3 text-end">{t('adm_col_actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((order) => (
                  <tr key={order.id}>
                    <td className="px-4 py-3">
                      <Link to={`/orders/${order.id}`} className="font-semibold text-primary hover:underline">
                        {t('order_number', { id: order.id })}
                      </Link>
                      {order.user?.full_name ? (
                        <p className="mt-0.5 text-xs text-ink-soft" dir="auto">
                          <bdi>{order.user.full_name}</bdi>
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {new Date(order.created_at).toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3 text-end font-semibold tabular-nums">
                      {formatPrice(order.total_amount, lang)}
                      <span className="block text-xs font-normal text-ink-soft">{shippingWords(lang).label}: {orderShipping(order, lang, formatPrice)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-semibold text-ink-soft">
                        {order.payment_status === 'paid' ? t('adm_paid') : t('adm_unpaid')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[order.status] || 'bg-surface-2 text-ink-soft'}`}>
                        {t(`status_${order.status}`)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {busyId === order.id ? <Loader2 size={14} className="animate-spin text-ink-soft" aria-hidden="true" /> : null}
                        <select
                          value={order.status}
                          onChange={(event) => changeStatus(order, event.target.value)}
                          aria-label={t('adm_col_fulfilment')}
                          className="min-w-[8.5rem] rounded-lg border border-line bg-surface px-2 py-1.5 text-xs font-semibold text-ink outline-none focus:border-primary"
                        >
                          <span className="self-center text-xs font-semibold text-ink-soft ms-auto">{tCount('adm_orders_count', shown.length)}</span>
        {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {t(`status_${status}`)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
