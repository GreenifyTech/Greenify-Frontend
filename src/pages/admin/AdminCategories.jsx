import { useEffect, useMemo, useState } from 'react';
import { Loader2, Pencil, Plus, Search, Tag, X } from 'lucide-react';
import toast from 'react-hot-toast';

import { productApi } from '../../api/productApi';
import { useLang } from '../../context/LangContext';

const field =
  'w-full rounded-medium border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink outline-none transition-colors focus:border-primary';
const label = 'mb-1 block text-xs font-semibold text-ink-soft';

const AdminCategories = () => {
  const { t, tCount, lang } = useLang();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    productApi
      .getCategories()
      .then((data) => {
        if (alive) setCategories(data || []);
      })
      .catch(() => toast.error(t('adm_load_failed')))
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [t]);

  const reload = async () => {
    const data = await productApi.getCategories();
    setCategories(data || []);
  };

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return categories;
    return categories.filter((category) => `${category.name} ${category.name_ar || ''}`.toLowerCase().includes(needle));
  }, [categories, query]);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    setBusy(true);
    try {
      if (editing) {
        await productApi.updateCategory(editing.id, form);
      } else {
        await productApi.createCategory(form);
      }
      await reload();
      toast.success(t('adm_category_saved'));
      setEditing(null);
      setForm({ name: '', description: '' });
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('adm_save_failed'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div>
        <div className="skeleton h-8 w-44 rounded-lg" aria-hidden="true" />
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-32 rounded-2xl" aria-hidden="true" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <header>
        <h1 className="text-3xl font-bold">{t('admin_categories')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t('adm_categories_sub')}</p>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
        <form onSubmit={submit} className="rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-6">
          <h2 className="flex items-center gap-2 text-base font-bold">
            {editing ? <Pencil size={16} className="text-primary" aria-hidden="true" /> : <Plus size={16} className="text-primary" aria-hidden="true" />}
            {editing ? t('adm_edit_category') : t('adm_new_category')}
          </h2>

          <div className="mt-4 space-y-3">
            <div>
              <label className={label} htmlFor="c-name">
                {t('adm_form_name')}
              </label>
              <input
                id="c-name"
                required
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className={field}
                dir="auto"
              />
            </div>
            <div>
              <label className={label} htmlFor="c-desc">
                {t('adm_form_desc')}
              </label>
              <textarea
                id="c-desc"
                rows={4}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                className={`${field} resize-y`}
                dir="auto"
              />
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            {editing ? (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm({ name: '', description: '' });
                }}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-medium border border-line px-3 py-2.5 text-sm font-semibold text-ink-soft hover:bg-surface-2"
              >
                <X size={15} aria-hidden="true" />
                {t('adm_cancel')}
              </button>
            ) : null}
            <button
              type="submit"
              disabled={busy}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-medium bg-primary px-3 py-2.5 text-sm font-semibold text-on-primary disabled:opacity-60"
            >
              {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
              {busy ? t('adm_saving') : t('adm_save')}
            </button>
          </div>
        </form>

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full max-w-xs">
              <Search size={16} className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-soft start-3" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('adm_search_categories')}
                aria-label={t('adm_search_categories')}
                className={`${field} ps-9`}
              />
            </div>
            <span className="text-xs font-semibold text-ink-soft">{tCount('adm_categories_count', shown.length)}</span>
          </div>

          {shown.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-sm text-ink-soft">
              {t('adm_no_categories')}
            </p>
          ) : (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {shown.map((category) => (
                <li key={category.id} className="rounded-2xl border border-line bg-surface p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Tag size={15} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 font-display text-base font-bold" dir="auto">
                        <bdi>{lang === 'ar' ? category.name_ar || category.name : category.name}</bdi>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(category);
                        setForm({ name: category.name || '', description: category.description || '' });
                      }}
                      aria-label={t('adm_edit')}
                      className="rounded-lg p-2 text-ink-soft transition-colors hover:bg-surface-2 hover:text-primary"
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-ink-soft" dir="auto">
                    <bdi>
                      {(lang === 'ar' ? category.description_ar || category.description : category.description) ||
                        t('adm_no_description')}
                    </bdi>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminCategories;
