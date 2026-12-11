import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { adminApi } from '../../api/adminApi';
import { useLang } from '../../context/LangContext';
import { formatPrice } from '../../utils/formatCurrency';
import { btn } from '../../components/ui/button';
import { LAB } from '../../components/ui/type';

/* One order, opened from the admin list.

   The list used to link to the customer's own order page, which answers "order
   not found" for anyone who did not place the order, so every order looked
   broken. This screen reads the admin route instead and shows whose order it is. */

const AdminOrderDetail = () => {

  const { id } = useParams();
  const { t, lang } = useLang();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    adminApi
      .getOrder(id)
      .then((data) => {
        if (alive) setOrder(data);
      })
      .catch(() => {

        if (alive) setFailed(true);
        toast.error(t('order_not_found'));

      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [id, t]);

  const back = (
    <Link to="/admin/orders" className={`${btn('secondary', 'small')} inline-flex`}>
      <ArrowLeft size={14} className="rtl:rotate-180" aria-hidden="true" />
      {t('admin_orders')}

    </Link>
  );

  if (loading) {
    return (
      <div className="flex items-center gap-2 p-6 text-muted">
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
        {t('loading')}
      </div>
    );
  }

  if (failed || !order) {
    return (
      <div className="space-y-4 p-6">
        {back}

        <p className="text-ink">{t('order_not_found')}</p>
      </div>
    );

  }

  const customer = order.customer || {};
  const rows = order.items || [];

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-bold text-ink">{t('order')} #{order.id}</h1>
        {back}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="border border-line bg-surface p-4">
          <h2 className={`${LAB} mb-2`}>{t('adm_customer')}</h2>
          <p className="text-[15px] font-semibold text-ink" dir="auto">{customer.full_name || order.contact_name || '—'}</p>

          {customer.email && <p className="text-[13px] text-muted" dir="ltr">{customer.email}</p>}
          {(order.contact_phone || customer.phone) && (
            <p className="text-[13px] text-muted" dir="ltr">{order.contact_phone || customer.phone}</p>
          )}
        </section>

        <section className="border border-line bg-surface p-4">
          <h2 className={`${LAB} mb-2`}>{t('adm_status')}</h2>
          {/* The API speaks in enum values. They are read here through the same
              keys the customer's own order page uses, so an Arabic admin screen
              never shows "pending · pending" or "cash_on_delivery". The two

              lines say different things on purpose: the order's state, then how
              it is being paid for and whether that money has arrived. */}
          <p className="text-[15px] text-ink">{t(`status_${order.status}`) || order.status}</p>
          <p className="text-[13px] text-muted">
            {t(order.payment_method) || order.payment_method}

            {' · '}
            {order.payment_status === 'paid' ? t('adm_paid') : t('adm_not_paid')}
          </p>
        </section>

        <section className="border border-line bg-surface p-4">
          <h2 className={`${LAB} mb-2`}>{t('adm_ship_to')}</h2>
          <p className="text-[13px] text-ink" dir="auto">{order.shipping_address}</p>
          {order.shipping_governorate && <p className="text-[13px] text-muted" dir="auto">{order.shipping_governorate}</p>}
          {order.shipping_fee != null && (

            <p className="text-[13px] text-muted">{t('shipping_fee')}: {formatPrice(order.shipping_fee, lang)}</p>
          )}
        </section>
      </div>

      <section className="overflow-x-auto border border-line bg-surface">

        <table className="w-full text-start text-[14px]">
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="p-3 text-start">{t('item')}</th>
              <th className="p-3 text-start">{t('quantity')}</th>
              <th className="p-3 text-start">{t('price')}</th>
              <th className="p-3 text-start">{t('subtotal')}</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((line) => (
              <tr key={line.id} className="border-b border-line/60">
                <td className="p-3 text-ink" dir="auto">{lang === 'ar' ? line.item_name_ar || line.item_name : line.item_name}</td>
                <td className="p-3 text-ink">{line.quantity}</td>
                <td className="p-3 text-ink">{formatPrice(line.unit_price, lang)}</td>
                <td className="p-3 text-ink">{formatPrice(line.subtotal, lang)}</td>

              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="p-3 font-semibold text-ink" colSpan={3}>{t('total')}</td>
              <td className="p-3 font-semibold text-ink">{formatPrice(order.total_amount, lang)}</td>
            </tr>

          </tfoot>
        </table>
      </section>
    </div>
  );
};

export default AdminOrderDetail;
