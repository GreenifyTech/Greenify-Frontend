import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Banknote, Loader2, Minus, Plus, Sprout, Star } from 'lucide-react';
import toast from 'react-hot-toast';

import { productApi } from '../api/productApi';
import { track } from '../utils/analytics';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { formatPrice } from '../utils/formatCurrency';
import ProductIllustration from '../components/products/ProductIllustration';
import SafeImage, { staticProductUrl } from '../components/common/SafeImage';
import ReviewsSection from '../components/products/ReviewsSection';
import { creditSourceName, photoCredit } from '../content/photo-credits';
import { btn } from '../components/ui/button';
import { LAB, display } from '../components/ui/type';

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
        setError(err?.response?.status || 0);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [id]);

  // One view per product, on the page that shows it.
  useEffect(() => {
    if (product?.id) track('product_view', { productId: product.id, categoryId: product.category_id });

  }, [product?.id, product?.category_id]);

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
      <div className="mx-auto max-w-7xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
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
        <h1 className="mt-4 text-2xl font-extrabold">
          {error === 404 ? t('product_missing_title') : t('product_load_error_title')}
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          {error === 404 ? t('product_missing_body') : t('product_load_error_body')}
        </p>
        <Link to="/products" className="mt-6 inline-flex items-center gap-2 rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary">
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
  const credit = photoCredit(product.slug);
  const soldOut = product.stock === 0;
  const maxQuantity = Math.max(1, Math.min(product.stock || 1, 10));

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-6 lg:px-8">
      <Link to="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" /> {t('back_to_collection')}
      </Link>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <div className="overflow-hidden rounded-[6px] border border-line bg-surface-2">
            {product.image_url ? (
              <SafeImage src={product.image_url} fallbackSrc={staticProductUrl(product.id)} alt={title} className="aspect-[4/3] w-full object-cover" />
            ) : (

              <div className="flex aspect-[4/3] w-full items-center justify-center p-6">
                <ProductIllustration slug={product.slug} className="h-full w-full text-ink/80" />

              </div>
            )}
            {product.image_url && credit ? (
              <p className="border-t border-line px-4 py-3 text-[12px] leading-[1.5] text-muted">
                {t('photo_illustrative')}{' '}
                {t('photo_credit_label')}{' '}
                <a
                  href={credit.source}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="underline decoration-line underline-offset-2 hover:text-ink"
                >
                  <bdi>{credit.artist}</bdi>
                </a>
                {', '}
                <a
                  href={credit.licenceUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="underline decoration-line underline-offset-2 hover:text-ink"
                >
                  {credit.licence}
                </a>
                {creditSourceName(credit) ? `, ${creditSourceName(credit)}` : ''}
              </p>
            ) : null}
          </div>

        </div>

        <div>
          {categoryName && <p className={LAB}>{categoryName}</p>}
          <h1 className={`${display('m')} mt-4`}>{title}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-[15px] text-muted">
            {ratingCount > 0 ? (
              <>
                <Stars value={rating} />
                <span className="font-semibold text-ink">{rating.toFixed(1)}</span>
                <span>({tCount('reviews_short', ratingCount)})</span>
              </>
            ) : (
              <span>{t('no_reviews_yet')}</span>
            )}
            {product.seller?.full_name && (
              <span>
                {t('seller_label')}: <bdi>{product.seller.full_name}</bdi>
              </span>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-end gap-3">
            <p className="font-display text-[34px] font-semibold leading-none text-ink">{formatPrice(effective, lang)}</p>
            {hasDiscount && (
              <>
                <p className="text-[15px] text-muted line-through">{formatPrice(price, lang)}</p>
                <span className="rounded-[2px] bg-accent px-2 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-on-brand">-{off}%</span>
              </>
            )}
          </div>

          <p className="mt-3 text-[15px]">

            {soldOut ? (
              <span className="font-semibold text-danger">{t('out_of_stock')}</span>
            ) : product.stock <= 5 ? (

              <span className="font-semibold text-accent">{t('low_stock', { count: product.stock })}</span>
            ) : (
              <span className="font-semibold text-brand">{t('in_stock', { count: product.stock })}</span>
            )}
          </p>

          {product.care &&
            (() => {
              // Only the facts that exist for this species are shown: a species
              // whose size could not be sourced shows three lines, not a fourth
              // line with a number nobody stands behind.
              const rows = [
                ['care_light', product.care.light_en, product.care.light_ar],
                ['care_water', product.care.water_en, product.care.water_ar],
                ['care_soil', product.care.soil_en, product.care.soil_ar],
                ['care_size', product.care.size_en, product.care.size_ar],
              ].filter(([, en, ar]) => (lang === 'ar' ? ar : en));
              return (
                <section className="mt-8 rounded-[6px] border border-line bg-surface p-6">
                  <p className={LAB}>{t('care_title')}</p>
                  <div className="mt-4 divide-y divide-line">
                    {rows.map(([labelKey, en, ar], index) => (
                      <div
                        key={labelKey}
                        className={index === 0 ? 'pb-4' : index === rows.length - 1 ? 'pt-4' : 'py-4'}
                      >
                        <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">
                          {t(labelKey)}

                        </p>
                        <p className="mt-1 text-[16px] leading-[1.6] text-ink">
                          <bdi>{lang === 'ar' ? ar : en}</bdi>
                        </p>

                      </div>
                    ))}
                  </div>
                </section>
              );
            })()}

          <div className="mt-8 rounded-[6px] border border-line bg-surface p-6">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[15px] font-semibold text-ink">{t('quantity')}</span>
              <div className="flex items-center rounded-medium border border-line">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1 || soldOut}
                  className="flex h-11 w-11 items-center justify-center text-ink disabled:opacity-40"
                  aria-label={`${t('decrease')} ${t('quantity')}`}
                >
                  <Minus size={16} aria-hidden="true" />
                </button>
                <span className="w-9 text-center text-[15px] font-semibold tabular-nums" role="status" aria-label={`${t('quantity')}: ${quantity}`}>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
                  disabled={quantity >= maxQuantity || soldOut}
                  className="flex h-11 w-11 items-center justify-center text-ink disabled:opacity-40"
                  aria-label={`${t('increase')} ${t('quantity')}`}

                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={soldOut || adding}
              className={`${btn('primary')} inline-flex mt-5 w-full`}
            >
              {adding ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
              {soldOut ? t('out_of_stock') : t('add_to_cart')}
            </button>
            <p className="mt-4 flex items-start gap-2 text-[13px] leading-[1.5] text-muted">
              <Banknote size={15} className="mt-0.5 shrink-0" aria-hidden="true" /> {t('cod_note')}
            </p>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <h2 className={display('s')}>{t('description_title')}</h2>
            <p className="mt-3 text-[16px] leading-[1.65] text-muted">
              {description || t('no_description')}
            </p>
          </div>
        </div>
      </div>

      {/* Reviews come after the product, never in front of its name and price. */}
      <div className="mt-12 border-t border-line pt-8">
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
    </div>
  );
};

export default ProductDetails;
