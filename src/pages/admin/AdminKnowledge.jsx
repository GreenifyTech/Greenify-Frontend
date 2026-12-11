import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, RotateCcw, Save } from 'lucide-react';
import toast from 'react-hot-toast';

import { adminApi } from '../../api/adminApi';
import { useLang } from '../../context/LangContext';

const LANGS = ['en', 'ar'];

const AdminKnowledge = () => {
  const { t, tCount, lang } = useLang();
  const [kind, setKind] = useState('');
  const [entries, setEntries] = useState([]);
  const [query, setQuery] = useState('');
  const [selectedKey, setSelectedKey] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getKnowledge({ q: query || undefined, kind: kind || undefined })
      .then((body) => setEntries(body.entries || []))
      .catch(() => toast.error(t('kb_failed')))
      .finally(() => setLoading(false));
  }, [query, kind, t]);

  useEffect(load, [load]);

  const selected = useMemo(
    () => entries.find((entry) => entry.key === selectedKey) || null,
    [entries, selectedKey],
  );

  // fields arrive as title_en / title_ar; the screen pairs them per field.
  const fieldBases = useMemo(() => {
    if (!selected) return [];
    const bases = [];
    Object.keys(selected.fields).forEach((name) => {
      const base = name.replace(/_(en|ar)$/, '');
      if (!bases.includes(base)) bases.push(base);
    });
    return bases;
  }, [selected]);

  const open = (entry) => {
    setSelectedKey(entry.key);
    const next = {};
    Object.entries(entry.fields).forEach(([name, field]) => {
      next[name] = field.value ?? '';
    });
    // The internal reference travels with the entry: document, page, and the
    // sentence as the source wrote it. It is saved with the entry and never
    // reaches a customer's answer.
    Object.entries(entry.reference || {}).forEach(([name, value]) => {
      next[name] = value ?? '';
    });
    setForm(next);
  };

  const save = async (event) => {
    event.preventDefault();
    if (!selected) return;
    setBusy(true);
    try {
      const updated = await adminApi.saveKnowledge(selected.key, form);
      setEntries((rows) => rows.map((row) => (row.key === updated.key ? updated : row)));
      toast.success(t('kb_saved'));
    } catch {
      toast.error(t('kb_failed'));
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      const updated = await adminApi.resetKnowledge(selected.key);
      setEntries((rows) => rows.map((row) => (row.key === updated.key ? updated : row)));
      const next = {};
      Object.entries(updated.fields).forEach(([name, field]) => { next[name] = field.value ?? ''; });
      setForm(next);
      toast.success(t('kb_reset_done'));
    } catch {
      toast.error(t('kb_failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{t('admin_knowledge')}</p>
      <h1 className="mt-1 font-display text-3xl font-bold text-ink">{t('admin_knowledge')}</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-soft">{t('kb_sub')}</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[360px_1fr]">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex flex-wrap gap-1.5">
            {[['', 'kb_tab_all'], ['rule', 'kb_tab_rules'], ['plant', 'kb_tab_plants']].map(([value, key]) => (
              <button
                key={key}
                type="button"
                onClick={() => { setKind(value); setSelectedKey(null); }}
                className={`inline-flex min-h-11 items-center rounded-medium border px-3 py-1 text-xs font-semibold transition ${
                  kind === value ? 'border-primary bg-primary text-white' : 'border-line bg-surface-2 text-ink-soft hover:border-primary'
                }`}
              >
                {t(key)}
              </button>
            ))}
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('kb_search')}
            className="mt-3 min-h-11 w-full rounded-medium border border-line bg-surface-2 px-3 py-2 text-base sm:text-sm text-ink placeholder:text-ink-soft focus:border-primary focus:outline-none"
          />
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
            {tCount('kb_entries', entries.length)}
          </p>

          <div className="mt-2 max-h-[28rem] space-y-2 overflow-y-auto pe-1">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 size={20} className="animate-spin text-primary" />
              </div>
            ) : entries.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-soft">{t('kb_none')}</p>
            ) : (
              entries.map((entry) => (
                <button
                  key={entry.key}
                  type="button"
                  onClick={() => open(entry)}
                  className={`w-full rounded-medium border p-3 text-start transition ${
                    selectedKey === entry.key ? 'border-primary bg-primary/5' : 'border-line bg-surface-2 hover:border-primary/40'
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink" dir="auto">
                      {lang === 'ar' ? entry.label_ar || entry.label : entry.label}
                    </span>
                    <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
                      {t(`kb_kind_${entry.kind}`)}
                    </span>
                  </span>
                  <span className="mt-0.5 flex items-center gap-2 text-xs text-ink-soft">
                    <span dir="auto">{lang === 'ar' ? entry.label : entry.keywords}</span>
                    {entry.edited && <span className="text-primary">· {t('kb_edited')}</span>}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          {!selected ? (
            <p className="py-16 text-center text-sm text-ink-soft">{t('kb_pick')}</p>
          ) : (
            <form onSubmit={save}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-ink" dir="auto">
                    {lang === 'ar' ? selected.label_ar || selected.label : selected.label}
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-soft" dir="auto">
                    {lang === 'ar' ? selected.label : selected.keywords}
                  </p>
                </div>
                <span className="rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold text-ink-soft">
                  {t(`kb_kind_${selected.kind}`)}
                </span>
              </div>

              <div className="mt-4 space-y-4">
                {fieldBases.map((base) => (
                  <div key={base}>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                      {t(`kb_field_${base}`)}
                    </p>
                    <div className="mt-1 grid gap-2 sm:grid-cols-2">
                      {LANGS.map((code) => {
                        const name = `${base}_${code}`;
                        return (
                          <div key={name}>
                            <label className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft" htmlFor={`kb-${name}`}>
                              {code === 'en' ? t('kb_english') : t('kb_arabic')}
                            </label>
                            <textarea
                              id={`kb-${name}`}
                              rows={4}
                              dir={code === 'ar' ? 'rtl' : 'ltr'}
                              value={form[name] ?? ''}
                              onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                              className="mt-0.5 min-h-11 w-full rounded-medium border border-line bg-surface-2 px-3 py-2 text-base sm:text-sm text-ink focus:border-primary focus:outline-none"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-line bg-surface-2 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                    {t('kb_ref_title')}
                  </p>
                  <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-soft">
                    {t('kb_ref_kept')}
                  </span>
                </div>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-soft">{t('kb_ref_hint')}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft" htmlFor="kb-ref-document">
                      {t('kb_ref_document')}
                    </label>
                    <input
                      id="kb-ref-document"
                      value={form.ref_document ?? ''}
                      onChange={(event) => setForm({ ...form, ref_document: event.target.value })}
                      dir="auto"
                      className="mt-0.5 w-full rounded-medium border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft" htmlFor="kb-ref-page">
                      {t('kb_ref_page')}
                    </label>
                    <input
                      id="kb-ref-page"
                      value={form.ref_page ?? ''}
                      onChange={(event) => setForm({ ...form, ref_page: event.target.value })}
                      dir="auto"
                      className="mt-0.5 w-full rounded-medium border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
                <label className="mt-2 block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft" htmlFor="kb-ref-text">
                  {t('kb_ref_text')}
                </label>
                <textarea
                  id="kb-ref-text"
                  rows={3}
                  dir="auto"
                  value={form.ref_text ?? ''}
                  onChange={(event) => setForm({ ...form, ref_text: event.target.value })}
                  className="mt-0.5 w-full rounded-medium border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink focus:border-primary focus:outline-none"
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
                {selected.edited && (
                  <button
                    type="button"
                    onClick={reset}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-medium border border-line px-4 py-2 text-sm font-semibold text-ink-soft transition hover:border-primary disabled:opacity-50"
                  >
                    <RotateCcw size={15} />
                    {t('kb_reset')}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-medium bg-primary px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-50"
                >
                  {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  {t('kb_save')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminKnowledge;
