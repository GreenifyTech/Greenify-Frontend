import { useContext, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Filter, Search, SlidersHorizontal, Sprout, X } from 'lucide-react';
import toast from 'react-hot-toast';

import { getFacets, productApi } from '../api/productApi';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import ProductCard from '../components/products/ProductCard';

const SORT_OPTIONS = [
  { value: 'relevance', labelKey: 'sort_relevance' },
  { value: 'newest', labelKey: 'sort_newest' },
  { value: 'price_asc', labelKey: 'sort_price_low' },
  { value: 'price_desc', labelKey: 'sort_price_high' },
  { value: 'rating', labelKey: 'sort_rating' },
];

const RATING_OPTIONS = ['4.5', '4', '3'];

const FilterPanel = ({ facets, category, rating, stock, onCategory, onRating, onStock, onPrice, onClear, clearLabel, showClear, t, lang }) => {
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
        <h3 className="mb-2 lab">{t('category')}</h3>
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

      <form onSubmit={submitPrice}>
        <h3 className="mb-2 lab">{t('price')}</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            inputMode="numeric"
            value={minDraft}
            onChange={(event) => setMinDraft(event.target.value)}
            placeholder={t('min')}
            aria-label={t('min')}
            className="field h-10 w-full text-sm"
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
            className="field h-10 w-full text-sm"
          />
        </div>
        <button type="submit" className="btn1 mt-2 h-10 w-full">
          {t('apply_filters')}
        </button>
      </form>

      <div>
        <h3 className="mb-2 lab">{t('rating')}</h3>
        <select
          value={rating}
          onChange={(event) => onRating(event.target.value)}
          className="field h-10 w-full text-sm"
        >
          <option value="">{t('any_rating')}</option>
          {RATING_OPTIONS.map((value) => (
            <option key={value} value={value}>{value}+</option>
          ))}
        </select>
      </div>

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
  const sort = searchParams.get('sort') || 'relevance';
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
    rating,
    stock: inStock,
    onCategory: (value) => updateParams({ category: value }),
    onRating: (value) => updateParams({ rating: value }),
    onStock: (value) => updateParams({ stock: value ? '1' : '' }),
    onPrice: (min, max) => updateParams({ min, max }),
    onClear: clearAction,
    clearLabel,
    showClear: canClear,
    t,
    lang,
  };

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-6 lg:px-8">
      <header className="mb-10 max-w-[46rem]">
        <p className="lab">{t('shop_all')}</p>
        <h1 className="display-m mt-4">
          {q ? `${t('results_for')} "${q}"` : t('shop_all')}
        </h1>
        <p className="mt-4 text-[17px] leading-[1.6] text-muted">
          {loading ? t('loading_products') : tCount('products_count', total)}
        </p>
      </header>

      <div className="mb-8 flex flex-col gap-3 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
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
            className="field h-11 w-full ps-10 text-[15px]"
          />
        </form>

        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-sm text-muted">{t('sort_by_label')}</label>
          <select
            id="sort"
            value={sort}
            onChange={(event) => updateParams({ sort: event.target.value })}
            className="field h-11 min-w-[11.5rem] text-[15px]"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{t(option.labelKey)}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[264px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-[6px] border border-line bg-surface p-6">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink">
              <SlidersHorizontal size={16} aria-hidden="true" /> {t('filters')}
            </h2>
            <FilterPanel {...filterProps} />
          </div>
        </aside>

        <details className="rounded-[6px] border border-line bg-surface p-6 lg:hidden">
          <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-ink">
            <span className="flex items-center gap-2">
              <Filter size={16} aria-hidden="true" /> {t('filters')}
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-on-brand">{activeFilterCount}</span>
              )}
            </span>
            <span className="text-xs text-ink-soft">{t('apply_filters')}</span>
          </summary>
          <div className="mt-4">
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
              <h2 className="display-s mt-6">{t('no_results_title')}</h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-muted">{t('no_results_body')}</p>
              {canClear ? (
                <button
                  type="button"
                  onClick={clearAction}
                  className="btn1 mt-8"
                >
                  <X size={14} aria-hidden="true" /> {clearLabel}
                </button>
              ) : null}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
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
                    className="btn1 inline-flex items-center gap-2 px-4 py-2.5 disabled:opacity-40"
                  >
                    <ChevronLeft size={16} className="rtl:rotate-180" aria-hidden="true" /> {t('prev_page')}
                  </button>
                  <span className="text-sm font-semibold text-muted">{t('page_x_of_y', { page, pages })}</span>
                  <button
                    type="button"
                    onClick={() => updateParams({ page: String(page + 1) }, false)}
                    disabled={page >= pages}
                    className="btn1 inline-flex items-center gap-2 px-4 py-2.5 disabled:opacity-40"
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
