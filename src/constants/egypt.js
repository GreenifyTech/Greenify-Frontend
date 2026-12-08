// The stored value is the English governorate name the API already receives, so
// nothing downstream changes. The label is what the buyer reads, which is why
// Arabic checkout shows القاهرة beside Arabic copy.
export const EGYPT_GOVERNORATES = [
  { value: 'Alexandria', en: 'Alexandria', ar: 'الإسكندرية' },
  { value: 'Aswan', en: 'Aswan', ar: 'أسوان' },
  { value: 'Assiut', en: 'Assiut', ar: 'أسيوط' },
  { value: 'Beheira', en: 'Beheira', ar: 'البحيرة' },
  { value: 'Beni Suef', en: 'Beni Suef', ar: 'بني سويف' },
  { value: 'Cairo', en: 'Cairo', ar: 'القاهرة' },
  { value: 'Dakahlia', en: 'Dakahlia', ar: 'الدقهلية' },
  { value: 'Damietta', en: 'Damietta', ar: 'دمياط' },
  { value: 'Fayoum', en: 'Fayoum', ar: 'الفيوم' },
  { value: 'Gharbia', en: 'Gharbia', ar: 'الغربية' },
  { value: 'Giza', en: 'Giza', ar: 'الجيزة' },
  { value: 'Ismailia', en: 'Ismailia', ar: 'الإسماعيلية' },
  { value: 'Kafr El Sheikh', en: 'Kafr El Sheikh', ar: 'كفر الشيخ' },
  { value: 'Luxor', en: 'Luxor', ar: 'الأقصر' },
  { value: 'Matrouh', en: 'Matrouh', ar: 'مطروح' },
  { value: 'Minya', en: 'Minya', ar: 'المنيا' },
  { value: 'Monufia', en: 'Monufia', ar: 'المنوفية' },
  { value: 'New Valley', en: 'New Valley', ar: 'الوادي الجديد' },
  { value: 'North Sinai', en: 'North Sinai', ar: 'شمال سيناء' },
  { value: 'Port Said', en: 'Port Said', ar: 'بورسعيد' },
  { value: 'Qalyubia', en: 'Qalyubia', ar: 'القليوبية' },
  { value: 'Qena', en: 'Qena', ar: 'قنا' },
  { value: 'Red Sea', en: 'Red Sea', ar: 'البحر الأحمر' },
  { value: 'Sharqia', en: 'Sharqia', ar: 'الشرقية' },
  { value: 'Sohag', en: 'Sohag', ar: 'سوهاج' },
  { value: 'South Sinai', en: 'South Sinai', ar: 'جنوب سيناء' },
  { value: 'Suez', en: 'Suez', ar: 'السويس' },
];

export const governorateLabel = (value, lang) => {
  const row = EGYPT_GOVERNORATES.find((item) => item.value === value);
  if (!row) return value;
  return String(lang).toLowerCase().startsWith('ar') ? row.ar : row.en;
};
