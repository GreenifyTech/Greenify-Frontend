import { useState, useEffect, useContext } from 'react';
import { 
  Sparkles, Flower2, Palette, Hash, MessageSquare, 
  Plus, Minus, ShoppingBag, Trash2, Loader2, ArrowRight,
  Leaf, Info
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { bouquetApi } from '../api/bouquetApi';
import { AuthContext } from '../context/AuthContext';
import { formatPrice } from '../utils/formatCurrency';
import { useLang } from '../context/LangContext';
import { FIELD, FIELD_TEXT } from '../components/ui/field';
import { btn } from '../components/ui/button';
import { NUM } from '../components/ui/type';

const FLOWER_TYPES = [
  { id: 'rose', name: 'Rose', label: { en: 'Rose', ar: 'ورد' }, price: 5, icon: '🌹' },
  { id: 'lily', name: 'Lily', label: { en: 'Lily', ar: 'زنبق' }, price: 7, icon: '🌺' },
  { id: 'tulip', name: 'Tulip', label: { en: 'Tulip', ar: 'توليب' }, price: 4, icon: '🌷' },
  { id: 'sunflower', name: 'Sunflower', label: { en: 'Sunflower', ar: 'عبّاد الشمس' }, price: 6, icon: '🌻' },
  { id: 'orchid', name: 'Orchid', label: { en: 'Orchid', ar: 'أوركيد' }, price: 12, icon: '🌸' },
  { id: 'daisy', name: 'Daisy', label: { en: 'Daisy', ar: 'أقحوان' }, price: 3, icon: '🌼' },
];

const COLORS = [
  { id: 'red', name: 'Red', label: { en: 'Red', ar: 'أحمر' }, hex: '#EF4444' },
  { id: 'white', name: 'White', label: { en: 'White', ar: 'أبيض' }, hex: '#FFFFFF' },
  { id: 'pink', name: 'Pink', label: { en: 'Pink', ar: 'وردي' }, hex: '#F472B6' },
  { id: 'yellow', name: 'Yellow', label: { en: 'Yellow', ar: 'أصفر' }, hex: '#FACC15' },
  { id: 'purple', name: 'Purple', label: { en: 'Purple', ar: 'بنفسجي' }, hex: '#A855F7' },
  { id: 'blue', name: 'Blue', label: { en: 'Blue', ar: 'أزرق' }, hex: '#3B82F6' },

];

const COPY = {
  en: {
    title: 'Bouquet Builder',
    subtitle: 'Design your arrangement: pick the species, the colours and the stem count. The florist builds exactly what you describe.',
    step1: 'Select Species',
    step2: 'Color Palette',
    step3: 'Stem Count',
    step4: 'Notes',
    step5: 'Reference Photo',
    perStem: '/ stem',
    notesPlaceholder: 'Special requests...',
    refHelp: 'Optional. Upload a photo of an arrangement you like and the florist will match it.',
    refAlt: 'Your reference',
    remove: 'Remove',
    uploading: 'Uploading...',
    choose: 'Choose a photo',
    ordering: 'What you are ordering',
    nothing: 'Nothing selected yet',
    summaryNote: 'This is exactly what the florist receives.',
    creation: 'Your Creation',
    total: 'Total',
    order: 'Order Masterpiece',
    archive: 'Floral Archive',
    saved: 'saved',
    loading: 'Loading',
    empty: 'Nothing saved yet. Build an arrangement above and it lands here.',
    browse: 'Browse flowers',
    valuation: 'Valuation',
    placeOrder: 'Place Order',
    bouquetName: 'Botanical Creation',

    maxFlowers: 'Maximum 6 flower types per bouquet.',
    maxColors: 'Limit: 3 colors per palette.',
    pickFlower: 'Please select at least one flower type',
    pickColor: 'Please select at least one color',
    needContact: 'Add a delivery address and a phone number before ordering, so the florist knows where to send it.',
    addAddress: 'Add your address',
    savedOk: 'Bouquet saved successfully!',
    savedFail: 'Failed to save bouquet. Please try again.',
    deleted: 'Bouquet removed',
    deleteFail: 'Failed to delete bouquet',
    refAdded: 'Reference photo added.',
    refFail: 'Could not upload that photo. Try again.',
    imageOnly: 'Choose an image file.',
    tooBig: 'That image is larger than 2 MB.',
  },
  ar: {
    title: 'منشئ الباقة',
    subtitle: 'صمّم باقتك: اختر الأنواع والألوان وعدد السيقان. المنسّق ينفّذ ما وصفته بالضبط.',
    step1: 'اختر الأنواع',
    step2: 'لوحة الألوان',
    step3: 'عدد السيقان',
    step4: 'ملاحظات',
    step5: 'صورة مرجعية',
    perStem: '/ ساق',
    notesPlaceholder: 'طلبات خاصة...',
    refHelp: 'اختياري. ارفع صورة لتنسيقة تعجبك والمنسّق يحاكيها.',
    refAlt: 'صورتك المرجعية',
    remove: 'إزالة',
    uploading: 'جارٍ الرفع...',
    choose: 'اختر صورة',
    ordering: 'ما تطلبه',
    nothing: 'لم تختر شيئاً بعد',

    summaryNote: 'هذا بالضبط ما يستلمه المنسّق. رسم توضيحي للتنسيقة قادم.',
    creation: 'باقتك',
    total: 'الإجمالي',
    order: 'اطلب التنسيقة',
    archive: 'أرشيف الباقات',
    saved: 'محفوظة',
    loading: 'جارٍ التحميل',
    empty: 'لا يوجد محفوظ بعد. صمّم باقة بالأعلى وستظهر هنا.',
    browse: 'تصفّح الزهور',
    valuation: 'القيمة',
    placeOrder: 'أكمل الطلب',
    bouquetName: 'تنسيقة',
    maxFlowers: 'الحد الأقصى 6 أنواع زهور في الباقة.',
    maxColors: 'الحد: 3 ألوان للوحة.',
    pickFlower: 'اختر نوع زهرة واحداً على الأقل',
    pickColor: 'اختر لوناً واحداً على الأقل',
    needContact: 'أضف عنوان التوصيل ورقم هاتف قبل الطلب، عشان المنسّق يعرف يوصّل فين.',
    addAddress: 'أضف عنوانك',
    savedOk: 'تم حفظ الباقة!',
    savedFail: 'تعذّر حفظ الباقة. حاول مرة أخرى.',
    deleted: 'تم حذف الباقة',
    deleteFail: 'تعذّر حذف الباقة',
    refAdded: 'تمت إضافة الصورة المرجعية.',
    refFail: 'تعذّر رفع الصورة. حاول مرة أخرى.',
    imageOnly: 'اختر ملف صورة.',
    tooBig: 'الصورة أكبر من 2 ميجابايت.',
  },
};

// Arabic counted noun for stems: 1, 2, 3-10 and 11+ each take a different form.
const stems = (lang, n) => {
  if (lang !== 'ar') return `${n} ${n === 1 ? 'stem' : 'stems'}`;

  if (n === 1) return 'ساق واحدة';
  if (n === 2) return 'ساقان';
  if (n <= 10) return `${n} سيقان`;
  return `${n} ساقاً`;
};

const BouquetBuilder = () => {
  const { user } = useContext(AuthContext);
  const { lang } = useLang();
  const c = COPY[lang] || COPY.en;
  const [selectedFlowers, setSelectedFlowers] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [quantity, setQuantity] = useState(1);
  // The species and the price of one stem come from the shop, so the number on
  // this screen is the number the quote and the order use.
  const [catalogue, setCatalogue] = useState([]);
  const [quoteLines, setQuoteLines] = useState([]);
  const [notes, setNotes] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [referencePreview, setReferencePreview] = useState('');
  const [isUploadingReference, setIsUploadingReference] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [missingContact, setMissingContact] = useState(false);
  
  const [savedBouquets, setSavedBouquets] = useState([]);
  const [isLoadingBouquets, setIsLoadingBouquets] = useState(true);

  useEffect(() => {
    bouquetApi
      .flowers()
      .then((rows) => setCatalogue(rows))
      .catch(() => setCatalogue([]));

    fetchSavedBouquets();
  }, []);

  const handleReference = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error(c.imageOnly);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error(c.tooBig);
      return;
    }
    setReferencePreview(URL.createObjectURL(file));
    setIsUploadingReference(true);
    try {
      const { url } = await bouquetApi.uploadReference(file);
      setReferenceUrl(url);
      toast.success(c.refAdded);
    } catch (error) {
      setReferenceUrl('');
      setReferencePreview('');
      toast.error(error?.response?.data?.detail || c.refFail);
    } finally {
      setIsUploadingReference(false);
    }
  };

  const fetchSavedBouquets = async () => {
    try {
      const data = await bouquetApi.getMyBouquets();

      setSavedBouquets(data);
    } catch (error) {
      console.error("Failed to fetch bouquets", error);
    } finally {
      setIsLoadingBouquets(false);
    }
  };

  const toggleFlower = (flower) => {
    if (selectedFlowers.find(f => f.id === flower.id)) {
      setSelectedFlowers(selectedFlowers.filter(f => f.id !== flower.id));
    } else if (selectedFlowers.length < 6) {
      setSelectedFlowers([...selectedFlowers, flower]);
    } else {
      toast.error(c.maxFlowers);
    }
  };

  const toggleColor = (colorId) => {
    if (selectedColors.includes(colorId)) {
      setSelectedColors(selectedColors.filter(c => c !== colorId));
    } else if (selectedColors.length < 3) {
      setSelectedColors([...selectedColors, colorId]);
    } else {
      toast.error(c.maxColors);
    }
  };

  const handleSubmit = async () => {
    if (selectedFlowers.length === 0) {
      toast.error(c.pickFlower);
      return;

    }
    if (selectedColors.length === 0) {
      toast.error(c.pickColor);
      return;
    }

    // A bouquet with a made-up address cannot be delivered, and the florist
    // would find out after the customer thought they had ordered. The order
    // stops here and the customer is sent to add a real one.
    if (!user?.address || !user?.phone) {
      setMissingContact(true);
      toast.error(c.needContact);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: `${c.bouquetName} (${selectedFlowers.map(f => f.label[lang]).join(lang === 'ar' ? '، ' : ', ')})`,
        flower_types: selectedFlowers.map(f => f.id),
        colors: selectedColors,
        total_quantity: quantity,
        notes: notes,
        reference_image_url: referenceUrl || undefined,
        shipping_address: user.address,
        phone: user.phone,
        payment_method: 'cash_on_delivery'
      };
      
      await bouquetApi.createBouquet(payload);
      toast.success(c.savedOk, { icon: '🌿' });
      setSelectedFlowers([]);

      setSelectedColors([]);
      setQuantity(1);
      setNotes('');
      fetchSavedBouquets();
    } catch (error) {
      console.error("Failed to save bouquet", error);
      toast.error(c.savedFail);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await bouquetApi.deleteBouquet(id);
      toast.success(c.deleted, { icon: '🗑️' });
      fetchSavedBouquets();
    } catch {
      toast.error(c.deleteFail);
    }
  };

  const ICONS = { rose: '🌹', lily: '🌺', tulip: '🌷', sunflower: '🌻', orchid: '🌸', daisy: '🌼' };
  const flowers = (catalogue.length ? catalogue : FLOWER_TYPES).map((row) => ({
    id: row.id,
    name: row.name_en || row.name,
    label: row.name_en ? { en: row.name_en, ar: row.name_ar } : row.label,
    price: row.price,
    icon: ICONS[row.id] || row.icon || '🌸',
  }));

  const [estimate, setEstimate] = useState(0);

  useEffect(() => {
    let alive = true;
    const types = selectedFlowers.map((f) => f.id);
    if (!types.length) {
      setEstimate(0);
      return undefined;
    }
    bouquetApi
      .quote(types, quantity)
      .then((r) => {
        if (!alive) return;
        setEstimate(Number(r.total));
        setQuoteLines(r.lines || []);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [selectedFlowers, quantity]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16 w-full flex-grow bg-page text-start text-ink duration-150 antialiased">
      <div className="mb-12 md:mb-16 text-center lg:text-start">
        <h1 className="text-3xl md:text-5xl font-display font-bold text-ink flex items-center justify-center lg:justify-start gap-4 mb-3">
          <Sparkles className="text-brand" size={40} /> {c.title}
        </h1>
        <p className="text-muted text-sm md:text-lg font-medium max-w-2xl">{c.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-16 items-start">
        {/* LEFT COLUMN: BUILDER FORM */}
        <div className="lg:col-span-2 space-y-8 md:space-y-12">

          {/* Flower Selection - Step 1: Icon Grid */}
          <section className="tagcard p-8 md:p-12">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <span className={NUM}>01</span>
                <h2>{c.step1}</h2>
              </div>
              <Info size={20} className="text-muted hover:text-brand transition-colors cursor-help" />
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6">
              {flowers.map((flower) => {
                const isSelected = selectedFlowers.find(f => f.id === flower.id);
                return (
                  <button
                    key={flower.id}
                    onClick={() => toggleFlower(flower)}
                    className={`p-6 md:p-8 rounded-[6px] border-2 flex flex-col items-center gap-3 cursor-pointer relative ${
                      isSelected 
                        ? 'border-brand bg-page text-brand   ring-2 ring-brand/20 ' 
                        : 'border-line bg-page text-muted hover:border-brand hover:bg-surface '
                    }`}
                  >
                    <span className="text-5xl md:text-6xl mb-2 drop-  transition-transform">
                      {flower.icon}
                    </span>
                    <span className="font-black text-xs uppercase tracking-[0.2em]">{flower.label[lang]}</span>
                    <span className="text-[10px] font-black text-muted">{formatPrice(flower.price)} {c.perStem}</span>
                    
                    {isSelected && (
                      <div className="absolute top-4 right-4 bg-brand text-on-brand rounded-[2px] p-1.5 ">
                        <Plus size={12} className="rotate-45" />

                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Color Selection - Step 2 */}
          <section className="tagcard p-8 md:p-12">
            <div className="flex items-center gap-4 mb-10">
              <span className={NUM}>02</span>
              <h2>{c.step2}</h2>
            </div>
            <div className="flex flex-wrap gap-6 md:gap-10 justify-center md:justify-start">
              {COLORS.map((color) => {
                const isSelected = selectedColors.includes(color.id);
                return (
                  <button
                    key={color.id}
                    onClick={() => toggleColor(color.id)}
                    className={`group relative flex flex-col items-center gap-4 cursor-pointer`}
                  >
                    <div className={`w-16 h-16 md:w-20 md:h-20 rounded-[2px] border-[6px] border-line ${
                      isSelected 
                        ? 'ring-4 ring-brand ring-offset-4' 
                        : ' '
                    }`} style={{ backgroundColor: color.hex }}>
                      {isSelected && (
                        <div className="w-full h-full flex items-center justify-center text-on-brand">
                          <CheckIcon colorId={color.id} />
                        </div>

                      )}
                    </div>
                    <span className={`text-[10px] md:text-xs font-black uppercase tracking-[0.2em] transition-colors ${isSelected ? 'text-brand' : 'text-muted group-hover:text-ink'}`}>
                      {color.label[lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Quantity & Instructions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="tagcard p-8 md:p-12">
              <div className="flex items-center gap-4 mb-8">
                <span className={NUM}>03</span>
                <h2>{c.step3}</h2>
              </div>
              <div className="flex items-center justify-between bg-page border border-line rounded-[6px] p-3">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-14 h-14 flex items-center justify-center bg-surface rounded-[4px] text-muted hover:text-brand  transition-colors cursor-pointer"
                >
                  <Minus size={24} />
                </button>
                <span className="text-4xl md:text-5xl font-display font-bold text-ink px-6">
                  {quantity}
                </span>
                <button 
                  onClick={() => setQuantity(Math.min(30, quantity + 1))}
                  className="w-14 h-14 flex items-center justify-center bg-surface rounded-[4px] text-muted hover:text-brand  transition-colors cursor-pointer"
                >

                  <Plus size={24} />
                </button>
              </div>
            </section>
           
            <section className="tagcard p-8 md:p-12">
              <div className="flex items-center gap-4 mb-8">
                <span className={NUM}>04</span>
                <h2>{c.step4}</h2>
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={c.notesPlaceholder}
                className={`${FIELD} ${FIELD_TEXT} resize-none`} style={{ height: 128, paddingBlock: 12, lineHeight: 1.5 }}
              />
            </section>

            <section className="tagcard p-8 md:p-12">
              <div className="flex items-center gap-4 mb-4">
                <span className={NUM}>05</span>
                <h2>{c.step5}</h2>
              </div>
              <p className="text-sm text-muted mb-6">{c.refHelp}</p>
              {referencePreview ? (
                <div className="relative w-full overflow-hidden rounded-[6px] border border-line">
                  <img src={referencePreview} alt={c.refAlt} className="h-56 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => { setReferenceUrl(''); setReferencePreview(''); }}
                    className="absolute top-3 right-3 rounded-[2px] bg-surface/90 px-3 py-1 text-xs font-semibold text-ink "
                  >

                    {c.remove}
                  </button>
                  {isUploadingReference ? (
                    <span className="absolute bottom-3 left-3 rounded-[2px] bg-surface/90 px-3 py-1 text-xs font-semibold text-ink ">{c.uploading}</span>
                  ) : null}
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center rounded-[6px] border-2 border-dashed border-field px-6 py-10 text-sm font-semibold text-muted transition-colors hover:border-brand hover:text-brand">
                  <input type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleReference} />
                  {isUploadingReference ? c.uploading : c.choose}
                </label>
              )}
            </section>
          </div>
        </div>

        {/* RIGHT COLUMN: STICKY SUMMARY CARD */}
        <aside className="lg:sticky lg:top-24">
          <div className="tagcard p-8 md:p-10">
            <div className="mb-6 rounded-[6px] border border-line bg-page p-6">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted">{c.ordering}</p>
              <p className="mt-3 text-start font-display text-lg font-bold text-ink">
                {selectedFlowers.length
                  ? `${stems(lang, quantity)}: ${selectedFlowers.map((f) => f.label[lang]).join(lang === 'ar' ? '، ' : ', ')}`
                  : c.nothing}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {selectedColors.map((id) => {
                  const colour = COLORS.find((col) => col.id === id);
                  if (!colour) return null;
                  return (
                    <span key={id} className="inline-flex items-center gap-2 rounded-[2px] border border-field bg-surface px-3 py-1 text-xs font-semibold text-ink">

                      <span className="h-3 w-3 rounded-[2px] border border-line" style={{ backgroundColor: colour.hex }} />
                      {colour.label[lang]}
                    </span>
                  );
                })}
              </div>
              {referencePreview ? (
                <img src={referencePreview} alt={c.refAlt} className="mt-4 h-24 w-full rounded-[4px] object-cover" />
              ) : null}
              <p className="mt-4 text-start text-xs text-muted">{c.summaryNote}</p>
            </div>
            
            <h2 className="text-3xl font-display font-bold text-ink mb-6">{c.creation}</h2>
            
            {quoteLines.length > 0 && (
              <ul className="mb-6 space-y-1 border-t border-line pt-4 text-xs text-muted">
                {quoteLines.map((line) => {
                  const species = flowers.find((f) => f.id === line.flower_type);
                  return (
                    <li key={line.flower_type} className="flex items-center justify-between gap-3">
                      <span>
                        {line.quantity} × {species ? species.label[lang] : line.flower_type}
                        <span className="text-[10px]"> ({formatPrice(line.unit_price)} {c.perStem})</span>
                      </span>
                      <span className="font-semibold text-ink">{formatPrice(line.line_total)}</span>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mb-10">

              <div className="pt-8 border-t border-line flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-black text-muted uppercase tracking-[0.3em] mb-2">{c.total}</p>
                  <span className="font-display text-[32px] font-semibold leading-none text-brand whitespace-nowrap">{formatPrice(estimate)}</span>
                </div>
                <div className="w-12 h-12 bg-page rounded-[4px] flex items-center justify-center text-brand mb-1">
                   <ShoppingBag size={24} />
                </div>
              </div>
            </div>
           
            {(missingContact || !user?.address || !user?.phone) && (
              <p className="mb-3 rounded-xl border border-line bg-surface-2 p-3 text-[14px] leading-[1.5] text-ink">
                {c.needContact}{' '}
                <Link to="/profile" className="font-semibold text-primary underline underline-offset-4">
                  {c.addAddress}
                </Link>
              </p>
            )}

            <button
              onClick={handleSubmit}
              disabled={isSubmitting || selectedFlowers.length === 0}
              className={`${btn('primary')} inline-flex w-full`}
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  <span>{c.order}</span>
                  <ArrowRight size={24} className="" />
                </>

              )}
            </button>
          </div>
        </aside>
      </div>

      {/* SAVED BOUQUETS GRID */}
      <section className="mt-20 md:mt-32">
        <div className="flex items-center justify-between mb-12 border-b border-line pb-6">
          <h2>{c.archive}</h2>
          <span className="text-[10px] font-black text-muted uppercase tracking-widest bg-line px-4 py-2 rounded-[2px]">
            {savedBouquets.length} {c.saved}
          </span>
        </div>
        
        {isLoadingBouquets ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
            <span className="sr-only">{c.loading}</span>
            {[0, 1, 2].map((key) => (
              <div key={key} className="skeleton h-[184px]" aria-hidden="true" />
            ))}
          </div>
        ) : savedBouquets.length === 0 ? (
          <div className="border border-line bg-surface px-6 py-12 text-center">
            <p className="text-[17px] text-muted">{c.empty}</p>
            <div className="mt-4 flex justify-center">
              <Link to="/products" className={`${btn('secondary')} inline-flex`}>{c.browse}</Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {savedBouquets.map((bouquet) => (

              <div key={bouquet.id} className="bg-surface rounded-[6px] p-8  border border-line   group relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-14 h-14 bg-page rounded-[4px] flex items-center justify-center text-brand border border-line/50 ">
                    <Flower2 size={28} />
                  </div>
                  <button 
                    onClick={() => handleDelete(bouquet.id)}
                    className="p-3 text-muted hover:text-error hover:bg-page rounded-[4px] cursor-pointer"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                
                <h2 className="mb-3 truncate text-[20px] font-semibold text-ink" title={bouquet.name}>{bouquet.name}</h2>
                
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted text-[10px] font-black uppercase tracking-widest">{c.step3}</span>
                    <span className="font-bold text-ink bg-page px-3 py-1 rounded-lg">{bouquet.total_quantity}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted text-[10px] font-black uppercase tracking-widest">{c.valuation}</span>
                    <span className="font-display font-bold text-brand text-lg">{formatPrice(bouquet.estimated_price)}</span>
                  </div>
                </div>
                
                <Link 
                  to="/cart" 
                  className="w-full py-4 rounded-[4px] bg-brand text-on-brand text-sm font-bold flex items-center justify-center gap-3 hover:bg-ink   "
                >
                  {c.placeOrder} <ArrowRight size={18} />
                </Link>

                
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

const CheckIcon = ({ colorId }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={colorId === 'white' ? '#64748b' : 'white'} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="drop-">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

export default BouquetBuilder;
