import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Plus, Sprout, Star } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';

const ProductCard = ({ product, onAddToCart }) => {
  const { t, tCount, lang } = useLang();
  const [isAdding, setIsAdding] = useState(false);

  const price = Number(product.price);
  const discount = product.discount_price ? Number(product.discount_price) : null;
  const hasDiscount = discount !== null && discount < price;
  const effective = hasDiscount ? discount : price;
  const off = hasDiscount ? Math.round(((price - effective) / price) * 100) : 0;

  const title = lang === 'ar' && product.name_ar ? product.name_ar : product.name;
  const categoryName =
    lang === 'ar' && product.category?.name_ar ? product.category.name_ar : product.category?.name;
  const rating = Number(product.rating_avg) || 0;
  const ratingCount = Number(product.rating_count) || 0;

  const handleAdd = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (product.stock === 0 || isAdding) return;
    setIsAdding(true);
    try {
      await onAddToCart(product);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-shadow hover:shadow-lg">
      <Link to={`/products/${product.id}`} className="relative block">
        <div className="aspect-[4/3] overflow-hidden bg-surface-2">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-primary-soft text-primary">
              <Sprout size={40} aria-hidden="true" />
            </div>
          )}
        </div>

        {hasDiscount && (
          <span className="absolute end-3 top-3 rounded-lg bg-clay px-2 py-1 text-[11px] font-bold text-white">
            -{off}%
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute start-3 top-3 rounded-lg bg-ink px-2 py-1 text-[11px] font-semibold text-page">
            {t('out_of_stock')}
          </span>
        )}
      </Link>

      <div className="flex flex-grow flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-soft">
          <span className="truncate rounded-md bg-surface-2 px-2 py-0.5 font-medium">
            {categoryName || t('shop_all')}
          </span>
          {ratingCount > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1" aria-label={tCount('reviews_short', ratingCount)}>
              <Star size={13} className="fill-wheat text-wheat" aria-hidden="true" />
              <span className="font-semibold text-ink">{rating.toFixed(1)}</span>
              <span>({ratingCount})</span>
            </span>
          )}
        </div>

        <Link to={`/products/${product.id}`} className="line-clamp-2 text-base font-semibold leading-snug text-ink hover:text-primary">
          {title}
        </Link>

        {product.seller?.full_name && (
          <p className="text-xs text-ink-soft">{t('by_seller', { name: product.seller.full_name })}</p>
        )}

        <div className="mt-auto space-y-2.5 pt-3">
          <div className="flex items-baseline gap-2">
            <p className="whitespace-nowrap font-display text-lg font-bold text-clay">{formatPrice(effective, lang)}</p>
            {hasDiscount && <p className="whitespace-nowrap text-xs text-ink-soft line-through">{formatPrice(price, lang)}</p>}
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={product.stock === 0 || isAdding}
            aria-label={`${t('add_to_cart')}: ${title}`}
            className="inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isAdding ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            <span>{t('add_to_cart')}</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
