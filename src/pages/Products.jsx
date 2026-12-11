import { useContext, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, Filter, Search, SlidersHorizontal, Sprout, X } from 'lucide-react';
import toast from 'react-hot-toast';

import { getFacets, productApi } from '../api/productApi';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import ProductCard from '../components/products/ProductCard';
import { FIELD } from '../components/ui/field';
import { btn } from '../components/ui/button';
import { LAB, display } from '../components/ui/type';

const SORT_OPTIONS = [
  { value: 'newest', labelKey: 'sort_newest' },

  { value: 'price_asc', labelKey: 'sort_price_low' },

  { value: 'price_desc', labelKey: 'sort_price_high' },
];

const FilterPanel = ({ facets, category, stock, onCategory, onStock, onPrice, onClear, clearLabel, showClear, t, lang }) => {
  const [minDraft, setMinDraft] = useState('');
  const [maxDraft, setMaxDraft] = useState('');

  const submitPrice = (event) => {
    event.preventDefault();
    onPrice(minDraft, maxDraft);
  };

  const chip = (isActive) =>
    `flex w-full items-center justify-between rounded-[4px] px-3 py-2 text-start text-[15px] ${

      isActive ? 'bg-brand font-semibold text-on-brand' : 'text-ink hover:bg-surface-2'

    }`;

  return (
    <div className="space-y-6">
      <div>
        <h3 className={`mb-2 ${LAB}`}>{t('category')}</h3>
        <ul className="space-y-1">
          <li>
            <button type="button" onClick={() => onCategory('')} className={chip(category === '')}>
              {t('all_categories')}
            </button>
          </li>
          {(facets?.categories || []).map((cat) => (
            <li key={cat.id}>

              <button
                type="button"

                onClick={() => onCategory(String(cat.id))}
                disabled={cat.count === 0}
                className={`${chip(category === String(cat.id))} disabled:opacity-40`}
              >
                <span className="truncate">{lang === 'ar' && cat.name_ar ? cat.name_ar : cat.name}</span>
                <span className="ms-2 shrink-0 text-xs text-ink-soft">{cat.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form id="price-filter" onSubmit={submitPrice}>

        <h3 className={`mb-2 ${LAB}`}>{t('price')}</h3>
        <div className="flex items-center gap-2">
          <input

            type="number"
            min="0"
            inputMode="numeric"
            value={minDraft}
            onChange={(event) => setMinDraft(event.target.value)}
            placeholder={t('min')}
            aria-label={t('min')}
            className={`${FIELD} h-10 w-full text-sm`}
          />
          <span className="text-ink-soft">-</span>
          <input
            type="number"

            min="0"
            inputMode="numeric"
            value={maxDraft}
            onChange={(event) => setMaxDraft(event.target.value)}

            placeholder={t('max')}
            aria-label={t('max')}
            className={`${FIELD} h-10 w-full text-sm`}
          />
        </div>
      </form>

      <label className="flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          checked={stock}

          onChange={(event) => onStock(event.target.checked)}
          className="h-4 w-4 rounded border-line text-primary focus:ring-primary"
        />
        {t('in_stock_only')}
      </label>

      {showClear ? (
        <button type="button" onClick={onClear} className="text-sm font-semibold text-brand hover:underline">
          {clearLabel}
        </button>
      ) : null}

      <button type="submit" form="price-filter" className={`${btn('primary')} inline-flex w-full`}>
        {t('apply_filters')}
      </button>
    </div>

  );
};

const Products = () => {
  const { t, tCount, lang } = useLang();

  const { user } = useContext(AuthContext);
  const { addItem } = useContext(CartContext);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [facets, setFacets] = useState(null);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  // "Best match" only exists when there is something to match. With no query the
  // shop shows its own arrangement, which is a choice rather than a ranking.

  const sortOptions = q
    ? [{ value: 'relevance', labelKey: 'sort_best_match' }, ...SORT_OPTIONS]
    : [{ value: 'featured', labelKey: 'sort_featured' }, ...SORT_OPTIONS];
  const sort = searchParams.get('sort') || (q ? 'relevance' : 'featured');
  const minPrice = searchParams.get('min') || '';
  const maxPrice = searchParams.get('max') || '';
  const inStock = searchParams.get('stock') === '1';
  const rating = searchParams.get('rating') || '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const updateParams = (patch, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || value === false) next.delete(key);
      else next.set(key, String(value));
    });

    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    let active = true;

    const load = async () => {

      setLoading(true);
      setError(null);
      try {
        const [data, facetData] = await Promise.all([
          productApi.getAllProducts({
            search: q || undefined,
            category_id: category || undefined,
            min_price: minPrice || undefined,

            max_price: maxPrice || undefined,
            min_rating: rating || undefined,
            in_stock: inStock || undefined,
            sort,
            page,
            page_size: 12,
          }),

          getFacets({ search: q || undefined }),
        ]);
        if (!active) return;
        setProducts(data.items || []);
        setTotal(data.total || 0);
        setPages(data.pages || 0);
        setFacets(facetData);
      } catch (err) {
        if (!active) return;

        console.error('Product search failed', err);
        setError(true);
        setProducts([]);
        setTotal(0);
        setPages(0);
      } finally {

        if (active) setLoading(false);
      }
    };

    load();
    return () => { active = false; };
  }, [q, category, minPrice, maxPrice, rating, inStock, sort, page]);

  const handleAddToCart = async (product) => {
    if (!user) {

      toast.error(t('login_to_cart'));
      navigate('/login');
      return;
    }
    try {

      await addItem(Number(product.id), 1);
      toast.success(t('added_to_cart', { name: product.name }));
    } catch (err) {
      toast.error(err?.response?.data?.detail || t('no_results_body'));
    }
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('q') || '';
    updateParams({ q: String(value).trim() });

  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });

  };

  // Clearing should undo whatever is actually narrowing the list. On a query
  // only result that is the search itself, not an empty set of filters.
  const clearSearch = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const activeFilterCount = [category, minPrice, maxPrice, rating, inStock ? '1' : ''].filter(Boolean).length;

  const hasQuery = Boolean(q);
  const hasFilters = activeFilterCount > 0;
  const canClear = hasFilters || hasQuery;

  const clearLabel = hasFilters ? t('clear_filters') : t('clear_search');
  const clearAction = hasFilters ? clearFilters : clearSearch;

  const filterProps = {
    facets,
    category,
    stock: inStock,
    onCategory: (value) => updateParams({ category: value }),
    onStock: (value) => updateParams({ stock: value ? '1' : '' }),
    onPrice: (min, max) => updateParams({ min, max }),
    onClear: clearAction,
    clearLabel,
    showClear: canClear,

    t,
    lang,

  };

  return (
    <div className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,32px)] py-[clamp(24px,4vw,48px)]">
      {/* The label and the count sit on one line across the full width and
          the title below them, so the block reads as a composition instead of
          one right-aligned column with the other half of the screen empty. */}
      <header className="mb-6 max-w-[46rem] border-b border-line pb-5 sm:mb-10 sm:border-0 sm:pb-0">
        <div className="flex items-baseline justify-between gap-3">
          <p className={LAB}>{t('shop_all')}</p>
          <p className="text-[13px] leading-none text-muted sm:hidden">
            {loading ? t('loading_products') : tCount('products_count', total)}
          </p>
        </div>

        <h1 className={`${display('m', { size: false, leading: false })} mt-2 text-[clamp(1.75rem,6.5vw,2.6rem)] leading-[1.15] sm:mt-4`}>

          {q ? `${t('results_for')} "${q}"` : t('shop_all')}
        </h1>
        <p className="mt-2 hidden text-[15px] leading-[1.6] text-muted sm:mt-4 sm:block sm:text-[17px]">
          {loading ? t('loading_products') : tCount('products_count', total)}
        </p>
      </header>

      <div className="mb-5 flex flex-col gap-2 border-b border-line pb-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pb-6">
        <form onSubmit={submitSearch} role="search" className="relative w-full sm:max-w-md">
          <label htmlFor="results-search" className="sr-only">{t('search_label')}</label>
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-3 my-auto text-muted" />
          <input
            id="results-search"
            key={q}
            name="q"

            type="search"
            defaultValue={q}
            placeholder={t('search_placeholder')}
            className={`${FIELD} h-11 w-full ps-10 text-[15px]`}
          />
        </form>

        {/* One control, label inside it. On a phone the label beside a
            full-width select was left outside the box, cramped against the
            edge, with the arrow stranded at the far side. */}
        <div className="relative flex h-11 w-full items-center gap-2 rounded-[4px] border border-line bg-surface ps-3 pe-9 sm:w-auto sm:min-w-[15rem]">
          <label htmlFor="sort" className="shrink-0 text-[13px] text-muted">{t('sort_by_label')}</label>
          <span aria-hidden="true" className="h-5 w-px shrink-0 bg-line" />
          <select
            id="sort"
            value={sort}

            onChange={(event) => updateParams({ sort: event.target.value })}
            className="min-w-0 flex-1 appearance-none bg-transparent text-[15px] font-semibold text-ink outline-none"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>{t(option.labelKey)}</option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted" />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[264px_1fr] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-[6px] border border-line bg-surface p-6">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink">

              <SlidersHorizontal size={16} aria-hidden="true" /> {t('filters')}

            </h2>
            <FilterPanel {...filterProps} />
          </div>
        </aside>

        {/* Collapsed, this is a row, not a box with a button inside it: the
            old summary carried "Show results", which read as a control and did
            nothing. The count and the chevron are the whole of it. */}
        <details className="group rounded-[6px] border border-line bg-surface lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2">
              <Filter size={16} aria-hidden="true" /> {t('filters')}
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-on-brand">{activeFilterCount}</span>

              )}
            </span>

            <ChevronDown size={16} aria-hidden="true" className="text-muted transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-line p-4">
            <FilterPanel {...filterProps} />
          </div>
        </details>

        <section>
          {error && (
            <div className="mb-4 rounded-[4px] border border-danger/40 bg-surface p-4 text-sm text-danger">{t('no_results_body')}</div>
          )}

          {loading ? (

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((key) => (
                <div key={key} className="skeleton h-[22rem] rounded-[6px]" aria-hidden="true" />

              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-[6px] border border-line bg-surface px-8 py-16 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[6px] bg-surface-2 text-brand">
                <Sprout size={24} aria-hidden="true" />
              </span>
              <h2 className={`${display('s')} mt-6`}>{t('no_results_title')}</h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-muted">{t('no_results_body')}</p>
              {canClear ? (
                <button
                  type="button"

                  onClick={clearAction}
                  className={`${btn('primary')} inline-flex mt-8`}
                >
                  <X size={14} aria-hidden="true" /> {clearLabel}

                </button>
              ) : null}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-[clamp(14px,2.2vw,20px)]">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
                ))}
              </div>

              {pages > 1 && (
                <nav className="mt-8 flex items-center justify-between" aria-label="Pagination">
                  <button
                    type="button"
                    onClick={() => updateParams({ page: String(page - 1) }, false)}

                    disabled={page <= 1}
                    className={`${btn('primary', 'pager')} inline-flex disabled:opacity-40`}
                  >
                    <ChevronLeft size={16} className="rtl:rotate-180" aria-hidden="true" /> {t('prev_page')}
                  </button>
                  <span className="text-sm font-semibold text-muted">{t('page_x_of_y', { page, pages })}</span>
                  <button
                    type="button"
                    onClick={() => updateParams({ page: String(page + 1) }, false)}
                    disabled={page >= pages}

                    className={`${btn('primary', 'pager')} inline-flex disabled:opacity-40`}
                  >
                    {t('next_page')} <ChevronRight size={16} className="rtl:rotate-180" aria-hidden="true" />
                  </button>
                </nav>
              )}

            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default Products;
