import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { shippingApi } from '../api/shippingApi';
import { useLang } from '../context/LangContext';
import { governorateLabel } from '../constants/egypt';
import { LAB, display } from '../components/ui/type';

/* Everything on this page is either read from the terms the admin has set or
   says plainly that they are not set yet. Nothing here is a default. */
/* Western digits with a thousands separator in both languages, so a figure on
   this page reads the same as the same figure on the Terms page. */
const money = (n) => Number(n).toLocaleString('en-US');

const COPY = {
  en: {
    kicker: 'Shipping',
    title: 'How delivery works',
    intro: 'What the shop charges for delivery, how long it takes and where it delivers.',
    payTitle: 'Payment',
    pay: 'Payment is cash on delivery. The card form on the checkout is a demonstration: nothing is charged, and no card details leave the page.',
    feeTitle: 'Delivery fee',
    feeIntro: 'Delivery is charged by governorate:',
    feeRow: (where, n) => `${where}: ${money(n)} EGP per order.`,
    fee: (n) => `${money(n)} EGP per order.`,
    free: (n) => `Delivery is free on orders of ${money(n)} EGP or more.`,
    noFree: 'There is no free-delivery threshold.',
    timeTitle: 'Delivery time',
    days: (a, b) =>
      a === b
        ? `${a} working days from the day the order is confirmed.`
        : `${a} to ${b} working days from the day the order is confirmed.`,
    whereTitle: 'Where we deliver',

    wrongTitle: 'If something is wrong',
    wrong: 'A plant that arrives damaged or is not what you ordered is replaced or refunded. The full policy is in the',
    wrongLink: 'Terms',
    contact: 'A question about a delivery?',
    contactLink: 'Contact us',
  },
  ar: {
    kicker: 'الشحن',
    title: 'كيف يعمل التوصيل',
    intro: 'ما يحسبه المتجر مقابل التوصيل، وكم يستغرق، وإلى أين يصل.',
    payTitle: 'الدفع',
    pay: 'الدفع عند الاستلام. فورم البطاقة في صفحة الطلب للعرض فقط: ما فيش أي مبلغ بيتخصم، وبيانات البطاقة ما بتخرجش من الصفحة.',
    feeTitle: 'رسوم التوصيل',
    feeIntro: 'التوصيل بيتحسب حسب المحافظة:',
    feeRow: (where, n) => `${where}: ${money(n)} جنيه للطلب الواحد.`,
    fee: (n) => `${money(n)} جنيه للطلب الواحد.`,
    free: (n) => `التوصيل مجاني للطلبات التي تبلغ ${money(n)} جنيه أو أكثر.`,
    noFree: 'لا يوجد حدّ للتوصيل المجاني.',
    timeTitle: 'مدة التوصيل',
    days: (a, b) =>
      a === b
        ? `${a} أيام عمل من يوم تأكيد الطلب.`
        : `من ${a} إلى ${b} أيام عمل من يوم تأكيد الطلب.`,
    whereTitle: 'أين نوصّل',
    wrongTitle: 'لو في مشكلة',
    wrong: 'النبات الذي يصل تالفًا أو مختلفًا عمّا طلبته يُستبدل أو يُردّ ثمنه. السياسة كاملة في',
    wrongLink: 'صفحة الشروط',
    contact: 'لديك سؤال عن توصيل؟',
    contactLink: 'تواصل معنا',
  },
};

const Shipping = () => {
  const { lang } = useLang();
  const c = COPY[lang === 'ar' ? 'ar' : 'en'];
  const [terms, setTerms] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    shippingApi.get().then((data) => alive && setTerms(data)).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, []);

  const configured = terms && terms.configured;
  // The per-governorate tiers the checkout actually charges, not one flat number.
  const rates = (terms && terms.rates) || [];

  return (
    <article className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,32px)] py-[clamp(24px,4vw,48px)]">
      <p className={LAB}>{c.kicker}</p>
      <h1 className={`${display('l')} mt-4 max-w-[18ch]`}>{c.title}</h1>
      <p className="mt-5 max-w-[42rem] text-[17px] leading-[1.7] text-muted">{c.intro}</p>

      <div className="legal mt-4">
        <section>
          <h2>{c.payTitle}</h2>
          <p>{c.pay}</p>
        </section>
        {configured && (
          <>
            <section>
              <h2>{c.feeTitle}</h2>
              {rates.length > 0 ? (

                <>
                  <p>{c.feeIntro}</p>
                  <ul>
                    {rates.map((rate) => (
                      <li key={rate.fee}>
                        {c.feeRow(
                          rate.governorates.map((g) => governorateLabel(g, lang)).join(lang === 'ar' ? '، ' : ', '),
                          rate.fee,
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              ) : terms.fee != null ? (
                <p>{c.fee(terms.fee)}</p>
              ) : null}
              <p>{terms.free_over != null ? c.free(terms.free_over) : c.noFree}</p>
            </section>
            <section>
              <h2>{c.timeTitle}</h2>
              <p>{c.days(terms.days_min, terms.days_max)}</p>
            </section>
            <section>
              <h2>{c.whereTitle}</h2>
              <p>{terms.governorates.map((g) => governorateLabel(g, lang)).join(lang === 'ar' ? '، ' : ', ')}</p>
            </section>
          </>
        )}
        {!terms && !failed && <p className="text-muted" aria-live="polite">…</p>}
        <section>
          <h2>{c.wrongTitle}</h2>
          <p>

            {c.wrong} <Link to="/terms" className="underline">{c.wrongLink}</Link>
          </p>
        </section>
        <section>
          <p>{c.contact} <Link to="/support" className="underline">{c.contactLink}</Link></p>
        </section>
      </div>
    </article>
  );
};

export default Shipping;
