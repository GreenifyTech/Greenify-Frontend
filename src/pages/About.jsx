import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Banknote, Leaf, PackageCheck, Sprout, Stethoscope, Store, Wrench,
} from 'lucide-react';

import { productApi } from '../api/productApi';
import { useLang } from '../context/LangContext';
import SafeImage, { staticProductUrl } from '../components/common/SafeImage';
import { btn } from '../components/ui/button';
import { LAB, display } from '../components/ui/type';

/* Every claim on this page is something the shop does today, and every number
   comes from the live catalogue through /api/stats at the moment the page
   loads. If the counts do not arrive, the strip is not drawn at all rather
   than showing a zero or a guess. */
const COPY = {
  en: {
    kicker: 'About',
    title: 'An agricultural market built for Egypt',
    intro:
      'Greenify brings the nursery, the seed packet and the potting soil into one shop, and adds a plant doctor for the question that comes after you buy: what is wrong with it? Everything is sold by independent Egyptian nurseries, and you pay cash when the box arrives.',
    heroAlt: 'A plant from the catalogue',
    whatKicker: 'What the shop sells',
    whatTitle: 'Four shelves, one order',
    whatIntro:
      'The catalogue is grouped the way a garden is built, from the living thing to the thing holding it.',
    shelves: [
      { icon: Leaf, title: 'Plants', body: 'Houseplants and ornamentals, each listed by the nursery that grew it, with a care note on the product page.' },
      { icon: Sprout, title: 'Seeds and soil', body: 'Vegetable, herb and flower seed, plus potting mix, coco peat and perlite for starting them.' },
      { icon: Wrench, title: 'Pots and tools', body: 'Terracotta and clay pots, hand tools, pruners and watering cans for the work after planting.' },
      { icon: PackageCheck, title: 'Care and medicine', body: 'Feed, rooting powder, neem oil and insecticidal soap, each shown with the label it ships with.' },

    ],

    differsKicker: 'What sets it apart',
    differsTitle: 'Two things you will not find in a plant shop',
    doctorTitle: 'The plant doctor',
    doctorBody:
      'Send a photo of the plant and a sentence about what you see. The doctor reads the photo, answers with the likely cause and the steps to take, and points at a product from our own shelves only when one fits. It gives guidance for houseplants in Egypt, not a guarantee, and the label on any spray or feed stays the authority on the amount.',
    doctorCta: 'Open the plant doctor',
    sellerTitle: 'Sell with us',
    sellerBody:
      'A nursery applies from the site, an admin reviews the application, and once approved the seller lists plants and supplies, sees the orders that contain them, and sets stock. No listing fee, and the shop takes cash on delivery, so nothing is charged to a card.',
    sellerCta: 'Apply as a seller',
    numbersKicker: 'Today',
    numbersTitle: 'What is on the shelves now',
    numbersNote: 'Counted from the live catalogue when this page loaded.',
    nProducts: 'products listed',
    nSellers: 'nurseries selling',
    nCategories: 'categories',
    howKicker: 'How an order works',
    howTitle: 'From the shelf to your door',
    steps: [
      { icon: Store, title: 'Pick from the catalogue', body: 'Filter by category, price or what is in stock, and read the care note before you buy.' },
      { icon: Banknote, title: 'Pay when it arrives', body: 'Checkout takes cash on delivery. The site takes no card payment and stores no card data.' },
      { icon: Stethoscope, title: 'Ask the doctor after', body: 'Once the plant is home, the doctor is there for the yellow leaf and the spot that appeared.' },
    ],
    ctaTitle: 'Start with the catalogue',
    ctaBody: 'Or open the plant doctor first, if the question is about a plant you already have.',
    ctaShop: 'Browse the shop',
    ctaDoctor: 'Ask the plant doctor',
    academic: 'Project Greenify | BIDT #15 | Helwan National University 2026',
  },
  ar: {

    kicker: 'عن المشروع',
    title: 'سوق زراعي مبني لمصر',

    intro:
      'جرينيفاي يجمع المشتل وكيس التقاوي وتربة الأصص في متجر واحد، ويضيف طبيباً للنباتات للسؤال الذي يأتي بعد الشراء: ما مشكلة النبات؟ كل شيء يبيعه مشاتل مصرية مستقلة، والدفع نقداً عند وصول الطلب.',
    heroAlt: 'نبات من الكتالوج',
    whatKicker: 'ماذا يبيع المتجر',
    whatTitle: 'أربعة أرفف في طلب واحد',
    whatIntro: 'الكتالوج مرتب كما تُبنى الحديقة: من الكائن الحي إلى ما يحمله.',
    shelves: [
      { icon: Leaf, title: 'نباتات', body: 'نباتات منزلية وزينة، كل واحد معروض من المشتل الذي أنتجه، ومع صفحة المنتج ملاحظة عناية به.' },
      { icon: Sprout, title: 'تقاوي وتربة', body: 'بذور خضروات وأعشاب وزهور، مع خلطة تربة وبيتموس جوز الهند والبيرلايت لبدء الزراعة.' },
      { icon: Wrench, title: 'أصص وأدوات', body: 'أصص فخارية وطينية، وأدوات يد، ومقصات تقليم، ومرشات مياه لما بعد الزراعة.' },
      { icon: PackageCheck, title: 'عناية ومستحضرات', body: 'سماد، وهرمون تجذير، وزيت نيم، وصابون حشري، كل منها بالملصق الذي يُشحن معه.' },
    ],
    differsKicker: 'ما يميّزه',
    differsTitle: 'شيئان لا تجدهما في محل نباتات',
    doctorTitle: 'طبيب النباتات',
    doctorBody:
      'أرسل صورة للنبات وجملة عمّا تراه. يقرأ الطبيب الصورة ويجيب بالسبب المحتمل والخطوات، ولا يشير إلى منتج من رفوفنا إلا إذا كان مناسباً. الإرشاد لنباتات المنزل في مصر وليس ضماناً، والملصق على أي رش أو سماد هو المرجع في الكمية.',
    doctorCta: 'افتح طبيب النباتات',
    sellerTitle: 'بِع معنا',
    sellerBody:
      'المشتل يتقدّم من الموقع، والإدارة تراجع الطلب، وبعد الموافقة يضيف البائع نباتاته ومستلزماته، ويرى الطلبات التي تحتويها، ويضبط المخزون. لا رسوم إدراج، والدفع نقداً عند الاستلام، فلا يُخصم من أي بطاقة.',
    sellerCta: 'تقدّم كبائع',
    numbersKicker: 'اليوم',
    numbersTitle: 'ما على الأرفف الآن',
    numbersNote: 'محسوبة من الكتالوج الحيّ عند تحميل الصفحة.',
    nProducts: 'منتج معروض',
    nSellers: 'مشتل يبيع',
    nCategories: 'تصنيف',
    howKicker: 'كيف يعمل الطلب',

    howTitle: 'من الرف إلى بابك',
    steps: [
      { icon: Store, title: 'اختر من الكتالوج', body: 'رشّح بالتصنيف أو السعر أو المتاح، واقرأ ملاحظة العناية قبل الشراء.' },

      { icon: Banknote, title: 'ادفع عند الوصول', body: 'إتمام الطلب نقداً عند الاستلام. الموقع لا يقبل الدفع بالبطاقة ولا يحفظ بياناتها.' },
      { icon: Stethoscope, title: 'اسأل الطبيب بعدها', body: 'بعد وصول النبات، الطبيب موجود للورقة الصفراء والبقع التي ظهرت.' },
    ],
    ctaTitle: 'ابدأ من الكتالوج',
    ctaBody: 'أو افتح طبيب النباتات أولاً، إن كان سؤالك عن نبات لديك بالفعل.',
    ctaShop: 'تصفّح المتجر',
    ctaDoctor: 'اسأل طبيب النباتات',
    academic: 'Project Greenify | BIDT #15 | Helwan National University 2026',
  },
};

const About = () => {
  const { lang } = useLang();
  const c = COPY[lang === 'ar' ? 'ar' : 'en'];
  const [stats, setStats] = useState(null);
  const [hero, setHero] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [s, list] = await Promise.all([
          productApi.getStats(),
          productApi.getAllProducts({ page_size: 4, in_stock: true, sort: 'rating' }),
        ]);
        if (!active) return;
        setStats(s || null);
        const withPhoto = (list.items || []).find((p) => p.image_url);

        setHero(withPhoto || null);
      } catch {
        /* No numbers, no strip. The page still says what the shop is. */
      }

    };
    load();
    return () => { active = false; };
  }, []);

  const numbers = stats
    ? [
        { value: stats.products, label: c.nProducts },
        { value: stats.sellers, label: c.nSellers },
        { value: stats.categories, label: c.nCategories },
      ].filter((n) => typeof n.value === 'number' && n.value > 0)
    : [];

  return (
    <article className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,32px)] py-[clamp(24px,4vw,48px)]">
      <header className="grid items-end gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="text-start">
          <p className={LAB}>{c.kicker}</p>
          <h1 className={`${display('l')} mt-4 max-w-[20ch]`}>{c.title}</h1>
          <p className="mt-5 max-w-[46rem] text-[17px] leading-[1.75] text-muted">{c.intro}</p>
        </div>
        {hero && (
          <div className="overflow-hidden rounded-[6px] border border-line bg-surface-2">
            <SafeImage
              src={hero.image_url}
              fallbackSrc={staticProductUrl(hero.id)}
              alt={hero.name || c.heroAlt}

              className="aspect-[4/3] w-full object-cover"
            />
            <div className="border-t border-line bg-surface px-3 py-2 text-start">
              <Link to={`/products/${hero.id}`} className="text-[14px] font-semibold text-ink hover:text-accent">
                {hero.name}

              </Link>
              <p className="text-[13px] text-muted">{hero.seller?.full_name}</p>
            </div>
          </div>
        )}
      </header>

      <section className="mt-14">
        <p className={LAB}>{c.whatKicker}</p>
        <h2 className={`${display('m')} mt-3 max-w-[24ch]`}>{c.whatTitle}</h2>
        <p className="mt-4 max-w-[44rem] text-[16px] leading-[1.7] text-muted">{c.whatIntro}</p>
        <div className="mt-7 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {c.shelves.map(({ icon: Icon, title, body }) => (
            <div key={title} className="bg-surface p-5 text-start">
              <Icon size={22} strokeWidth={1.6} className="text-accent" aria-hidden="true" />
              <h3 className="mt-3 text-[17px] font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <p className={LAB}>{c.differsKicker}</p>
        <h2 className={`${display('m')} mt-3 max-w-[24ch]`}>{c.differsTitle}</h2>
        <div className="mt-7 grid gap-5 lg:grid-cols-2">

          <div className="rounded-[6px] border border-line bg-surface p-6 text-start">
            <Stethoscope size={24} strokeWidth={1.6} className="text-accent" aria-hidden="true" />
            <h3 className="mt-3 text-[20px] font-semibold text-ink">{c.doctorTitle}</h3>
            <p className="mt-2 text-[15px] leading-[1.7] text-muted">{c.doctorBody}</p>
            <Link to="/ai-doctor" className={`${btn('secondary')} mt-5 inline-flex items-center gap-2`}>
              {c.doctorCta}

              <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
          <div className="rounded-[6px] border border-line bg-surface p-6 text-start">
            <Store size={24} strokeWidth={1.6} className="text-accent" aria-hidden="true" />
            <h3 className="mt-3 text-[20px] font-semibold text-ink">{c.sellerTitle}</h3>
            <p className="mt-2 text-[15px] leading-[1.7] text-muted">{c.sellerBody}</p>
            <Link to="/sell" className={`${btn('secondary')} mt-5 inline-flex items-center gap-2`}>
              {c.sellerCta}
              <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {numbers.length > 0 && (
        <section className="mt-14">
          <p className={LAB}>{c.numbersKicker}</p>
          <h2 className={`${display('m')} mt-3`}>{c.numbersTitle}</h2>
          <div className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-[6px] border border-line bg-line">
            {numbers.map((n) => (
              <div key={n.label} className="bg-surface px-4 py-6 text-center">
                <p className="font-display text-[34px] leading-none text-ink tabular-nums">{n.value}</p>
                <p className="mt-2 text-[13px] text-muted">{n.label}</p>
              </div>

            ))}
          </div>
          <p className="mt-2 text-[12px] text-muted">{c.numbersNote}</p>
        </section>
      )}

      <section className="mt-14">

        <p className={LAB}>{c.howKicker}</p>
        <h2 className={`${display('m')} mt-3`}>{c.howTitle}</h2>
        <ol className="mt-7 grid gap-5 sm:grid-cols-3">
          {c.steps.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="rounded-[6px] border border-line bg-surface p-5 text-start">
              <div className="flex items-center gap-2">
                <span className="font-display text-[13px] text-muted tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <Icon size={20} strokeWidth={1.6} className="text-accent" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-[17px] font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 rounded-[6px] border border-ink bg-surface px-6 py-8 text-start">
        <h2 className={`${display('m')} max-w-[22ch]`}>{c.ctaTitle}</h2>
        <p className="mt-3 max-w-[42rem] text-[16px] leading-[1.7] text-muted">{c.ctaBody}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/products" className={`${btn('primary')} inline-flex items-center gap-2`}>
            {c.ctaShop}
            <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
          </Link>

          <Link to="/ai-doctor" className={`${btn('secondary')} inline-flex items-center gap-2`}>{c.ctaDoctor}</Link>
        </div>
      </section>

      <p className="mt-10 border-t border-line pt-5 text-[13px] text-muted">{c.academic}</p>
    </article>
  );
};

export default About;
