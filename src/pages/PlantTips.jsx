import { Sprout, Sun, Droplets, Wind, Thermometer, ShieldAlert, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import Button from '../components/ui/Button';
import { useLang } from '../context/LangContext';

const PlantTips = () => {
  const { t } = useLang();

  const tips = [
    { title: t('light_requirements'), desc: t('light_desc'), Icon: Sun },
    { title: t('watering_wisdom'), desc: t('watering_desc'), Icon: Droplets },
    { title: t('air_humidity'), desc: t('air_humidity_desc'), Icon: Wind },
    { title: t('temp_control'), desc: t('temp_control_desc'), Icon: Thermometer },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl flex-grow px-4 py-12 sm:px-6 lg:px-8">
      <header className="max-w-2xl">
        <h1 className="font-display text-headline font-bold text-ink sm:text-display">
          {t('plant_care_secrets')}
        </h1>
        <p className="mt-3 text-lead text-ink-soft">{t('expert_advice')}</p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tips.map(({ title, desc, Icon }) => (
          <article key={title} className="rounded-medium border border-line bg-surface p-card">
            <h2 className="flex items-center gap-2 text-title font-semibold text-ink">
              <Icon size={20} className="shrink-0 text-clay" aria-hidden="true" />
              {title}
            </h2>
            <p className="mt-2 text-body text-ink-soft">{desc}</p>
          </article>
        ))}
      </div>

      <section className="mt-10 rounded-medium border border-line bg-surface p-card sm:p-section">
        <p className="inline-flex items-center gap-2 rounded-small bg-clay-soft px-2 py-1 text-caption font-semibold text-ink">
          <ShieldAlert size={14} className="text-clay" aria-hidden="true" />
          {t('critical_warning')}
        </p>
        <h2 className="mt-4 font-display text-title font-bold text-ink sm:text-headline">
          {t('yellow_leaf_mystery')}
        </h2>
        <p className="mt-3 max-w-2xl text-body text-ink-soft">{t('yellow_leaf_desc')}</p>
        <div className="mt-6">
          <Button as={Link} to="/products" variant="primary" size="md">
            <Sprout size={18} aria-hidden="true" />
            {t('explore_collection')}
            <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
          </Button>
        </div>
      </section>
    </div>
  );
};

export default PlantTips;
