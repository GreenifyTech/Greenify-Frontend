import { useContext, useEffect, useMemo, useState } from 'react';
import { Loader2, MapPin, Phone, Search, Shield, ShieldOff, UserCheck, UserX } from 'lucide-react';
import toast from 'react-hot-toast';

import { adminApi } from '../../api/adminApi';
import { AuthContext } from '../../context/AuthContext';
import { useLang } from '../../context/LangContext';

const AdminUsers = () => {
  const { t, tCount } = useLang();
  const { user: me } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let alive = true;
    adminApi
      .getUsers()
      .then((data) => {
        if (alive) setUsers(Array.isArray(data) ? data : data?.items || []);
      })
      .catch(() => toast.error(t('adm_load_failed')))
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [t]);

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return users;
    return users.filter((user) =>
      `${user.full_name || ''} ${user.email || ''} ${user.phone || ''}`.toLowerCase().includes(needle),
    );
  }, [users, query]);

  const toggleActive = async (user) => {
    setBusyId(user.id);
    try {
      await adminApi.setUserActive(user.id, !user.is_active);
      setUsers((current) => current.map((row) => (row.id === user.id ? { ...row, is_active: !row.is_active } : row)));
      toast.success(t('adm_user_updated'));
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('adm_user_failed'));
    } finally {
      setBusyId(null);
    }
  };

  const changeRole = async (user, makeAdmin) => {
    setBusyId(user.id);
    setConfirm(null);
    try {
      await adminApi.updateUserRole(user.id, makeAdmin ? 'ADMIN' : 'MEMBER');
      setUsers((current) =>
        current.map((row) => (row.id === user.id ? { ...row, is_admin: makeAdmin, role: makeAdmin ? 'admin' : 'customer' } : row)),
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
        <div className="skeleton mt-6 h-72 rounded-2xl" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div>
      <header>
        <h1 className="text-3xl font-bold">{t('admin_users')}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t('adm_users_sub')}</p>
      </header>

      <p className="mt-5 text-xs font-semibold text-ink-soft">{tCount('adm_users_count', shown.length)}</p>

      <div className="relative mt-3 w-full max-w-xs">
        <Search size={16} className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-soft start-3" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('adm_search_users')}
          aria-label={t('adm_search_users')}
          className="w-full rounded-medium border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink outline-none ps-9 focus:border-primary"
        />
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
        {shown.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-soft">{t('adm_no_users')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-semibold text-ink-soft">
                  <th className="px-4 py-3 text-start">{t('adm_col_user')}</th>
                  <th className="px-4 py-3 text-start">{t('adm_col_contact')}</th>
                  <th className="px-4 py-3 text-start">{t('adm_col_role')}</th>
                  <th className="px-4 py-3 text-start">{t('adm_col_access')}</th>
                  <th className="px-4 py-3 text-end">{t('adm_col_actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((user) => {
                  // The server refuses to change your own access, and a shop's
                  // account is handled on the sellers screen.
                  const locked = user.id === me?.id;
                  const shop = user.role === 'seller';
                  return (
                    <tr key={user.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft font-display text-sm font-bold text-primary">
                            {(user.full_name || 'U').slice(0, 1).toUpperCase()}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-semibold" dir="auto">
                              <bdi>{user.full_name || '—'}</bdi>
                            </span>
                            <span className="block text-xs text-ink-soft" dir="auto">
                              <bdi>{user.email}</bdi>
                            </span>
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1 text-xs text-ink-soft">
                          <div className="flex items-center gap-1.5">
                            <Phone size={12} aria-hidden="true" />
                            <bdi dir="auto">{user.phone || '—'}</bdi>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin size={12} aria-hidden="true" />
                            <bdi dir="auto">{user.address || '—'}</bdi>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            user.is_admin ? 'bg-wheat text-on-wheat' : 'bg-surface-2 text-ink-soft'
                          }`}
                        >
                          <Shield size={12} aria-hidden="true" />
                          {user.is_admin ? t('adm_role_admin') : t('adm_role_member')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold ${user.is_active ? 'text-sprout' : 'text-clay'}`}>
                          {user.is_active ? t('adm_active_state') : t('adm_inactive_state')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {busyId === user.id ? <Loader2 size={14} className="animate-spin text-ink-soft" aria-hidden="true" /> : null}
                          {shop ? (
                            <span className="text-xs text-ink-soft">{t('adm_managed_sellers')}</span>
                          ) : (
                          <>
                          <button
                            type="button"
                            disabled={locked}
                            title={locked ? t('adm_root_locked') : undefined}
                            onClick={() => setConfirm({ user, makeAdmin: !user.is_admin })}
                            className="min-h-11 inline-flex items-center gap-1.5 rounded-medium border border-line px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-primary hover:text-primary disabled:opacity-40"
                          >
                            {user.is_admin ? <ShieldOff size={13} aria-hidden="true" /> : <Shield size={13} aria-hidden="true" />}
                            {user.is_admin ? t('adm_demote') : t('adm_promote')}
                          </button>
                          <button
                            type="button"
                            disabled={locked}
                            title={locked ? t('adm_root_locked') : undefined}
                            onClick={() => toggleActive(user)}
                            className="min-h-11 inline-flex items-center gap-1.5 rounded-medium border border-line px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-clay hover:text-clay disabled:opacity-40"
                          >
                            {user.is_active ? <UserX size={13} aria-hidden="true" /> : <UserCheck size={13} aria-hidden="true" />}
                            {user.is_active ? t('adm_deactivate') : t('adm_activate')}
                          </button>
                          </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={t('adm_cancel')}
            onClick={() => setConfirm(null)}
            className="absolute inset-0 bg-black/40"
          />
          <div className="relative w-full max-w-sm rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-lg font-bold">{confirm.makeAdmin ? t('adm_promote') : t('adm_demote')}</h2>
            <p className="mt-1 text-sm text-ink-soft" dir="auto">
              <bdi>{confirm.user.full_name || confirm.user.email}</bdi>
            </p>
            <p className="mt-2 text-sm text-ink-soft">
              {confirm.makeAdmin ? t('adm_promote_confirm') : t('adm_demote_confirm')}
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirm(null)}
                className="min-h-11 flex-1 rounded-medium border border-line px-4 py-2.5 text-sm font-semibold text-ink-soft hover:bg-surface-2"
              >
                {t('adm_cancel')}
              </button>
              <button
                type="button"
                onClick={() => changeRole(confirm.user, confirm.makeAdmin)}
                className="flex-1 rounded-medium bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:opacity-90"
              >
                {t('adm_save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
