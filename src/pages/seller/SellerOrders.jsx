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

// The card shows two amounts and they must not be confusable: what this
// seller's items are worth, and what the buyer paid for the whole order with
// shipping named separately.
const AMOUNT_COPY = {
  en: { items: 'Your items', total: 'Order total', shipping: 'shipping' },
  ar: { items: 'قيمة أصنافك', total: 'إجمالي الطلب', shipping: 'الشحن' },
};

const SellerOrders = () => {
  const { t, lang } = useLang();
  const amounts = AMOUNT_COPY[lang === 'ar' ? 'ar' : 'en'];
  const [lines, setLines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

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

  // A nursery that cannot fulfil a line cancels it here; the server puts the
  // units back on the shelf and tells the buyer.
  const cancelLine = async (line) => {
    setBusyId(line.item_id);
    try {
      const updated = await sellerApi.setLineStatus(line.item_id, 'cancelled');
      setLines((current) => current.map((item) => (item.item_id === updated.item_id ? updated : item)));
      toast.success(t('seller_cancelled'));
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('seller_status_failed'));
    } finally {
      setBusyId(null);
      setConfirmId(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
        <div className="skeleton h-8 w-40 rounded-lg" aria-hidden="true" />
        <div className="skeleton mt-6 h-64 rounded-2xl" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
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
            const canCancel = ['pending', 'processing', 'shipped'].includes(line.item_status);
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
                    <div className="text-end">
                      <span className="block text-[11px] font-semibold text-ink-soft">{amounts.items}</span>
                      <span className="font-display text-lg font-bold">{formatPrice(line.subtotal, lang)}</span>
                      {line.order_total != null ? (
                        <span className="mt-0.5 block text-[11px] text-ink-soft">
                          {amounts.total} {formatPrice(line.order_total, lang)}
                          {line.shipping_fee != null ? ` · ${amounts.shipping} ${formatPrice(line.shipping_fee, lang)}` : ''}
                        </span>
                      ) : null}
                    </div>
                    {step ? (
                      <button
                        type="button"
                        onClick={() => advance(line)}
                        disabled={busyId === line.item_id}
                        className="inline-flex items-center gap-1.5 rounded-medium border border-line px-3 py-2 text-xs font-semibold transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                      >
                        {busyId === line.item_id ? (
                          <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                        ) : (
                          <StepIcon size={14} aria-hidden="true" />
                        )}
                        {t(step.key)}
                      </button>
                    ) : null}
                    {canCancel ? (
                      confirmId === line.item_id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => cancelLine(line)}
                            disabled={busyId === line.item_id}
                            className="rounded-lg bg-danger px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                          >
                            {t('seller_cancel_yes')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmId(null)}
                            className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-ink-soft"
                          >
                            {t('cancel_no')}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmId(line.item_id)}
                          className="text-xs font-semibold text-danger hover:underline"
                        >
                          {t('seller_cancel_line')}
                        </button>
                      )
                    ) : null}
                    {/* No link to the order page here: /orders/:id is the buyer's own
                        order and answers not found to a seller. The card above already
                        carries the customer, the address, the items and both amounts. */}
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
