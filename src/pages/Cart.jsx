import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Banknote, Minus, Plus, Sprout, Trash2 } from 'lucide-react';

import { CartContext } from '../context/CartContext';
import { useLang } from '../context/LangContext';
import { formatPrice } from '../utils/formatCurrency';
import { productLineName } from '../utils/productName';
import { shippingApi } from '../api/shippingApi';
import { fromLabel, lowestFee, shippingWords, totalLabel } from '../components/common/shippingText';

const Cart = () => {
  const { cart, loading, updateQuantity, removeItem, clearCart } = useContext(CartContext);
  const { t, tCount, lang } = useLang();
  const [busyId, setBusyId] = useState(null);
  const [terms, setTerms] = useState(null);
  useEffect(() => { shippingApi.get().then(setTerms).catch(() => setTerms(null)); }, []);

  const items = cart?.items || [];
  const total = Number(cart?.total) || 0;
  const count = Number(cart?.count) || 0;

  const changeQuantity = async (item, next) => {
    if (next < 1 || busyId) return;
    setBusyId(item.id);
    try {
      await updateQuantity(item.id, next);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item) => {
    setBusyId(item.id);
    try {
      await removeItem(item.id);
    } finally {
      setBusyId(null);
    }
  };

  if (loading && items.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
        <div className="skeleton h-8 w-40 rounded-lg" aria-hidden="true" />
        <div className="mt-6 space-y-3">
          <div className="skeleton h-24 rounded-2xl" aria-hidden="true" />
          <div className="skeleton h-24 rounded-2xl" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Sprout size={26} aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold">{t('empty_cart')}</h1>
        <p className="mt-2 text-sm text-ink-soft">{t('empty_cart_body')}</p>
        <Link to="/products" className="mt-6 rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary">
          {t('continue_shopping')}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-[clamp(16px,4vw,32px)] py-[clamp(24px,3vw,40px)]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{t('cart_title')}</h1>
          <p className="mt-1 text-sm text-ink-soft">{tCount('items_count', count)}</p>
        </div>
        <button type="button" onClick={clearCart} className="text-sm font-semibold text-clay hover:underline">
          {t('clear_cart')}
        </button>
      </header>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)]">
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="flex gap-4 rounded-2xl border border-line bg-surface p-3 sm:p-4">
              <Link to={`/products/${item.product_id}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-primary-soft">
                {item.product_image ? (
                  <img src={item.product_image} alt={productLineName(item, lang)} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-primary">
                    <Sprout size={24} aria-hidden="true" />
                  </span>
                )}
              </Link>

              <div className="flex min-w-0 flex-grow flex-col gap-1">
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/products/${item.product_id}`} className="truncate font-semibold text-ink hover:text-primary">
                    {productLineName(item, lang)}
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    disabled={busyId === item.id}
                    aria-label={`${t('remove')}: ${productLineName(item, lang)}`}
                    className="flex h-11 w-11 items-center justify-center rounded-medium text-ink-soft hover:bg-surface-2 hover:text-danger disabled:opacity-40"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
                <p className="text-sm text-ink-soft">{formatPrice(item.discount_price ?? item.price, lang)}</p>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-3">
                  <div className="flex items-center rounded-medium border border-line">
                    <button
                      type="button"
                      onClick={() => changeQuantity(item, item.quantity - 1)}
                      disabled={item.quantity <= 1 || busyId === item.id}
                      className="flex h-11 w-11 items-center justify-center text-ink disabled:opacity-40"
                      aria-label={`${t('decrease')} ${t('quantity')}`}
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <span className="w-9 text-center text-[15px] font-semibold tabular-nums" role="status" aria-label={`${t('quantity')}: ${item.quantity}`}>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => changeQuantity(item, item.quantity + 1)}
                      disabled={busyId === item.id}
                      className="flex h-11 w-11 items-center justify-center text-ink disabled:opacity-40"
                      aria-label={`${t('increase')} ${t('quantity')}`}
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <span className="whitespace-nowrap font-display font-bold text-clay">{formatPrice(item.subtotal, lang)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24">
          <dl className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-ink-soft">{t('subtotal')}</dt>
              <dd className="font-semibold">{formatPrice(total, lang)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-ink-soft">{shippingWords(lang).label}</dt>
              <dd className="font-semibold">
                {lowestFee(terms) == null
                  ? shippingWords(lang).pending
                  : (terms.free_over != null && total >= terms.free_over
                    ? shippingWords(lang).free
                    : `${fromLabel(lang)} ${formatPrice(lowestFee(terms), lang)}`)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-2">
              <dt className="font-semibold">{totalLabel(null, lang, t('total'))}</dt>
              <dd className="font-display text-xl font-extrabold text-clay">{formatPrice(total, lang)}</dd>
            </div>
          </dl>

          <p className="mt-3 flex items-start gap-2 text-xs text-ink-soft">
            <Banknote size={14} className="mt-0.5 shrink-0" aria-hidden="true" /> {t('delivery_note')}
          </p>

          <Link
            to="/checkout"
            className="mt-4 flex items-center justify-center gap-2 rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90"
          >
            {t('checkout')}
          </Link>
          <Link to="/products" className="mt-3 block text-center text-sm font-medium text-ink-soft hover:text-primary">
            {t('continue_shopping')}
          </Link>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
