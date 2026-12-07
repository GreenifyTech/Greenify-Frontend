import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Banknote, Loader2, Minus, Plus, ShieldCheck, Sprout, Star, Truck } from 'lucide-react';
import toast from 'react-hot-toast';

import { productApi } from '../api/productApi';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { formatPrice } from '../utils/formatCurrency';
import ReviewsSection from '../components/products/ReviewsSection';

const Stars = ({ value }) => (
  <span className="flex items-center gap-0.5" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((step) => (
      <Star key={step} size={14} className={step <= Math.round(value) ? 'fill-wheat text-wheat' : 'text-line'} />
    ))}
  </span>
);

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, tCount, lang } = useLang();
  const { user } = useContext(AuthContext);
  const { addItem } = useContext(CartContext);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [viewers, setViewers] = useState(1);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await productApi.getProductById(id);
        if (!active) return;
        setProduct(data);
        setError(null);
      } catch (err) {
        if (!active) return;
        console.error('Failed to fetch product', err);
        setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    let active = true;
    const fetchViewers = async () => {
      try {
        const data = await productApi.getLiveViewers(id);
        if (active) setViewers(data.live_viewers || 1);
      } catch {
        /* decorative only */
      }
    };
    fetchViewers();
    const interval = setInterval(fetchViewers, 15000);
    return () => { active = false; clearInterval(interval); };
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error(t('login_to_cart'));
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addItem(Number(id), quantity);
      toast.success(t('added_to_cart', { name: product.name }));
    } catch (err) {
      toast.error(err?.response?.data?.detail || t('no_results_body'));
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="skeleton aspect-square rounded-3xl" aria-hidden="true" />
          <div className="space-y-4">
            <div className="skeleton h-8 w-2/3 rounded-lg" aria-hidden="true" />
            <div className="skeleton h-5 w-1/3 rounded-lg" aria-hidden="true" />
            <div className="skeleton h-24 rounded-2xl" aria-hidden="true" />
            <div className="skeleton h-14 rounded-2xl" aria-hidden="true" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-clay-soft text-clay">
          <Sprout size={26} aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold">{t('oops')}</h1>
        <p className="mt-2 text-sm text-ink-soft">{t('no_results_body')}</p>
        <Link to="/products" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary">
          <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" /> {t('back_to_catalog')}
        </Link>
      </div>
    );
  }

  const title = lang === 'ar' && product.name_ar ? product.name_ar : product.name;
  const description = lang === 'ar' && product.description_ar ? product.description_ar : product.description;
  const categoryName = lang === 'ar' && product.category?.name_ar ? product.category.name_ar : product.category?.name;
  const price = Number(product.price);
  const discount = product.discount_price ? Number(product.discount_price) : null;
  const hasDiscount = discount !== null && discount < price;
  const effective = hasDiscount ? discount : price;
  const off = hasDiscount ? Math.round(((price - effective) / price) * 100) : 0;
  const rating = Number(product.rating_avg) || 0;
  const ratingCount = Number(product.rating_count) || 0;
  const soldOut = product.stock === 0;
  const maxQuantity = Math.max(1, Math.min(product.stock || 1, 10));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/products" className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-primary">
        <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" /> {t('back_to_collection')}
      </Link>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-line bg-surface-2">
          {product.image_url ? (
            <img src={product.image_url} alt={title} className="aspect-square w-full object-cover" />
          ) : (
            <div className="flex aspect-square w-full items-center justify-center bg-primary-soft text-primary">
              <Sprout size={64} aria-hidden="true" />
            </div>
          )}
        </div>

        <div>
          {categoryName && (
            <span className="inline-block rounded-md bg-surface-2 px-2 py-0.5 text-xs font-medium text-ink-soft">
              {categoryName}
            </span>
          )}
          <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-ink-soft">
            <Stars value={rating} />
            <span className="font-semibold text-ink">{rating.toFixed(1)}</span>
            <span>({tCount('reviews_short', ratingCount)})</span>
            {product.seller?.full_name && (
              <span className="rounded-md bg-surface-2 px-2 py-0.5">
                {t('seller_label')}: {product.seller.full_name}
              </span>
            )}
          </div>

          <div className="mt-5 flex items-end gap-3">
            <p className="font-display text-3xl font-extrabold text-clay">{formatPrice(effective, lang)}</p>
            {hasDiscount && (
              <>
                <p className="pb-1 text-sm text-ink-soft line-through">{formatPrice(price, lang)}</p>
                <span className="mb-1 rounded-lg bg-clay px-2 py-0.5 text-xs font-bold text-white">-{off}%</span>
              </>
            )}
          </div>

          <p className="mt-3 text-sm">
            {soldOut ? (
              <span className="font-semibold text-danger">{t('out_of_stock')}</span>
            ) : product.stock <= 5 ? (
              <span className="font-semibold text-clay">{t('low_stock', { count: product.stock })}</span>
            ) : (
              <span className="font-semibold text-sprout">{t('in_stock', { count: product.stock })}</span>
            )}
            {viewers > 1 && !soldOut && (
              <span className="ms-3 text-ink-soft">{t('viewing_now', { count: viewers })}</span>
            )}
          </p>

          <div className="tile-shadow-sm mt-6 rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-ink">{t('quantity')}</span>
              <div className="flex items-center rounded-xl border border-line">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1 || soldOut}
                  className="p-2 text-ink disabled:opacity-40"
                  aria-label={t('quantity')}
                >
                  <Minus size={16} aria-hidden="true" />
                </button>
                <span className="w-10 text-center text-sm font-semibold" aria-live="polite">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
                  disabled={quantity >= maxQuantity || soldOut}
                  className="p-2 text-ink disabled:opacity-40"
                  aria-label={t('quantity')}
                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={soldOut || adding}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {adding ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
              {soldOut ? t('out_of_stock') : t('add_to_cart')}
            </button>
            <p className="mt-3 flex items-start gap-2 text-xs text-ink-soft">
              <Banknote size={14} className="mt-0.5 shrink-0" aria-hidden="true" /> {t('cod_note')}
            </p>
          </div>

          <div className="mt-5 grid gap-2 text-sm text-ink-soft sm:grid-cols-2">
            <span className="flex items-center gap-2"><Truck size={16} aria-hidden="true" /> {t('ships_48')}</span>
            <span className="flex items-center gap-2"><ShieldCheck size={16} aria-hidden="true" /> {t('health_guarantee')}</span>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <h2 className="text-lg font-bold">{t('description_title')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {description || t('no_description')}
            </p>
          </div>
        </div>
      </div>

      <ReviewsSection
        productId={product.id}
        onReviewed={() =>
          productApi
            .getProductById(id)
            .then(setProduct)
            .catch(() => {})
        }
      />
    </div>
  );
};

export default ProductDetails;
