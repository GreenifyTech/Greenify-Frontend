import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { shippingApi } from '../api/shippingApi';
import { useLang } from '../context/LangContext';
import { governorateLabel } from '../constants/egypt';

/* Everything on this page is either read from the terms the admin has set or
   says plainly that they are not set yet. Nothing here is a default. */
const COPY = {
  en: {
    kicker: 'Shipping',
    title: 'How delivery works',
    intro: 'What the shop charges for delivery, how long it takes and where it delivers. These come from the shop settings.',
    pendingTitle: 'The shipping terms are being finalised',
    pending: 'The fee, the free-delivery threshold, the delivery time and the list of governorates have not been published yet. Until they are, an order is placed with its shipping marked "to be confirmed" and no delivery fee is added.',
    payTitle: 'Payment',
    pay: 'Payment is cash on delivery. The site does not take card payments.',
    feeTitle: 'Delivery fee',
    fee: (n) => `${n} EGP per order.`,
    free: (n) => `Delivery is free on orders of ${n} EGP or more.`,
    noFree: 'There is no free-delivery threshold.',
    timeTitle: 'Delivery time',
    days: (a, b) => (a === b ? `${a} working days.` : `${a} to ${b} working days.`),
    whereTitle: 'Where we deliver',
    contact: 'A question about a delivery?',
    contactLink: 'Contact us',
  },
  ar: {
    kicker: 'الشحن',
    title: 'كيف يعمل التوصيل',
    intro: 'ما يحسبه المتجر مقابل التوصيل، وكم يستغرق، وإلى أين يصل. هذه القيم تأتي من إعدادات المتجر.',
    pendingTitle: 'شروط الشحن قيد الإعداد',
    pending: 'لم تُنشر بعد قيمة رسوم التوصيل، ولا حدّ التوصيل المجاني، ولا مدة التوصيل، ولا قائمة المحافظات. إلى أن تُنشر، يُسجَّل الطلب وشحنه مكتوب عليه «يُحدَّد لاحقاً» ولا تُضاف أي رسوم توصيل.',
    payTitle: 'الدفع',
    pay: 'الدفع عند الاستلام. الموقع لا يقبل الدفع بالبطاقة.',
    feeTitle: 'رسوم التوصيل',
    fee: (n) => `${n} جنيهاً للطلب الواحد.`,
    free: (n) => `التوصيل مجاني للطلبات التي تبلغ ${n} جنيهاً أو أكثر.`,
    noFree: 'لا يوجد حدّ للتوصيل المجاني.',
    timeTitle: 'مدة التوصيل',
    days: (a, b) => (a === b ? `${a} أيام عمل.` : `من ${a} إلى ${b} أيام عمل.`),
    whereTitle: 'أين نوصّل',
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

  return (
    <article className="mx-auto max-w-[1200px] px-5 py-12 sm:px-6 lg:px-8">
      <p className="lab">{c.kicker}</p>
      <h1 className="display-l mt-4 max-w-[18ch]">{c.title}</h1>
      <p className="mt-5 max-w-[42rem] text-[17px] leading-[1.7] text-muted">{c.intro}</p>

      <div className="legal mt-4">
        {!terms && !failed && <p className="text-muted" aria-live="polite">…</p>}
        {(failed || (terms && !configured)) && (
          <section>
            <h2>{c.pendingTitle}</h2>
            <p>{c.pending}</p>
          </section>
        )}
        <section>
          <h2>{c.payTitle}</h2>
          <p>{c.pay}</p>
        </section>
        {configured && (
          <>
            <section>
              <h2>{c.feeTitle}</h2>
              <p>{c.fee(terms.fee)}</p>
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
        <section>
          <p>{c.contact} <Link to="/support" className="underline">{c.contactLink}</Link></p>
        </section>
      </div>
    </article>
  );
};

export default Shipping;
