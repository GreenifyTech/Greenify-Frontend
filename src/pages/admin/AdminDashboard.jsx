import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';

import { dashboardApi } from '../../api/dashboardApi';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';
import { btn } from '../../components/ui/button';
import { display } from '../../components/ui/type';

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
  const { t, tCount, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const windowKey = WINDOWS.includes(params.get('window')) ? params.get('window') : '30d';
  // Off unless it is asked for: the figures are the shop's real trade by default.

  const includeSample = params.get('sample') === '1';
  const [data, setData] = useState(null);
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    dashboardApi
      .get(windowKey, includeSample)
      .then((payload) => alive && setData(payload))
      .catch(() => toast.error(t('dash_load_failed')))
      .finally(() => alive && setLoading(false));
    dashboardApi
      .reports(windowKey)
      .then((payload) => alive && setReports(payload))
      .catch(() => alive && setReports(null));
    return () => {
      alive = false;
    };
  }, [windowKey, includeSample, t]);

  const name = (row) => (lang === 'ar' ? row.name_ar || row.name : row.name);
  const count = (value) => Number(value || 0).toLocaleString('en-US');

  // Time runs left to right in both languages: the axis under the plot is a
  // flex row, so in Arabic it reverses, and the points have to reverse with it
  // or the date under the peak belongs to another day.
  const trendPoints = useMemo(() => {
    if (!data) return '';
    const values = data.trend.map((row) => row.revenue);
    const peak = Math.max(...values, 1);

    return data.trend
      .map((row, index) => {
        const f = index / Math.max(data.trend.length - 1, 1);
        const x = (lang === 'ar' ? 1 - f : f) * 100;
        const y = 100 - (row.revenue / peak) * 92;
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
  }, [data, lang]);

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
        <h1 className={display('s')}>{t('dash_title')}</h1>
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
          <button type="button" onClick={exportCsv} className={`${btn('secondary', 'small')} inline-flex`}>
            {t('dash_export')}
          </button>
        </div>
      </header>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-y border-line py-2.5">
        <div className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold text-ink">{t('dash_sample_toggle')}</span>
          <span className="text-[12px] text-ink-soft">
            {data.sample.included ? t('dash_sample_on') : t('dash_sample_off')}
          </span>
        </div>
        {/* The knob used to sit on the pill's edge and spill past it, jammed

            against its own label. It now travels inside a track that is wider
            than the knob on both sides, and the label is the row's own text on
            the other side, with a gap between them. */}
        <button
          type="button"
          role="switch"
          aria-checked={data.sample.included}
          aria-label={t('dash_sample_toggle')}
          title={t('dash_sample_toggle')}
          onClick={() => {
            const next = new URLSearchParams(params);
            if (includeSample) next.delete('sample');
            else next.set('sample', '1');
            setParams(next, { replace: true });
          }}
          className="shrink-0 rounded-full p-1 outline-offset-2 transition hover:bg-surface-2"
        >
          <span
            aria-hidden="true"
            className={`flex h-5 w-9 items-center rounded-full px-0.5 transition ${
              data.sample.included ? 'justify-end bg-accent' : 'justify-start bg-line'
            }`}
          >
            <span className="block h-4 w-4 rounded-full bg-white shadow-sm transition" />
          </span>
        </button>
      </div>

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
        <dl className="mt-5 grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))]">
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

      {/* Three reports, each from rows that exist. An empty one says why. */}
      <section className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))]">
        {[
          {
            key: 'searches',
            title: 'dash_rep_searches',
            empty: 'dash_rep_searches_none',
            block: reports?.searches,
            render: (row) => (
              <>
                <span className="min-w-0 flex-1 truncate text-ink" dir="auto">{row.query}</span>
                <bdi className="shrink-0 font-semibold text-ink-soft">{count(row.count)}</bdi>
              </>
            ),
          },
          {
            key: 'products',
            title: 'dash_rep_products',
            empty: 'dash_rep_products_none',
            block: reports?.products,
            render: (row) => (
              <>
                <span className="min-w-0 flex-1 truncate text-ink" dir="auto">
                  {lang === 'ar' ? row.name_ar || row.name : row.name}
                </span>
                <bdi className="shrink-0 font-semibold text-ink-soft">{count(row.units)}</bdi>
              </>
            ),

          },
          {
            key: 'questions',
            title: 'dash_rep_questions',
            empty: 'dash_rep_questions_none',
            note: 'dash_rep_questions_grouped',
            block: reports?.questions && {
              rows: reports.questions.groups,
              total: reports.questions.total,
            },
            render: (row) => (
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="min-w-0 flex-1 truncate text-ink" dir="auto">
                    {row.no_match
                      ? t('dash_rep_no_match')
                      : (lang === 'ar' && row.condition_ar ? row.condition_ar : row.condition)}
                  </span>
                  <bdi className="shrink-0 font-semibold text-ink-soft">{row.share}%</bdi>
                  <bdi className="shrink-0 text-[12px] text-muted">{count(row.count)}</bdi>
                </span>
                {row.example && (
                  <span className="q-example mt-0.5 block truncate text-[12px] text-muted" dir="auto">
                    {row.example}
                  </span>
                )}
              </span>
            ),
          },
        ].map((card) => (
          <div key={card.key} className="rounded-[6px] border border-line bg-surface p-4">
            <div className="flex items-baseline justify-between gap-2">

              <h2 className="text-[14px] font-semibold text-ink">{t(card.title)}</h2>
              {card.key === 'questions' && card.block?.total ? (
                <bdi className="text-[12px] text-muted">
                  {tCount('dash_rep_questions_total', card.block.total)}
                </bdi>
              ) : null}
            </div>
            {card.note && card.block?.rows?.length ? (
              <p className="mt-1 text-[11px] leading-relaxed text-muted">{t(card.note)}</p>
            ) : null}
            {!card.block || card.block.rows.length === 0 ? (
              <p className="mt-3 text-[13px] leading-relaxed text-muted">{t(card.empty)}</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {card.block.rows.map((row, index) => (
                  <li key={index} className="flex items-center gap-2 py-1.5 text-[13px]">
                    {card.render(row)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>

      {/* Trend: a ladder. The block is the same height in every state. */}
      {(() => {
        const view = data.trend_view;
        const state = view.state;
        const peakValue = Math.max(...data.trend.map((r) => r.revenue), 1);
        const locale = lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
        const dayLabel = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short' });

        const stamp = (iso) => {
          const d = new Date(iso.endsWith('Z') || iso.includes('+') ? iso : `${iso}Z`);
          return `${d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}, ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
        };
        let sub = '';
        if (state === 'list') sub = t('dash_trend_list', { n: view.orders_total });
        if (state === 'bars') sub = t('dash_trend_bars', { days: view.active_days });
        if (state === 'line') sub = t('dash_trend_line', { days: view.active_days, total: view.window_days });
        const span = state === 'bars' ? data.trend.slice(Math.max(data.trend.findIndex((r) => r.date === view.first_active), 0)) : [];
        const barsWithValue = span.filter((r) => r.revenue > 0).length;
        const peakIndex = data.trend.findIndex((r) => r.revenue === peakValue);
        const peakFrac = peakIndex / Math.max(data.trend.length - 1, 1);
        const peakLeft = Math.min(Math.max((lang === 'ar' ? 1 - peakFrac : peakFrac) * 100, 2), 98);
        const lineAxis = [0, 0.25, 0.5, 0.75, 1].map((f) => data.trend[Math.round(f * (data.trend.length - 1))]);
        return (
          <section className="rounded-[6px] border border-line bg-surface p-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-ink">{t('dash_trend')}</h2>
              <span className="text-[12px] text-muted">{t(`dash_rule_${state}`)}</span>
            </div>
            {/* The line is reserved even when it is empty: the block keeps one
                height in all four states, so the page never jumps. */}
            <p className="mt-1 h-[18px] text-[12px] leading-[18px] text-ink-soft">{sub}</p>
            <div className="mt-3 flex h-44 flex-col">
              {state === 'empty' && (
                <p className="m-auto max-w-sm text-center text-[13px] text-muted">
                  {data.sample.included
                    ? t('dash_trend_none_sampled')
                    : data.sample.rows_available > 0
                      ? t('dash_trend_none')
                      : t('dash_trend_none_real')}
                </p>

              )}
              {state === 'list' && (
                <div className="flex h-full flex-col">
                  <ul className="divide-y divide-line text-[13px]">
                    {view.orders.slice(0, 4).map((row) => (
                      <li key={row.id} className="grid grid-cols-3 items-center gap-3 py-1.5">
                        <bdi className="text-ink-soft">{stamp(row.at)}</bdi>
                        <span className="text-center font-semibold text-ink">{t('order_number', { id: row.id })}</span>
                        <bdi className="text-end font-semibold text-ink">{formatPrice(row.amount, lang)}</bdi>
                      </li>
                    ))}
                  </ul>
                  {view.orders_total > 4 && (
                    <Link to="/admin/orders" className="mt-2 w-fit text-[13px] text-accent underline">
                      {t('dash_show_all', { n: view.orders_total })}
                    </Link>
                  )}
                </div>
              )}
              {state === 'bars' && (
                <>
                  <div className="flex min-h-0 flex-1 items-end gap-[3px] border-b border-line" role="img" aria-label={t('dash_trend')}>
                    {span.map((row) => (
                      <div key={row.date} className="flex h-full flex-1 flex-col justify-end" title={`${row.date} · ${formatPrice(row.revenue, lang)} · ${t('dash_orders')} ${row.orders}`}>
                        {row.revenue > 0 && barsWithValue <= 12 && (
                          <bdi className="text-center text-[11px] text-ink-soft">{Math.round(row.revenue).toLocaleString('en-US')}</bdi>
                        )}
                        <div className="w-full rounded-t-[2px] bg-brand" style={{ height: `${row.revenue > 0 ? Math.max((row.revenue / peakValue) * 80, 3) : 0}%` }} />
                      </div>
                    ))}
                  </div>
                  <div className="mt-1 flex h-4 gap-[3px] text-[11px] text-muted">

                    {span.map((row, i) => (
                      <span key={row.date} className="relative flex-1">
                        {(i % 4 === 0 || i === span.length - 1) && <bdi className="absolute start-0 whitespace-nowrap">{dayLabel(row.date)}</bdi>}
                      </span>
                    ))}
                  </div>
                </>
              )}
              {state === 'line' && (
                <>
                  <div className="relative min-h-0 flex-1 border-b border-line">
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full" role="img" aria-label={t('dash_trend')}>
                      <polygon points={`0,100 ${trendPoints} 100,100`} fill="var(--brand)" opacity="0.08" />
                      <polyline points={trendPoints} fill="none" stroke="var(--brand)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                    </svg>
                    <span
                      className="absolute h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand"
                      style={{ left: `${peakLeft}%`, top: '8%' }}
                    />
                    <bdi
                      className="absolute -translate-x-1/2 text-[11px] font-semibold text-ink"
                      style={{ left: `${peakLeft}%`, top: '-6%' }}
                    >
                      {Math.round(peakValue).toLocaleString('en-US')}
                    </bdi>
                  </div>
                  <div className="mt-1 flex h-4 justify-between text-[11px] text-muted">
                    {lineAxis.map((row, i) => <bdi key={i}>{dayLabel(row.date)}</bdi>)}
                  </div>
                </>
              )}
            </div>

          </section>
        );
      })()}

      {/* The rail: the shop's mechanism, traffic to money. */}
      <section className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-x-6 gap-y-4 border-y border-line py-4">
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

      {fig.orders.value > 0 && fig.sessions.value === 0 && (
        <p className="text-[12px] text-muted">
          {data.tracking?.since

            ? t('dash_no_visits', {
                date: new Date(data.tracking.since).toLocaleDateString(
                  lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB',
                  { day: 'numeric', month: 'short' },
                ),
              })
            : t('dash_no_visits_never')}
        </p>
      )}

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
