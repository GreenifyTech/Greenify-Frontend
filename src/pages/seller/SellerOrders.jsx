import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, PackageCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';

import { sellerApi } from '../../api/sellerApi';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';

const NEXT_STEP = {
  pending: { status: 'processing', icon: PackageCheck, key: 'seller_mark_processing' },
  processing: { status: 'shipped', icon: Truck, key: 'seller_mark_shipped' },
  shipped: { status: 'delivered', icon: PackageCheck, key: 'seller_mark_delivered' },
};

const SellerOrders = () => {
  const { t, lang } = useLang();
  const [lines, setLines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let alive = true;
    sellerApi
      .getOrders()
      .then((data) => {
        if (alive) setLines(data || []);
      })
      .catch(() => toast.error(t('seller_load_failed')))
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [t]);

  const advance = async (line) => {
    const step = NEXT_STEP[line.item_status];
    if (!step) return;
    setBusyId(line.item_id);
    try {
      const updated = await sellerApi.setLineStatus(line.item_id, step.status);
      setLines((current) => current.map((item) => (item.item_id === updated.item_id ? updated : item)));
      toast.success(t('seller_status_saved'));
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('seller_status_failed'));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="skeleton h-8 w-40 rounded-lg" aria-hidden="true" />
        <div className="skeleton mt-6 h-64 rounded-2xl" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header>
        <h1 className="text-3xl font-bold">{t('seller_orders')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t('seller_orders_sub')}</p>
      </header>

      {lines.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-10 text-center text-sm text-ink-soft">
          {t('seller_no_orders')}
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {lines.map((line) => {
            const step = NEXT_STEP[line.item_status];
            const StepIcon = step?.icon;
            return (
              <li key={line.item_id} className="rounded-2xl border border-line bg-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold">
                        {t('order_number', { id: line.order_id })}
                      </span>
                      <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-ink-soft">
                        {t(`status_${line.item_status}`)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold" dir="auto">
                      {line.quantity} x {line.item_name}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {line.buyer_name}
                      {line.buyer_phone ? ` · ${line.buyer_phone}` : ''}
                    </p>
                    <p className="mt-2 whitespace-pre-line text-xs text-ink-soft" dir="auto">
                      {line.shipping_address}
                    </p>
                    {line.notes ? (
                      <p className="mt-1 text-xs italic text-ink-soft" dir="auto">
                        {line.notes}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="font-display text-lg font-bold">{formatPrice(line.subtotal, lang)}</span>
                    {step ? (
                      <button
                        type="button"
                        onClick={() => advance(line)}
                        disabled={busyId === line.item_id}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                      >
                        {busyId === line.item_id ? (
                          <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                        ) : (
                          <StepIcon size={14} aria-hidden="true" />
                        )}
                        {t(step.key)}
                      </button>
                    ) : null}
                    <Link
                      to={`/orders/${line.order_id}`}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      {t('seller_view_order')}
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default SellerOrders;
