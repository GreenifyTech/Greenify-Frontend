import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Star } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';
import ProductIllustration from './ProductIllustration';
import SafeImage, { staticProductUrl } from '../common/SafeImage';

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
  const soldOut = product.stock === 0;
  // The tag under the picture is a claim: this is the species, not the exact
  // plant that ships. Only a living plant can carry that claim, so it rides on
  // the Plants category and never on a pot, a tool or a bag of soil, where the
  // picture is the item itself and the tag would read as nonsense.
  const isPlant = product.category?.name === 'Plants' || product.category?.name_ar === 'نباتات';

  const handleAdd = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (soldOut || isAdding) return;
    setIsAdding(true);
    try {
      await onAddToCart(product);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-[6px] border border-line bg-surface">
      <Link to={`/products/${product.id}`} className="relative block">
        <div className="aspect-[16/10] overflow-hidden border-b border-line bg-surface-2 sm:aspect-[4/3]">
          {product.image_url ? (
            <>
              <SafeImage
                src={product.image_url}
                fallbackSrc={staticProductUrl(product.id)}
                alt={title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              {isPlant && (
                <span className="absolute bottom-2 start-2 rounded-[2px] bg-page/90 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-muted">
                  {t('photo_species_tag')}
                </span>
              )}
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center px-6 py-5">
              <ProductIllustration slug={product.slug} className="h-full w-full text-ink/70" />
            </div>
          )}
        </div>

        {hasDiscount && (
          <span className="absolute end-3 top-3 rounded-[2px] bg-accent px-2 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-on-brand">
            -{off}%
          </span>
        )}
        {soldOut && (
          <span className="absolute start-3 top-3 rounded-[2px] bg-ink px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-page">
            {t('out_of_stock')}
          </span>
        )}
      </Link>

      <div className="flex flex-grow flex-col gap-1.5 p-4 sm:gap-2 sm:p-[20px]">
        <div className="flex items-center justify-between gap-2">
          <span className="lab truncate">{categoryName || t('shop_all')}</span>
          {ratingCount > 0 && (
            <span
              className="inline-flex shrink-0 items-center gap-1 text-[13px] text-muted"
              aria-label={tCount('reviews_short', ratingCount)}
            >
              <Star size={13} className="fill-warn text-warn" aria-hidden="true" />
              <span className="font-semibold text-ink">{rating.toFixed(1)}</span>
              <span>({ratingCount})</span>
            </span>
          )}
        </div>

        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 font-display text-[16px] font-semibold leading-snug text-ink transition-colors hover:text-brand sm:text-[18px]"
        >
          {title}
        </Link>

        {product.seller?.full_name && (
          <p className="text-[13px] text-muted">{t('by_seller', { name: product.seller.full_name })}</p>
        )}

        <div className="mt-auto space-y-3 pt-2">
          <div className="flex items-baseline gap-2">
            <p className="whitespace-nowrap font-display text-[17px] font-semibold text-ink sm:text-[19px]">
              {formatPrice(effective, lang)}
            </p>
            {hasDiscount && (
              <p className="whitespace-nowrap text-[13px] text-muted line-through">{formatPrice(price, lang)}</p>
            )}
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={soldOut || isAdding}
            aria-label={soldOut ? `${t('out_of_stock')}: ${title}` : `${t('add_to_cart')}: ${title}`}
            aria-busy={isAdding}
            className="btn2 w-full whitespace-nowrap"
          >
            {!soldOut && <Plus size={16} aria-hidden="true" />}
            <span>{soldOut ? t('out_of_stock') : isAdding ? t('adding') : t('add_to_cart')}</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
