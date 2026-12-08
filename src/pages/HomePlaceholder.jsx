import { useLang } from '../context/LangContext';

const HomePlaceholder = () => {
  const { t } = useLang();
 return (
 <div className="flex-grow flex items-center justify-center py-20">
 <div className="text-center">
 <h1 className="text-4xl font-serif font-bold text-ink mb-4">{t('pg_welcome')}</h1>
 <p className="text-lg text-gray-600 max-w-2xl mx-auto">
 The ultimate platform for bringing nature into your space. 
 Our new frontend architecture is currently under construction.
 </p>
 </div>
 </div>
 );
};

export default HomePlaceholder;
