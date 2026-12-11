import { useEffect, useState } from 'react';
import { Check, Loader2, Search, Store, UserCheck, UserX, X } from 'lucide-react';
import toast from 'react-hot-toast';

import { adminApi } from '../../api/adminApi';
import { useLang } from '../../context/LangContext';

const AdminSellers = () => {
  const { t, tCount } = useLang();
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [applications, setApplications] = useState([]);
  const [rejecting, setRejecting] = useState(null);
  const [reasons, setReasons] = useState({});
  const [appBusyId, setAppBusyId] = useState(null);

  const loadApplications = async () => {
    try {
      const rows = await adminApi.getSellerApplications({ status: 'pending' });
      setApplications(Array.isArray(rows) ? rows : []);
    } catch {
      toast.error(t('adm_load_failed'));
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const approve = async (application) => {
    setAppBusyId(application.id);
    try {
      await adminApi.approveSellerApplication(application.id);
      setApplications((current) => current.filter((row) => row.id !== application.id));
      toast.success(t('adm_approved_ok'));
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('adm_decision_failed'));
    } finally {
      setAppBusyId(null);
    }
  };

  const reject = async (application) => {
    setAppBusyId(application.id);
    try {
      await adminApi.rejectSellerApplication(application.id, (reasons[application.id] || '').trim());
      setApplications((current) => current.filter((row) => row.id !== application.id));
      setRejecting(null);
      toast.success(t('adm_rejected_ok'));
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('adm_decision_failed'));
    } finally {
      setAppBusyId(null);
    }
  };

  useEffect(() => {
    let alive = true;
    adminApi
      .getSellers()
      .then((data) => {
        if (alive) setSellers(Array.isArray(data) ? data : []);
      })
      .catch(() => toast.error(t('adm_load_failed')))
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [t]);

  const toggle = async (seller) => {
    setBusyId(seller.id);
    try {
      await adminApi.setUserActive(seller.id, !seller.is_active);
      setSellers((current) =>
        current.map((row) => (row.id === seller.id ? { ...row, is_active: !row.is_active } : row)),
      );
      toast.success(t('adm_user_updated'));
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('adm_user_failed'));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div>
        <div className="skeleton h-8 w-40 rounded-lg" aria-hidden="true" />
        <div className="skeleton mt-6 h-56 rounded-2xl" aria-hidden="true" />
      </div>
    );
  }

  const needle = query.trim().toLowerCase();
  const shown = needle
    ? sellers.filter((seller) => `${seller.full_name} ${seller.email}`.toLowerCase().includes(needle))
    : sellers;

  return (
    <div>
      <header>
        <h1 className="text-3xl font-bold">{t('admin_sellers')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t('adm_sellers_sub')}</p>
      </header>

      <div className="relative mt-5 w-full max-w-xs">
        <Search size={16} className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-soft start-3" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('adm_search_sellers')}
          aria-label={t('adm_search_sellers')}
          className="w-full rounded-medium border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink outline-none ps-9 focus:border-primary"
        />
      </div>

      {applications.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-lg font-bold">{t('adm_applications_title')}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t('adm_applications_sub')}</p>
          <ul className="mt-3 space-y-3">
            {applications.map((application) => (
              <li key={application.id} className="rounded-2xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold" dir="auto">
                      <bdi>{application.shop_name}</bdi>
                    </p>
                    <p className="text-xs text-ink-soft" dir="auto">
                      <bdi>{application.user_name}</bdi> · <bdi>{application.user_email}</bdi>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => approve(application)}
                      disabled={appBusyId === application.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary disabled:opacity-60"
                    >
                      <Check size={13} aria-hidden="true" />
                      {t('adm_approve')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejecting(rejecting === application.id ? null : application.id)}
                      className="min-h-11 inline-flex items-center gap-1.5 rounded-medium border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-clay hover:text-clay"
                    >
                      <X size={13} aria-hidden="true" />
                      {t('adm_reject')}
                    </button>
                  </div>
                </div>
                <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="font-semibold text-ink-soft">{t('adm_governorate')}</dt>
                    <dd className="text-ink" dir="auto">
                      <bdi>{application.governorate}</bdi>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-ink-soft">{t('adm_phone')}</dt>
                    <dd className="text-ink" dir="ltr">
                      {application.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-ink-soft">{t('adm_sells')}</dt>
                    <dd className="text-ink" dir="auto">
                      <bdi>{application.sells}</bdi>
                    </dd>
                  </div>
                </dl>
                {rejecting === application.id ? (
                  <div className="mt-3">
                    <label className="mb-1 block text-xs font-semibold text-ink-soft" htmlFor={`reason-${application.id}`}>
                      {t('adm_reject_reason')}
                    </label>
                    <textarea
                      id={`reason-${application.id}`}
                      value={reasons[application.id] || ''}
                      onChange={(event) => setReasons({ ...reasons, [application.id]: event.target.value })}
                      rows={2}
                      className="w-full rounded-medium border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => reject(application)}
                      disabled={appBusyId === application.id || (reasons[application.id] || '').trim().length < 3}
                      className="mt-2 inline-flex rounded-lg border border-clay px-3 py-1.5 text-xs font-semibold text-clay disabled:opacity-50"
                    >
                      {t('adm_reject_send')}
                    </button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
        {shown.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-soft">{t('adm_no_sellers')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-semibold text-ink-soft">
                  <th className="px-4 py-3 text-start">{t('adm_col_seller')}</th>
                  <th className="px-4 py-3 text-end">{t('adm_col_products')}</th>
                  <th className="px-4 py-3 text-start">{t('adm_col_access')}</th>
                  <th className="px-4 py-3 text-end">{t('adm_col_actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((seller) => (
                  <tr key={seller.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                          <Store size={15} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-semibold" dir="auto">
                            <bdi>{seller.full_name}</bdi>
                          </span>
                          <span className="block text-xs text-ink-soft" dir="auto">
                            <bdi>{seller.email}</bdi>
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-end tabular-nums text-ink-soft">
                      {tCount('adm_listings_count', seller.product_count)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold ${seller.is_active ? 'text-sprout' : 'text-clay'}`}>
                        {seller.is_active ? t('adm_active_state') : t('adm_inactive_state')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {busyId === seller.id ? <Loader2 size={14} className="animate-spin text-ink-soft" aria-hidden="true" /> : null}
                        <button
                          type="button"
                          onClick={() => toggle(seller)}
                          className="min-h-11 inline-flex items-center gap-1.5 rounded-medium border border-line px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-clay hover:text-clay"
                        >
                          {seller.is_active ? <UserX size={13} aria-hidden="true" /> : <UserCheck size={13} aria-hidden="true" />}
                          {seller.is_active ? t('adm_deactivate') : t('adm_activate')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSellers;
