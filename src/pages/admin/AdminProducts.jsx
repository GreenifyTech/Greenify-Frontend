import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, ImagePlus, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

import { adminApi } from '../../api/adminApi';
import { productApi } from '../../api/productApi';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';
import { uploadImage } from '../../utils/uploadImage';

const emptyForm = {
  name: '',
  description: '',
  price: '',
  stock: '',
  category_id: '',
  is_featured: false,
  image_url: '',
  product_type: 'PLANT',
};

const field =
  'w-full rounded-medium border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink outline-none transition-colors focus:border-primary';
const label = 'mb-1 block text-xs font-semibold text-ink-soft';

const AdminProducts = () => {
  const { t, tCount, lang } = useLang();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const fileRef = useRef(null);

  // The catalogue is longer than one page, so the table asks for a page at a
  // time and the search runs on the server: every product stays reachable.
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [debounced, setDebounced] = useState('');
  const PAGE_SIZE = 20;

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debounced]);

  const load = useCallback(async () => {
    const data = await productApi.getAllProducts({
      page,
      page_size: PAGE_SIZE,
      q: debounced || undefined,
    });
    const items = data?.items || [];
    setProducts(items);
    setMeta({ total: data?.total ?? items.length, pages: Math.max(1, data?.pages ?? 1) });
  }, [page, debounced]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([load(), productApi.getCategories()])
      .then(([, categoryData]) => {
        if (alive) setCategories(categoryData || []);
      })
      .catch(() => toast.error(t('adm_load_failed')))
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [load, t]);

  const reload = async () => {
    await load();
  };

  const categoryName = (id) => {
    const found = categories.find((c) => c.id === id);
    if (!found) return '—';
    return lang === 'ar' ? found.name_ar || found.name : found.name;
  };

  // The server already applied the search, so what came back is what to show.
  const shown = useMemo(() => products, [products]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, category_id: String(categories[0]?.id || '') });
    setImageFile(null);
    setOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      stock: String(product.stock ?? ''),
      category_id: String(product.category_id ?? ''),
      is_featured: Boolean(product.is_featured),
      image_url: product.image_url || '',
      product_type: product.product_type || 'PLANT',
    });
    setImageFile(null);
    setOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      let imageUrl = form.image_url;
      if (imageFile) {
        toast.loading(t('adm_uploading'), { id: 'upload' });
        imageUrl = await uploadImage(imageFile);
        toast.dismiss('upload');
      }

      const body = new FormData();
      body.append('name', form.name.trim());
      body.append('description', form.description);
      body.append('price', Number(form.price));
      body.append('stock', Number(form.stock));
      body.append('category_id', Number(form.category_id));
      body.append('is_featured', form.is_featured ? 'true' : 'false');
      body.append('product_type', form.product_type);
      if (imageUrl) body.append('image_url', imageUrl);

      if (editing) {
        await adminApi.updateProduct(editing.id, body);
      } else {
        await adminApi.createProduct(body);
      }
      await reload();
      toast.success(t('adm_product_saved'));
      setOpen(false);
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('adm_save_failed'));
    } finally {
      toast.dismiss('upload');
      setBusy(false);
    }
  };

  const toggleListed = async (product) => {
    const next = product.is_active === false;
    setBusyId(product.id);
    try {
      await adminApi.setProductActive(product.id, next);
      setProducts((current) =>
        current.map((row) => (row.id === product.id ? { ...row, is_active: next } : row)),
      );
      toast.success(t('adm_product_saved'));
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('adm_save_failed'));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (product) => {
    if (!window.confirm(t('adm_remove_confirm'))) return;
    try {
      await adminApi.deleteProduct(product.id);
      await reload();
      toast.success(t('adm_product_removed'));
    } catch {
      toast.error(t('adm_save_failed'));
    }
  };

  const stockChip = (stock) => {
    if (!stock || stock <= 0) {
      return <span className="rounded-full bg-clay-soft px-2.5 py-1 text-xs font-semibold text-clay">{t('adm_stock_out')}</span>;
    }
    if (stock <= 5) {
      return (
        <span className="rounded-full bg-wheat px-2.5 py-1 text-xs font-semibold text-on-wheat">
          {t('adm_stock_low', { count: stock })}
        </span>
      );
    }
    return <span className="text-sm text-ink-soft">{t('adm_stock_ok', { count: stock })}</span>;
  };

  if (loading) {
    return (
      <div>
        <div className="skeleton h-8 w-48 rounded-lg" aria-hidden="true" />
        <div className="skeleton mt-6 h-72 rounded-2xl" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{t('admin_products')}</h1>
          <p className="mt-1 text-sm text-ink-soft">{t('adm_products_sub')}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-medium bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90"
        >
          <Plus size={16} aria-hidden="true" />
          {t('adm_new_product')}
        </button>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search size={16} className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-soft start-3" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('adm_search_products')}
            aria-label={t('adm_search_products')}
            className={`${field} ps-9`}
          />
        </div>
        <span className="text-xs font-semibold text-ink-soft">{tCount('adm_products_count', meta.total)}</span>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
        {shown.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-soft">{t('adm_no_products')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-semibold text-ink-soft">
                  <th className="px-4 py-3 text-start">{t('adm_col_product')}</th>
                  <th className="px-4 py-3 text-start">{t('adm_col_category')}</th>
                  <th className="px-4 py-3 text-end">{t('adm_col_price')}</th>
                  <th className="px-4 py-3 text-end">{t('adm_col_stock')}</th>
                  <th className="px-4 py-3 text-start">{t('adm_col_status')}</th>
                  <th className="px-4 py-3 text-end">{t('adm_col_actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((product) => (
                  <tr key={product.id} className="align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt=""
                            className="h-10 w-10 shrink-0 rounded-lg border border-line object-cover"
                          />
                        ) : (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-2 text-ink-soft">
                            <ImagePlus size={16} aria-hidden="true" />
                          </span>
                        )}
                        <span className="min-w-0 font-semibold" dir="auto">
                          <bdi>{product.name}</bdi>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-soft" dir="auto">
                      <bdi>{categoryName(product.category_id)}</bdi>
                    </td>
                    <td className="px-4 py-3 text-end font-semibold tabular-nums">{formatPrice(product.price, lang)}</td>
                    <td className="px-4 py-3 text-end">
                      <span className="inline-flex justify-end tabular-nums">{stockChip(product.stock)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          product.is_active === false ? 'bg-surface-2 text-ink-soft' : 'bg-primary-soft text-primary'
                        }`}
                      >
                        {product.is_active === false ? t('adm_inactive') : t('adm_active')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          aria-label={t('adm_edit')}
                          className="rounded-lg p-2 text-ink-soft transition-colors hover:bg-surface-2 hover:text-primary"
                        >
                          <Pencil size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => toggleListed(product)}
                          aria-label={product.is_active === false ? t('adm_active') : t('adm_inactive')}
                          title={product.is_active === false ? t('adm_active') : t('adm_inactive')}
                          className="rounded-lg p-2 text-ink-soft transition-colors hover:bg-surface-2 hover:text-primary disabled:opacity-40"
                        >
                          {product.is_active === false ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(product)}
                          aria-label={t('adm_remove_product')}
                          className="rounded-lg p-2 text-ink-soft transition-colors hover:bg-clay-soft hover:text-clay"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
              <span className="text-xs font-semibold text-ink-soft">
                {lang === 'ar' ? `صفحة ${page} من ${meta.pages}` : `Page ${page} of ${meta.pages}`}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="min-h-11 rounded-medium border border-line px-3 py-1.5 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary disabled:opacity-40"
                >
                  {lang === 'ar' ? 'السابق' : 'Previous'}
                </button>
                <button
                  type="button"
                  disabled={page >= meta.pages}
                  onClick={() => setPage((current) => current + 1)}
                  className="min-h-11 rounded-medium border border-line px-3 py-1.5 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary disabled:opacity-40"
                >
                  {lang === 'ar' ? 'التالي' : 'Next'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
          <button
            type="button"
            aria-label={t('adm_cancel')}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <form
            onSubmit={submit}
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 sm:rounded-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl font-bold">{editing ? t('adm_edit_product') : t('adm_new_product')}</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('adm_cancel')}
                className="rounded-lg p-1.5 text-ink-soft hover:bg-surface-2"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className={label} htmlFor="p-name">
                  {t('adm_form_name')}
                </label>
                <input
                  id="p-name"
                  required
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className={field}
                  dir="auto"
                />
              </div>

              <div>
                <label className={label} htmlFor="p-desc">
                  {t('adm_form_desc')}
                </label>
                <textarea
                  id="p-desc"
                  rows={3}
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  className={`${field} resize-y`}
                  dir="auto"
                />
              </div>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-3">
                <div>
                  <label className={label} htmlFor="p-price">
                    {t('adm_form_price')}
                  </label>
                  <input
                    id="p-price"
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(event) => setForm({ ...form, price: event.target.value })}
                    className={field}
                  />
                </div>
                <div>
                  <label className={label} htmlFor="p-stock">
                    {t('adm_form_stock')}
                  </label>
                  <input
                    id="p-stock"
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(event) => setForm({ ...form, stock: event.target.value })}
                    className={field}
                  />
                </div>
              </div>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-3">
                <div>
                  <label className={label} htmlFor="p-cat">
                    {t('adm_form_category')}
                  </label>
                  <select
                    id="p-cat"
                    required
                    value={form.category_id}
                    onChange={(event) => setForm({ ...form, category_id: event.target.value })}
                    className={field}
                  >
                    <option value="" disabled>
                      {t('adm_form_category')}
                    </option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {lang === 'ar' ? category.name_ar || category.name : category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="p-type">
                    {t('adm_form_type')}
                  </label>
                  <select
                    id="p-type"
                    value={form.product_type}
                    onChange={(event) => setForm({ ...form, product_type: event.target.value })}
                    className={field}
                  >
                    <option value="PLANT">{t('adm_type_plant')}</option>
                    <option value="SEED">{t('adm_type_seed')}</option>
                    <option value="TOOL">{t('adm_type_tool')}</option>
                  </select>
                </div>
              </div>

              <div>
                <span className={label}>{t('adm_form_image')}</span>
                <div className="flex items-center gap-3">
                  {form.image_url || imageFile ? (
                    <img
                      src={imageFile ? URL.createObjectURL(imageFile) : form.image_url}
                      alt=""
                      className="h-12 w-12 rounded-lg border border-line object-cover"
                    />
                  ) : null}
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-medium border border-line px-3 py-2 text-sm font-semibold hover:border-primary hover:text-primary"
                  >
                    <ImagePlus size={16} aria-hidden="true" />
                    {t('adm_pick_image')}
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => setImageFile(event.target.files?.[0] || null)}
                  />
                </div>
                <input
                  value={form.image_url}
                  onChange={(event) => setForm({ ...form, image_url: event.target.value })}
                  placeholder={t('adm_image_link_ph')}
                  dir="ltr"
                  className={`${field} mt-2`}
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(event) => setForm({ ...form, is_featured: event.target.checked })}
                  className="h-4 w-4 rounded border-line accent-primary"
                />
                {t('adm_form_featured')}
              </label>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-11 flex-1 rounded-medium border border-line px-4 py-2.5 text-sm font-semibold text-ink-soft hover:bg-surface-2"
              >
                {t('adm_cancel')}
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-medium bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary disabled:opacity-60"
              >
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
                {busy ? t('adm_saving') : t('adm_save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
