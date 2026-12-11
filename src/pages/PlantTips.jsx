import { Link } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import { btn } from '../components/ui/button';
import { LAB, NUM, display } from '../components/ui/type';

const TICKS = Array.from({ length: 11 }, (_, index) => index * 20);

/* The scale strip, as utilities. Ends follow reading order, the zone is data,
   and the whole thing mirrors in Arabic. mt-auto bottom-aligns the strip in
   its tagcard (the old `.tagcard > .sc` rule); the strip stays a direct child
   of the article. */
const SC = 'mt-auto block ar:[direction:rtl]';
const SC_SVG = 'block h-4 w-full text-ink ar:-scale-x-100';
const SC_ENDS =
  'mt-1 flex justify-between font-sans text-[15px] font-normal leading-[1.3] text-muted ' +
  'ar:font-arabic ar:text-[16px] ar:leading-[1.7]';
const SC_BEST =
  'mt-1 min-h-[2.8em] font-sans text-[15px] font-semibold leading-[1.4] text-ink ' +
  'ar:min-h-[3.4em] ar:font-arabic ar:text-[16px] ar:leading-[1.7]';

const ScaleStrip = ({ zone, ends, best }) => (
  <div className={SC}>
    <svg viewBox="0 0 200 16" aria-hidden="true" className={SC_SVG}>
      <use href="#tk" />
      <rect className="fill-brand" x={zone[0]} y="3" width={zone[1]} height="10" />
    </svg>
    <div className={SC_ENDS}>
      <span dir="ltr">{ends[0]}</span>
      <span dir="ltr">{ends[1]}</span>
    </div>
    <p className={SC_BEST}>
      {best.pre}

      {best.num ? <span dir="ltr">{best.num}</span> : null}
      {best.post}
    </p>
  </div>
);

const COPY = {
  en: {
    kicker: 'Notes from the nursery',
    strips: [
      { zone: [55, 60], ends: ['Shade', 'Full sun'], best: { pre: 'Best: ', num: '', post: 'bright, indirect light' } },
      { zone: [15, 20], ends: ['Dry', 'Soaked'], best: { pre: 'Best: ', num: '2-3', post: ' cm of soil dry' } },
      { zone: [80, 40], ends: ['0 %', '100 %'], best: { pre: 'Best: ', num: '40-60', post: ' % humidity' } },
      { zone: [64, 48], ends: ['10 °', '35 °'], best: { pre: 'Best: ', num: '18-24', post: ' °C' } },
    ],
  },
  ar: {
    kicker: 'ملاحظات من المشتل',
    strips: [
      { zone: [55, 60], ends: ['ظل', 'شمس كاملة'], best: { pre: 'الأفضل: ', num: '', post: 'ضوء ساطع غير مباشر' } },
      { zone: [15, 20], ends: ['جاف', 'مشبع'], best: { pre: 'الأفضل: ', num: '2-3', post: ' سم من التربة جافة' } },
      { zone: [80, 40], ends: ['0 %', '100 %'], best: { pre: 'الأفضل: رطوبة ', num: '40-60', post: ' %' } },
      { zone: [64, 48], ends: ['10 °', '35 °'], best: { pre: 'الأفضل: ', num: '18-24', post: ' °م' } },
    ],
  },
};

const PlantTips = () => {
  const { t, lang } = useLang();
  const copy = COPY[lang] || COPY.en;

  const tips = [

    { title: t('light_requirements'), desc: t('light_desc') },
    { title: t('watering_wisdom'), desc: t('watering_desc') },
    { title: t('air_humidity'), desc: t('air_humidity_desc') },
    { title: t('temp_control'), desc: t('temp_control_desc') },
  ];

  return (
    <div className="w-full">
      {/* One shared tick scale, defined once for the page. */}
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
        <defs>
          <symbol id="tk" viewBox="0 0 200 16">
            <line x1="0" y1="8" x2="200" y2="8" stroke="currentColor" strokeWidth="1" />
            {TICKS.map((x) => (
              <line key={x} x1={x} y1="1" x2={x} y2="15" stroke="currentColor" strokeWidth="1" />
            ))}
          </symbol>
        </defs>
      </svg>

      <div className="mx-auto w-full max-w-[1200px] px-[clamp(16px,4vw,32px)] pt-[clamp(32px,5vw,48px)]">
        <header className="max-w-[56ch]">
          <p className={LAB}>{copy.kicker}</p>
          <h1 className="mt-3">{t('plant_care_secrets')}</h1>
          <p className="mt-4 max-w-[56ch] text-[20px] leading-[1.5] text-muted">{t('expert_advice')}</p>
        </header>
        <hr className="rule-double mt-8" />

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {tips.map((tip, index) => {
            const strip = copy.strips[index];
            return (

              <article key={tip.title} className="tagcard">
                <p className={NUM}>{String(index + 1).padStart(2, '0')}</p>
                <h2>{tip.title}</h2>
                <p className="flex-1 text-[17px] leading-[1.6] text-muted">{tip.desc}</p>
                <ScaleStrip zone={strip.zone} ends={strip.ends} best={strip.best} />
              </article>
            );
          })}
        </div>
      </div>

      <section className="greenfield mt-12">
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-8 px-[clamp(16px,4vw,32px)] py-[clamp(40px,6vw,64px)] md:grid-cols-[3fr_2fr]">
          <div>
            <p
              className={`${LAB} inline-block`}
              style={{ background: 'var(--warn)', color: 'var(--on-warn)', borderRadius: 'var(--r1)', padding: '4px 12px' }}
            >
              {t('critical_warning')}
            </p>
            <h2 className={`${display('m')} mt-4`}>
              {t('yellow_leaf_mystery')}
            </h2>
            <p className="mt-4 max-w-[52ch] text-[17px] leading-[1.6]" >
              {t('yellow_leaf_desc')}
            </p>
            <div className="mt-6">
              <Link to="/products" className={`${btn('primary')} inline-flex`}>{t('explore_collection')}</Link>
            </div>
          </div>

          <svg viewBox="0 0 240 160" aria-hidden="true" className="hidden w-full md:block" style={{ maxHeight: 200 }}>

            <path
              d="M28 140C28 140 40 60 120 24c30-14 76-6 92 4-6 44-30 96-88 108-38 8-72 4-96 4z"
              fill="var(--warn)"
              stroke="var(--on-deep)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M28 140 128 60" stroke="var(--deep)" strokeWidth="2" />
            <path d="M74 96 96 112M96 74 116 92M120 52 138 68M148 40 164 56" stroke="var(--deep)" strokeWidth="2" />
          </svg>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1200px] px-[clamp(16px,4vw,32px)] py-[clamp(32px,5vw,48px)]" />
    </div>
  );
};

export default PlantTips;
