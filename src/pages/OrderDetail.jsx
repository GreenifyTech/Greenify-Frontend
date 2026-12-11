import { orderShipping, shippingWords, totalLabel } from '../components/common/shippingText';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Banknote, MapPin, MessageSquare, Package, Sprout } from 'lucide-react';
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

const STEPS = ['placed', 'confirmed', 'packing', 'shipped', 'delivered'];
const STATUS_STEP = {
  pending: 0,
  confirmed: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
};

const formatDate = (value, lang) =>
  new Date(value).toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

// An order keeps the photo link it was bought with, so a photo replaced or
// deleted later can 404 here. Fall back to the plant mark instead of a gap.
const OrderThumb = ({ src, alt }) => {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return <Sprout size={20} aria-hidden="true" />;
  }
  return (
    <img
      src={src}
      alt={alt}
      className="h-full w-full object-cover"
      loading="lazy"
      onError={() => setBroken(true)}
    />
  );
};

const OrderDetail = () => {
  const { id } = useParams();
  const { t, lang } = useLang();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [lastChecked, setLastChecked] = useState(null);
  const [justMoved, setJustMoved] = useState(false);

  useEffect(() => {
    let alive = true;
    orderApi
      .getOrder(id)
      .then((data) => {
        if (alive) setOrder(data);
      })
      .catch(() => {
        toast.error(t('order_not_found'));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [id, t]);

  // The status moves without a reload. While the order can still change, the
  // page re-reads it every 30 seconds, pauses while the tab is hidden so a
  // background tab costs nothing, and stops for good once the order is
  // delivered or cancelled. A failed check is not the buyer's problem: it is
  // skipped silently and the next one tries again.
  const liveStatus = order ? ['delivered', 'cancelled'].includes(order.status) : true;
  useEffect(() => {
    if (!order || liveStatus) return undefined;
    let alive = true;
    const tick = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const fresh = await orderApi.getOrder(id);
        if (!alive) return;
        setOrder((current) => {
          if (current && fresh.status !== current.status) setJustMoved(true);
          return fresh;
        });
        setLastChecked(new Date());
      } catch {
        // A dropped check leaves the page as it was; the next tick retries.
      }
    };
    const timer = setInterval(tick, 30000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [id, liveStatus]);

  const cancel = async () => {
    setCancelling(true);
    try {
      const updated = await orderApi.cancelOrder(order.id);
      setOrder(updated);
      toast.success(t('cancel_done'));
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('order_not_found'));
    } finally {
      setCancelling(false);
      setConfirming(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
        <div className="skeleton h-8 w-40 rounded-lg" aria-hidden="true" />
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="skeleton h-64 rounded-2xl lg:col-span-2" aria-hidden="true" />
          <div className="skeleton h-64 rounded-2xl" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-[clamp(16px,4vw,32px)] py-[clamp(48px,7vw,80px)] text-center">
        <h1 className="text-2xl font-bold">{t('order_not_found')}</h1>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
          {t('back_to_orders')}
        </Link>
      </div>
    );
  }

  const tone = statusTone[order.status] || 'bg-surface-2 text-ink-soft';
  const currentStep = STATUS_STEP[order.status];
  const cancelled = order.status === 'cancelled';
  const canCancel = ['pending', 'confirmed'].includes(order.status);
  const items = order.items || [];
  // A nursery can cancel its own line after the order was placed, so what the
  // buyer owes can be less than the order they first saw.
  const due = Number(order.amount_due ?? order.total_amount);
  const removed = Number(order.total_amount) - due;

  return (
    <div className="mx-auto max-w-5xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-primary"
      >
        <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
        {t('back_to_orders')}
      </Link>

      <header className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">{t('order_number', { id: order.id })}</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {t('ordered_on', { date: formatDate(order.created_at, lang) })}
          </p>
        </div>
        <div className="text-end">
          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${tone}`}>
            {t(`status_${order.status}`)}
          </span>
          {!liveStatus && (
            <p className="mt-1.5 text-[11px] text-muted">
              {justMoved ? `${t('order_live_moved')} ` : ''}
              {lastChecked
                ? t('order_live_checked', { time: lastChecked.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) })
                : t('order_live_note')}
            </p>
          )}
        </div>
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-base font-bold">{t('timeline')}</h2>
            {cancelled ? (
              <p className="mt-3 rounded-xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">
                {t('cancelled_note')}
              </p>
            ) : (
              <ol className="mt-4 flex items-start justify-between gap-1">
                {STEPS.map((step, index) => {
                  const done = index <= currentStep;
                  return (
                    <li key={step} className="flex flex-1 flex-col items-center gap-2 text-center">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                          done ? 'bg-primary text-on-primary' : 'border border-line bg-surface text-ink-soft'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className={`text-[11px] font-medium ${done ? 'text-ink' : 'text-ink-soft'}`}>
                        {t(`step_${step}`)}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Package size={16} aria-hidden="true" />
              {t('order_items')}
            </h2>
            <ul className="mt-4 divide-y divide-line">
              {items.map((item) => {
                const gone = item.status === 'cancelled';
                return (
                <li key={item.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-2 text-ink-soft${gone ? ' opacity-50' : ''}`}>
                    <OrderThumb src={item.image_url || item.product?.image_url || item.bouquet?.reference_image_url} alt={item.item_name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-semibold [unicode-bidi:plaintext]${gone ? ' text-ink-soft line-through' : ''}`} dir="auto">{item.item_name}</p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {t('units_line', { count: item.quantity, price: formatPrice(item.unit_price, lang) })}
                      {gone ? ` · ${t('line_cancelled')}` : ''}
                    </p>
                  </div>
                  <p className={`text-sm font-semibold${gone ? ' text-ink-soft line-through' : ''}`}>{formatPrice(item.subtotal, lang)}</p>
                </li>
                );
              })}
            </ul>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-base font-bold">{t('order_summary')}</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">{t('subtotal')}</dt>
                <dd>{formatPrice(Number(order.total_amount) - Number(order.shipping_fee || 0), lang)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">{shippingWords(lang).label}</dt>
                <dd>{orderShipping(order, lang, formatPrice)}</dd>
              </div>
              {removed > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-ink-soft">{t('cancelled_items')}</dt>
                  <dd className="text-ink-soft" dir="ltr">−{formatPrice(removed, lang)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-line pt-2 text-base font-bold">
                <dt>{removed > 0 ? t('total_due') : totalLabel(order, lang, t('total'))}</dt>
                <dd>{formatPrice(due, lang)}</dd>
              </div>
            </dl>

            <div className="mt-4 space-y-3 border-t border-line pt-4 text-sm">
              <div className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 shrink-0 text-ink-soft" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-ink-soft">{t('ship_to')}</p>
                  <p className="mt-0.5 whitespace-pre-line [unicode-bidi:plaintext]" dir="auto">{order.shipping_address}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Banknote size={16} className="mt-0.5 shrink-0 text-ink-soft" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-ink-soft">{t('payment')}</p>
                  <p className="mt-0.5">{t('cash_on_delivery')}</p>
                </div>
              </div>
              {order.notes ? (
                <div className="flex items-start gap-2">
                  <MessageSquare size={16} className="mt-0.5 shrink-0 text-ink-soft" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-ink-soft">{t('order_notes')}</p>
                    <p className="mt-0.5 text-ink-soft [unicode-bidi:plaintext]" dir="auto">{order.notes}</p>
                  </div>
                </div>
              ) : null}
            </div>

            {canCancel && !confirming ? (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="mt-5 w-full rounded-medium border border-line px-4 py-2.5 text-sm font-semibold text-danger transition-colors hover:border-danger"
              >
                {t('cancel_order')}
              </button>
            ) : null}

            {confirming ? (
              <div className="mt-5 rounded-xl border border-danger/40 bg-surface-2 p-3">
                <p className="text-xs text-ink-soft">{t('cancel_confirm')}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={cancel}
                    disabled={cancelling}
                    className="flex-1 rounded-lg bg-danger px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    {cancelling ? t('cancelling') : t('cancel_yes')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    disabled={cancelling}
                    className="flex-1 rounded-lg border border-line px-3 py-2 text-xs font-semibold"
                  >
                    {t('cancel_no')}
                  </button>
                </div>
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5 text-sm">
            <p className="font-semibold">{t('need_help')}</p>
            <Link
              to="/support"
              className="mt-3 block rounded-medium border border-line px-4 py-2.5 text-center text-sm font-semibold hover:border-primary hover:text-primary"
            >
              {t('contact_support')}
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default OrderDetail;
