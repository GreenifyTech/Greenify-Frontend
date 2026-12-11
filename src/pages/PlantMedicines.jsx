import { Link } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import { btn } from '../components/ui/button';
import { LAB, NUM } from '../components/ui/type';

const KICKER = { en: 'What to reach for', ar: 'بماذا تبدأ' };
const KICKER_PANEL = { en: 'Before you spray', ar: 'قبل أن ترش' };

const PlantMedicines = () => {
  const { t, lang } = useLang();

  const categories = [
    { title: t('natural_pesticides'), desc: t('natural_pesticides_desc'), items: t('med_list_pesticides') },
    { title: t('growth_boosters'), desc: t('growth_boosters_desc'), items: t('med_list_boosters') },
    { title: t('antifungals'), desc: t('antifungals_desc'), items: t('med_list_antifungals') },
  ];

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-[1200px] px-[clamp(16px,4vw,32px)] pt-[clamp(32px,5vw,48px)]">
        <header className="max-w-[56ch]">
          <p className={LAB}>{KICKER[lang] || KICKER.en}</p>
          <h1 className="mt-3">{t('medicine_cabinet')}</h1>
          <p className="mt-4 max-w-[56ch] text-[20px] leading-[1.5] text-muted">{t('medicine_desc')}</p>
        </header>
        <hr className="rule-double mt-8" />

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {categories.map((category, index) => (
            <article key={category.title} className="tagcard">
              <p className={NUM}>{String(index + 1).padStart(2, '0')}</p>
              <h2>{category.title}</h2>

              <p className="flex-1 text-[17px] leading-[1.6] text-muted">{category.desc}</p>
              <ul className="list-none">
                {category.items.split(' · ').map((item, itemIndex) => (
                  <li
                    key={item}
                    className="text-[15px] leading-[1.5] text-ink"
                    style={itemIndex === 0 ? undefined : { borderBlockStart: '1px solid var(--line)', paddingBlockStart: 'var(--s2)', marginBlockStart: 'var(--s2)' }}
                  >
                    <bdi>{item}</bdi>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-8 mb-12 grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
          <section className="panel-green flex flex-col gap-3">
            <p className={LAB}>{KICKER_PANEL[lang] || KICKER_PANEL.en}</p>
            <h2>{t('when_to_use_medicine')}</h2>
            <p className="max-w-[46ch] text-[17px] leading-[1.6]" >
              {t('when_to_use_medicine_desc')}
            </p>
            <div className="mt-auto pt-4">
              <Link to="/ai-doctor" className={`${btn('primary')} inline-flex`}>{t('consult_ai_doctor')}</Link>
            </div>
          </section>

          <section className="flex flex-col gap-3 border p-8" style={{ background: 'var(--surface)', borderColor: 'var(--field)' }}>
            <p className={LAB}>{t('talk_to_us')}</p>
            <h2>{t('professional_consultation')}</h2>
            <p className="max-w-[46ch] text-[17px] leading-[1.6] text-muted">{t('professional_consultation_desc')}</p>

            <div className="mt-auto pt-4">
              <Link to="/support" className={`${btn('secondary')} inline-flex`}>{t('contact_support')}</Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PlantMedicines;
