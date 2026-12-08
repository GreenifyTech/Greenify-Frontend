import { Bug, TrendingUp, ShieldPlus, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import Button from '../components/ui/Button';
import { useLang } from '../context/LangContext';

const PlantMedicines = () => {
  const { t } = useLang();

  const categories = [
    { title: t('natural_pesticides'), desc: t('natural_pesticides_desc'), items: t('med_list_pesticides'), Icon: Bug },
    { title: t('growth_boosters'), desc: t('growth_boosters_desc'), items: t('med_list_boosters'), Icon: TrendingUp },
    { title: t('antifungals'), desc: t('antifungals_desc'), items: t('med_list_antifungals'), Icon: ShieldPlus },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl flex-grow px-4 py-12 sm:px-6 lg:px-8">
      <header className="max-w-2xl">
        <h1 className="font-display text-headline font-bold text-ink sm:text-display">
          {t('medicine_cabinet')}
        </h1>
        <p className="mt-3 text-lead text-ink-soft">{t('medicine_desc')}</p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {categories.map(({ title, desc, items, Icon }) => (
          <article key={title} className="flex flex-col rounded-medium border border-line bg-surface p-card">
            <h2 className="flex items-center gap-2 text-title font-semibold text-ink">
              <Icon size={20} className="shrink-0 text-clay" aria-hidden="true" />
              {title}
            </h2>
            <p className="mt-2 flex-grow text-body text-ink-soft">{desc}</p>
            <ul className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-4">
              {items.split(' · ').map((item) => (
                <li key={item} className="flex items-center gap-2 text-body text-ink">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sprout" aria-hidden="true" />
                  <bdi>{item}</bdi>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
        <section className="flex flex-col justify-center rounded-medium border border-line bg-surface p-card sm:p-section">
          <h2 className="flex items-center gap-2 font-display text-title font-bold text-ink">
            <AlertTriangle size={20} className="shrink-0 text-clay" aria-hidden="true" />
            {t('when_to_use_medicine')}
          </h2>
          <p className="mt-3 text-body text-ink-soft">{t('when_to_use_medicine_desc')}</p>
          <div className="mt-6">
            <Button as={Link} to="/ai-doctor" variant="primary" size="md">
              {t('consult_ai_doctor')}
              <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
            </Button>
          </div>
        </section>

        <section className="flex flex-col justify-center rounded-medium border border-line bg-surface-2 p-card sm:p-section">
          <h2 className="font-display text-title font-bold text-ink">{t('professional_consultation')}</h2>
          <p className="mt-3 text-body text-ink-soft">{t('professional_consultation_desc')}</p>
          <div className="mt-6">
            <Button as={Link} to="/support" variant="secondary" size="md">
              {t('contact_support')}
              <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PlantMedicines;
