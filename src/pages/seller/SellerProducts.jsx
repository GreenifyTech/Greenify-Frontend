import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Sprout, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { sellerApi } from '../../api/sellerApi';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';

const SellerProducts = () => {
  const { t, lang } = useLang();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    sellerApi
      .getProducts()
      .then((data) => setProducts(data || []))
      .catch(() => toast.error(t('seller_load_failed')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = async (product) => {
    if (!window.confirm(t('seller_delete_confirm', { name: product.name }))) return;
    setBusyId(product.id);
    try {
      await sellerApi.deleteProduct(product.id);
      setProducts((current) => current.filter((item) => item.id !== product.id));
      toast.success(t('seller_deleted'));
    } catch {
      toast.error(t('seller_delete_failed'));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
        <div className="skeleton h-8 w-44 rounded-lg" aria-hidden="true" />
        <div className="skeleton mt-6 h-64 rounded-2xl" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{t('seller_products')}</h1>
          <p className="mt-1 text-sm text-ink-soft">{t('seller_products_sub')}</p>
        </div>
        <Link
          to="/seller/products/new"
          className="inline-flex items-center gap-2 rounded-medium bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90"
        >
          <Plus size={16} aria-hidden="true" />
          {t('seller_add_product')}
        </Link>
      </header>

      {products.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Sprout size={26} aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold">{t('seller_no_products')}</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">{t('seller_no_products_body')}</p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface">
          {products.map((product) => {
            const name = lang === 'ar' && product.name_ar ? product.name_ar : product.name;
            const low = product.stock <= 5;
            return (
              <li key={product.id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-2 text-ink-soft">
                  {product.image_url ? (
                    <img src={product.image_url} alt={name} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <Sprout size={18} aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold" dir="auto">
                    {name}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
                    <span>{formatPrice(product.price, lang)}</span>
                    {product.name_ar && lang !== 'ar' ? (
                      <span dir="rtl" className="[unicode-bidi:plaintext]">
                        {product.name_ar}
                      </span>
                    ) : null}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    low ? 'bg-clay-soft text-clay' : 'bg-surface-2 text-ink-soft'
                  }`}
                >
                  {t('seller_in_stock', { count: product.stock })}
                </span>
                <div className="flex items-center gap-1">
                  <Link
                    to={`/seller/products/${product.id}/edit`}
                    aria-label={t('seller_edit')}
                    className="rounded-lg p-2 text-ink-soft transition-colors hover:bg-surface-2 hover:text-primary"
                  >
                    <Pencil size={16} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(product)}
                    disabled={busyId === product.id}
                    aria-label={t('seller_delete')}
                    className="rounded-lg p-2 text-ink-soft transition-colors hover:bg-surface-2 hover:text-danger disabled:opacity-50"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default SellerProducts;
