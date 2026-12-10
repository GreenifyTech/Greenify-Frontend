import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BadgeCheck, Banknote, HeartHandshake, Search, Sprout, Stethoscope, Store,
} from 'lucide-react';
import toast from 'react-hot-toast';

import { productApi } from '../api/productApi';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import ProductCard from '../components/products/ProductCard';
import Hero from '../components/home/Hero';

const Home = () => {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { addItem } = useContext(CartContext);

  const [picks, setPicks] = useState([]);
  const [totalProducts, setTotalProducts] = useState(null);
  const [sellerCount, setSellerCount] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [products, cats, stats] = await Promise.all([
          productApi.getAllProducts({ sort: 'rating', in_stock: true, page_size: 4 }),
          productApi.getCategories(),
          productApi.getStats(),
        ]);
        if (!active) return;
        setPicks(products.items || []);
        setTotalProducts(stats?.products ?? products.total ?? 0);
        setSellerCount(stats?.sellers ?? 0);
        // Six fits the grid and keeps the marketplace wider than plants alone.
        setCategories((cats || []).filter((cat) => !cat.parent_id).slice(0, 6));
      } catch (error) {
        console.error('Home data failed', error);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => { active = false; };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
  };

  const handleAddToCart = async (product) => {
    if (!user) {
      toast.error(t('login_to_cart'));
      navigate('/login');
      return;
    }
    try {
      await addItem(Number(product.id), 1);
      toast.success(t('added_to_cart', { name: product.name }));
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('no_results_body'));
    }
  };

  const reasons = [
    { icon: Store, title: t('why_1_t'), body: t('why_1_b') },
    { icon: Banknote, title: t('why_2_t'), body: t('why_2_b') },
    { icon: HeartHandshake, title: t('why_3_t'), body: t('why_3_b') },
  ];

  return (
    <div className="bg-page">
      <Hero />

      {/* The search and the shop numbers used to sit beside the hero copy. The
          approved hero is the photograph alone, so they move to the first strip
          under it rather than disappearing. */}
      <section className="mx-auto max-w-7xl px-[clamp(16px,4vw,32px)] py-[clamp(24px,3vw,40px)]">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <form onSubmit={handleSearch} role="search" className="flex max-w-lg gap-2">
              <label htmlFor="hero-search" className="sr-only">{t('search_label')}</label>
              <div className="relative flex-grow">
                <Search size={18} aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-3 my-auto text-ink-soft" />
                <input
                  id="hero-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('search_placeholder')}
                  className="w-full rounded-xl border border-line bg-surface py-3 ps-10 pe-3 text-sm text-ink placeholder:text-ink-soft/70 focus:border-primary"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90"
              >
                {t('search')}
              </button>
            </form>

            <div className="mt-5 rounded-2xl border border-line bg-surface p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-10 w-10 flex-none items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Stethoscope size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-base font-extrabold text-ink">{t('doctor_card_title')}</p>
                  <p className="mt-1 text-sm text-ink-soft">{t('doctor_card_body')}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('greenify:open-doctor'))}
                      className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90"
                    >
                      {t('doctor_card_cta')}
                    </button>
                    <Link
                      to="/ai-doctor"
                      className="text-sm font-semibold text-ink-soft underline-offset-4 hover:text-primary hover:underline"
                    >
                      {t('doctor_card_more')}
                    </Link>
                  </div>
                  <p className="mt-2 text-xs text-ink-soft/80">{t('doctor_free_note')}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="tile-shadow rounded-3xl border border-ink/10 bg-primary-soft p-6 sm:p-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 flex items-center justify-between rounded-2xl bg-surface p-4">
                  <div>
                    <p className="font-display text-2xl font-extrabold text-ink">{totalProducts === null ? '\u2014' : totalProducts}</p>
                    <p className="text-xs text-ink-soft">{t('stat_plants')}</p>
                  </div>
                  <Sprout size={36} className="text-sprout" aria-hidden="true" />
                </div>
                <div className="rounded-2xl bg-surface p-4">
                  <p className="font-display text-2xl font-extrabold text-ink">{sellerCount === null ? '\u2014' : sellerCount}</p>
                  <p className="text-xs text-ink-soft">{t('stat_sellers')}</p>
                </div>
                <div className="rounded-2xl bg-surface p-4">
                  <p className="font-display text-xl font-extrabold text-clay">COD</p>
                  <p className="text-xs text-ink-soft">{t('stat_cash')}</p>
                </div>
              </div>
            </div>
            <span className="absolute -bottom-3 -start-3 rounded-xl bg-wheat px-3 py-1 text-xs font-bold text-on-wheat">
              {lang === 'ar' ? 'شحن لكل المحافظات' : 'Ships across Egypt'}
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">{t('shop_by_crate')}</h2>
            <p className="mt-1 text-sm text-ink-soft">{t('shop_by_crate_sub')}</p>
          </div>
          <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
            {t('view_all')} <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {categories.length === 0 && !loading
            ? [0, 1, 2, 3].map((key) => (
                <div key={key} className="h-28 rounded-2xl border border-line bg-surface" />
              ))
            : categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.id}`}
                  className="tile-shadow-sm flex h-28 flex-col justify-between rounded-2xl border border-line bg-surface p-4 transition-transform hover:-translate-y-0.5"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <Sprout size={16} aria-hidden="true" />
                  </span>
                  <span className="font-semibold text-ink">
                    {lang === 'ar' && cat.name_ar ? cat.name_ar : cat.name}
                  </span>
                </Link>
              ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">{t('fresh_picks')}</h2>
            <p className="mt-1 text-sm text-ink-soft">{t('fresh_picks_sub')}</p>
          </div>
          <Link to="/products?sort=rating" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
            {t('view_all')} <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-[clamp(14px,2.2vw,20px)]">
          {loading
            ? [0, 1, 2, 3].map((key) => (
                <div key={key} className="skeleton h-72 rounded-2xl" aria-hidden="true" />
              ))
            : picks.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
              ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
        <h2 className="text-2xl font-extrabold sm:text-3xl">{t('why_greenify')}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {reasons.map((reason) => (
            <div key={reason.title} className="rounded-2xl border border-line bg-surface p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-clay-soft text-clay">
                <reason.icon size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold">{reason.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{reason.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-[clamp(16px,4vw,32px)] pb-[clamp(40px,6vw,64px)]">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-line bg-surface-2 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-sprout">
              <BadgeCheck size={22} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-extrabold">{t('seller_band_title')}</h2>
              <p className="mt-1 max-w-xl text-sm text-ink-soft">{t('seller_band_body')}</p>
            </div>
          </div>
          <Link
            to="/sell"
            className="shrink-0 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90"
          >
            {t('seller_band_cta')}
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
