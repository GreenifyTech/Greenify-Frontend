import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';

import { dashboardApi } from '../../api/dashboardApi';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';

const WINDOWS = ['7d', '30d', '90d'];

const REASON_KEY = {
  needs_comparison_orders: 'dash_needs_comparison',
  needs_rate_orders: 'dash_needs_rate',
  needs_funnel_sessions: 'dash_needs_funnel',
  no_sessions: 'dash_no_sessions',
};

const STAGE_KEY = {
  sessions: 'dash_stage_sessions',
  product_views: 'dash_stage_product_views',
  add_to_cart: 'dash_stage_add_to_cart',
  checkout_started: 'dash_stage_checkout_started',
  orders: 'dash_stage_orders',
};

const AdminDashboard = () => {
  const { t, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const windowKey = WINDOWS.includes(params.get('window')) ? params.get('window') : '30d';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    dashboardApi
      .get(windowKey)
      .then((payload) => alive && setData(payload))
      .catch(() => toast.error(t('dash_load_failed')))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [windowKey, t]);

  const name = (row) => (lang === 'ar' ? row.name_ar || row.name : row.name);
  const count = (value) => Number(value || 0).toLocaleString('en-US');

  const trendPoints = useMemo(() => {
    if (!data) return '';
    const values = data.trend.map((row) => row.revenue);
    const peak = Math.max(...values, 1);
    return data.trend
      .map((row, index) => {
        const x = (index / Math.max(data.trend.length - 1, 1)) * 100;
        const y = 100 - (row.revenue / peak) * 92;
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
  }, [data]);

  const exportCsv = () => {
    if (!data) return;
    const lines = [
      ['window', data.window.key],
      ['revenue', data.figures.revenue.value],
      ['orders', data.figures.orders.value],
      ['average_order', data.figures.average_order.value],
      ['sessions', data.figures.sessions.value],
      [],
      ['date', 'revenue', 'orders'],
      ...data.trend.map((row) => [row.date, row.revenue, row.orders]),
    ];
    const csv = lines.map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `greenify-${data.window.key}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !data) {
    return (
      <div>
        <div className="skeleton h-8 w-52 rounded-[2px]" aria-hidden="true" />
        <div className="skeleton mt-6 h-40 rounded-[6px]" aria-hidden="true" />
        <div className="skeleton mt-4 h-24 rounded-[6px]" aria-hidden="true" />
        <div className="skeleton mt-4 h-64 rounded-[6px]" aria-hidden="true" />
      </div>
    );
  }

  const fig = data.figures;
  const changeText = (figure) => {
    if (figure.change_pct === null) return t(REASON_KEY[figure.reason] || 'dash_needs_comparison');
    const dir = figure.change_pct >= 0 ? t('dash_up') : t('dash_down');
    return `${dir} ${Math.abs(figure.change_pct)}%`;
  };

  const revenueChange = fig.revenue.change_pct;
  const claim =
    revenueChange === null
      ? t('dash_claim_thin')
      : t('dash_claim_moved', {
          dir: revenueChange >= 0 ? t('dash_up') : t('dash_down'),
          pct: Math.abs(revenueChange),
          days: data.window.days,
        });

  const funnelTop = data.funnel[0]?.count || 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="display-s">{t('dash_title')}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-[4px] border border-line" role="group" aria-label={t('dash_window')}>
            {WINDOWS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setParams({ window: key })}
                aria-pressed={windowKey === key}
                className={`px-3 py-2 text-[13px] font-semibold ${
                  windowKey === key ? 'bg-primary text-on-brand' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {t(`dash_window_${key}`)}
              </button>
            ))}
          </div>
          <button type="button" onClick={exportCsv} className="btn2 !min-h-[36px] !px-3 !text-[13px]">
            {t('dash_export')}
          </button>
        </div>
      </header>

      {data.sample && (
        <p className="border-s-2 border-accent bg-surface px-4 py-3 text-[14px] font-semibold text-ink">
          {t('dash_sample_on')}
        </p>
      )}

      {/* Today's facts, not period metrics. */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-line py-3 text-[14px]">
        <span className="text-ink-soft">{t('dash_today')}</span>
        <span className="text-ink">
          <bdi className="font-semibold">{count(data.today.pending_orders)}</bdi> {t('dash_pending_orders')}
        </span>
        <span className="text-ink">
          <bdi className="font-semibold">{count(data.today.out_of_stock)}</bdi> {t('dash_out_of_stock')}
        </span>
        <span className="text-ink">
          <bdi className="font-semibold">{count(data.today.stale_tickets)}</bdi> {t('dash_stale_tickets')}
        </span>
      </div>

      {/* The answer: one claim, the three figures it is made of. */}
      <section className="rounded-[6px] border border-line bg-surface p-5">
        <p className="max-w-[46rem] text-[22px] font-semibold leading-[1.35] text-ink">{claim}</p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          {[
            ['dash_revenue', formatPrice(fig.revenue.value, lang)],
            ['dash_orders', count(fig.orders.value)],
            ['dash_average_order', formatPrice(fig.average_order.value, lang)],
          ].map(([labelKey, shown], index) => {
            const figure = [fig.revenue, fig.orders, fig.average_order][index];
            return (
              <div key={labelKey}>
                <dt className="text-[13px] text-ink-soft">{t(labelKey)}</dt>
                <dd className="mt-1 text-[26px] font-semibold leading-none text-ink">
                  <bdi>{shown}</bdi>
                </dd>
                <p className="mt-1 text-[12px] text-muted">
                  {changeText(figure)}
                  {figure.change_pct !== null ? ` · ${t('dash_previous')}` : ''}
                </p>
              </div>
            );
          })}
        </dl>
      </section>

      {/* Trend: one series, no gridlines, peak printed. */}
      <section className="rounded-[6px] border border-line bg-surface p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold text-ink">{t('dash_trend')}</h2>
          {data.sparkline_ready && (
            <span className="text-[12px] text-muted">{formatPrice(Math.max(...data.trend.map((r) => r.revenue)), lang)}</span>
          )}
        </div>
        {data.trend.some((row) => row.revenue > 0) ? (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="mt-4 h-32 w-full" role="img" aria-label={t('dash_trend')}>
            <polygon points={`0,100 ${trendPoints} 100,100`} fill="var(--brand)" opacity="0.08" />
            <polyline points={trendPoints} fill="none" stroke="var(--brand)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </svg>
        ) : (
          <p className="mt-4 text-[13px] text-muted">{t('dash_trend_empty')}</p>
        )}
      </section>

      {/* The rail: the shop's mechanism, traffic to money. */}
      <section className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ['dash_sessions', count(fig.sessions.value)],
          ['dash_conversion', fig.conversion.value === null ? '—' : `${fig.conversion.value}%`],
          ['dash_orders', count(fig.orders.value)],
          ['dash_average_order', formatPrice(fig.average_order.value, lang)],
          ['dash_repeat', fig.repeat_rate.value === null ? '—' : `${fig.repeat_rate.value}%`],
          ['dash_revenue', formatPrice(fig.revenue.value, lang)],
        ].map(([labelKey, shown], index) => {
          const reasonSource = [null, fig.conversion, null, null, fig.repeat_rate, null][index];
          return (
            <div key={labelKey}>
              <p className="text-[12px] text-ink-soft">{t(labelKey)}</p>
              <p className="mt-1 text-[18px] font-semibold text-ink">
                <bdi>{shown}</bdi>
              </p>
              {reasonSource?.reason && (
                <p className="mt-0.5 text-[11px] text-muted">{t(REASON_KEY[reasonSource.reason] || 'dash_needs_rate')}</p>
              )}
            </div>
          );
        })}
      </section>

      {/* Funnel: bars scaled to the top stage, step rate beside each. */}
      <section className="rounded-[6px] border border-line bg-surface p-5">
        <h2 className="text-[15px] font-semibold text-ink">{t('dash_funnel')}</h2>
        <ul className="mt-4 space-y-3">
          {data.funnel.map((stage) => {
            const width = funnelTop ? Math.max((stage.count / funnelTop) * 100, stage.count ? 2 : 0) : 0;
            return (
              <li key={stage.stage}>
                <div className="flex items-baseline justify-between text-[13px]">
                  <span className="text-ink">{t(STAGE_KEY[stage.stage])}</span>
                  <span className="text-ink-soft">
                    <bdi className="font-semibold text-ink">{count(stage.count)}</bdi>
                    {stage.step_rate !== null && <span> · {stage.step_rate}%</span>}
                    {stage.reason && <span className="text-muted"> · {t(REASON_KEY[stage.reason] || 'dash_needs_funnel')}</span>}
                  </span>
                </div>
                <div className="mt-1 h-2 w-full rounded-[2px] bg-surface-2">
                  <div className="h-2 rounded-[2px] bg-brand" style={{ width: `${width}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Mix and movers in one surface. */}
      <section className="rounded-[6px] border border-line bg-surface p-5">
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">{t('dash_mix')}</h2>
            {data.mix.length === 0 ? (
              <p className="mt-3 text-[13px] text-muted">{t('dash_mix_empty')}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {data.mix.map((row) => (
                  <li key={row.name}>
                    <div className="flex items-baseline justify-between text-[13px]">
                      <span className="text-ink">{name(row)}</span>
                      <span className="text-ink-soft">
                        <bdi>{formatPrice(row.revenue, lang)}</bdi> · {row.share}%
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full rounded-[2px] bg-surface-2">
                      <div className="h-2 rounded-[2px] bg-brand" style={{ width: `${row.share}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-ink">{t('dash_movers')}</h2>
            {!data.movers.ranked && <p className="mt-1 text-[12px] text-muted">{t('dash_ranked_from')}</p>}
            <ul className="mt-3 space-y-1 text-[13px]">
              {data.movers.top.map((row) => (
                <li key={row.name} className="flex justify-between">
                  <span className="text-ink">{name(row)}</span>
                  <bdi className="text-ink-soft">{count(row.units)}</bdi>
                </li>
              ))}
            </ul>
            <h3 className="mt-4 text-[13px] font-semibold text-ink-soft">{t('dash_slow')}</h3>
            <ul className="mt-2 space-y-1 text-[13px]">
              {data.movers.slow.map((row) => (
                <li key={row.name} className="flex justify-between">
                  <span className="text-ink">{name(row)}</span>
                  <bdi className="text-ink-soft">0</bdi>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
