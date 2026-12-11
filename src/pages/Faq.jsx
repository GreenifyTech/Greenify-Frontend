import { Link } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import { LAB, display } from '../components/ui/type';

/* Every answer states something the site actually does today, or sends the
   reader to Contact us. Nothing here promises a delivery time, a return or a
   refund the shop has not published. */
const FAQ = {
  en: {
    kicker: 'Questions',
    title: 'Frequently asked questions',
    intro: 'Short answers about how the shop works. If yours is not here, ask us.',
    contact: 'Still not sure?',
    contactLink: 'Contact us',
    items: [
      { q: 'What is Greenify?', a: 'A graduation project by students at Helwan National University: a marketplace for plants, seeds and care supplies from Egyptian nurseries, with a plant doctor.' },
      { q: 'How do I pay?', a: 'Cash on delivery. The site takes no card payments and stores no card data.' },
      { q: 'Do I need an account to order?', a: 'Yes. You can browse and read care tips without one, but the cart and checkout need you to sign in.' },
      { q: 'How much is delivery and how long does it take?', a: 'That is on the shipping page, which shows the shop\'s current terms.', link: '/shipping', linkLabel: 'Shipping' },
      { q: 'Where do I see my order?', a: 'Sign in and open your orders. Each order shows its items, its total and its current status.', link: '/orders', linkLabel: 'My orders' },
      { q: 'Who sells the plants?', a: 'Independent nurseries. Each product shows the nursery that lists it.' },
      { q: 'Can the plant doctor diagnose my plant?', a: 'It gives general guidance for houseplants in Egypt, not a guarantee. For any spray or feed, the label on the product is the authority on the amount and how to mix it.' },
      { q: 'I forgot my password.', a: 'Use "Forgot password" on the sign-in page. If the shop cannot send email at the moment, the page says so and you can contact us instead.' },
      { q: 'What about returns, refunds or a damaged plant?', a: 'A plant that arrives damaged or is not what you ordered is replaced or refunded if you tell us within 48 hours of delivery, with a photo of the plant as it arrived. Unused pots, soil and medicines can be returned in their packaging within 14 days. The full policy is in the', link: '/terms', linkLabel: 'Terms' },
    ],
  },
  ar: {
    kicker: 'أسئلة',
    title: 'الأسئلة الشائعة',
    intro: 'إجابات قصيرة عن طريقة عمل المتجر. إن لم تجد سؤالك هنا، اسألنا.',
    contact: 'ما زلت غير متأكد؟',
    contactLink: 'تواصل معنا',

    items: [
      { q: 'ما هو جرينيفاي؟', a: 'مشروع تخرّج لطلاب جامعة حلوان الوطنية: سوق للنباتات والبذور ومستلزمات العناية من مشاتل مصرية، مع طبيب للنباتات.' },
      { q: 'كيف أدفع؟', a: 'الدفع عند الاستلام. الموقع لا يقبل الدفع بالبطاقة ولا يحفظ بيانات أي بطاقة.' },
      { q: 'هل أحتاج حساباً لأطلب؟', a: 'نعم. يمكنك التصفح وقراءة نصائح العناية بدونه، لكن السلة وإتمام الطلب يحتاجان تسجيل الدخول.' },
      { q: 'كم تبلغ رسوم التوصيل وكم يستغرق؟', a: 'هذا في صفحة الشحن، وهي تعرض شروط المتجر الحالية.', link: '/shipping', linkLabel: 'الشحن' },
      { q: 'أين أرى طلبي؟', a: 'سجّل الدخول وافتح طلباتك. كل طلب يعرض أصنافه وإجماليه وحالته الحالية.', link: '/orders', linkLabel: 'طلباتي' },
      { q: 'من يبيع النباتات؟', a: 'مشاتل مستقلة. كل منتج يعرض اسم المشتل الذي يبيعه.' },
      { q: 'هل يستطيع طبيب النباتات تشخيص نباتي؟', a: 'يقدّم إرشاداً عاماً لنباتات المنزل في مصر وليس ضماناً. وأي رش أو سماد، فالملصق على المنتج هو المرجع في الكمية وطريقة الخلط.' },
      { q: 'نسيت كلمة المرور.', a: 'استخدم «نسيت كلمة المرور» في صفحة الدخول. وإن تعذّر على المتجر إرسال البريد حالياً فستقول لك الصفحة ذلك ويمكنك التواصل معنا.' },
      { q: 'ماذا عن الإرجاع أو الاسترداد أو نبات وصل تالفاً؟', a: 'النبات الذي يصل تالفًا أو مختلفًا عمّا طلبته يُستبدل أو يُردّ ثمنه إذا أبلغتنا خلال 48 ساعة من الاستلام مع صورة للنبات كما وصل. والأصص والتربة والمستحضرات غير المستعملة يمكن إرجاعها بعبوتها خلال 14 يومًا. السياسة كاملة في', link: '/terms', linkLabel: 'الشروط' },
    ],
  },
};

const Faq = () => {
  const { lang } = useLang();
  const c = FAQ[lang === 'ar' ? 'ar' : 'en'];
  return (
    <article className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,32px)] py-[clamp(24px,4vw,48px)]">
      <p className={LAB}>{c.kicker}</p>
      <h1 className={`${display('l')} mt-4 max-w-[18ch]`}>{c.title}</h1>
      <p className="mt-5 max-w-[42rem] text-[17px] leading-[1.7] text-muted">{c.intro}</p>

      <div className="mt-8 max-w-[46rem] divide-y divide-line border-y border-line">
        {c.items.map((item) => (
          <details key={item.q} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[18px] font-semibold text-ink">
              <span dir="auto">{item.q}</span>
              <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-[16px] leading-[1.7] text-muted" dir="auto">
              {item.a}{' '}

              {item.link && <Link to={item.link} className="underline">{item.linkLabel}</Link>}
            </p>
          </details>
        ))}
      </div>
      <p className="mt-8 text-muted">{c.contact} <Link to="/support" className="underline">{c.contactLink}</Link></p>
    </article>
  );
};

export default Faq;
