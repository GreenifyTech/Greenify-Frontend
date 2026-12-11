import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { productApi } from '../../api/productApi';
import { sellerApi } from '../../api/sellerApi';
import { useLang } from '../../context/LangContext';

const empty = {
  name: '',
  name_ar: '',
  description: '',
  description_ar: '',
  price: '',
  discount_price: '',
  stock: '',
  category_id: '',
  image_url: '',
  product_type: 'PLANT',
};

const SellerProductForm = () => {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { t } = useLang();
  const [form, setForm] = useState(empty);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    productApi
      .getCategories()
      .then((data) => {
        if (alive) setCategories(Array.isArray(data) ? data : data.items || []);
      })
      .catch(() => toast.error(t('seller_load_failed')));

    if (editing) {
      productApi
        .getProduct(id)
        .then((product) => {
          if (!alive) return;
          setForm({
            name: product.name || '',
            name_ar: product.name_ar || '',
            description: product.description || '',
            description_ar: product.description_ar || '',
            price: product.price ?? '',
            discount_price: product.discount_price ?? '',
            stock: product.stock ?? '',
            category_id: product.category_id ?? '',
            image_url: product.image_url || '',
            product_type: product.product_type || 'PLANT',
          });
        })
        .catch(() => toast.error(t('seller_load_failed')))
        .finally(() => {
          if (alive) setLoading(false);
        });
    }
    return () => {
      alive = false;
    };
  }, [editing, id, t]);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.price || !form.category_id) {
      toast.error(t('seller_required'));
      return;
    }
    setSaving(true);
    const data = new FormData();
    data.append('name', form.name.trim());
    if (form.name_ar.trim()) data.append('name_ar', form.name_ar.trim());
    if (form.description.trim()) data.append('description', form.description.trim());
    if (form.description_ar.trim()) data.append('description_ar', form.description_ar.trim());
    data.append('price', form.price);
    if (form.discount_price) data.append('discount_price', form.discount_price);
    data.append('stock', form.stock || '0');
    data.append('category_id', form.category_id);
    if (form.image_url.trim()) data.append('image_url', form.image_url.trim());
    data.append('product_type', form.product_type || 'PLANT');

    try {
      if (editing) {
        await sellerApi.updateProduct(id, data);
      } else {
        await sellerApi.createProduct(data);
      }
      toast.success(t('seller_saved'));
      navigate('/seller/products');
    } catch (error) {
      toast.error(error?.response?.data?.detail || t('seller_save_failed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
        <div className="skeleton h-8 w-40 rounded-lg" aria-hidden="true" />
        <div className="skeleton mt-6 h-96 rounded-2xl" aria-hidden="true" />
      </div>
    );
  }

  const field = 'mt-1 w-full rounded-medium border border-line bg-surface px-3 py-2 text-base sm:text-sm';
  const label = 'text-xs font-semibold text-ink-soft';

  return (
    <div className="mx-auto max-w-3xl px-[clamp(16px,4vw,32px)] py-[clamp(32px,4vw,48px)]">
      <Link to="/seller/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-primary">
        <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
        {t('seller_products')}
      </Link>

      <h1 className="mt-4 text-3xl font-bold">
        {editing ? t('seller_edit_product') : t('seller_add_product')}
      </h1>

      <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-line bg-surface p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>{t('seller_name_en')}</span>
            <input className={field} value={form.name} onChange={update('name')} required dir="ltr" />
          </label>
          <label className="block">
            <span className={label}>{t('seller_name_ar')}</span>
            <input className={field} value={form.name_ar} onChange={update('name_ar')} dir="rtl" />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>{t('seller_desc_en')}</span>
            <textarea className={`${field} min-h-24`} value={form.description} onChange={update('description')} dir="ltr" />
          </label>
          <label className="block">
            <span className={label}>{t('seller_desc_ar')}</span>
            <textarea className={`${field} min-h-24`} value={form.description_ar} onChange={update('description_ar')} dir="rtl" />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className={label}>{t('seller_price')}</span>
            <input className={field} type="number" min="0" step="0.01" value={form.price} onChange={update('price')} required />
          </label>
          <label className="block">
            <span className={label}>{t('seller_discount')}</span>
            <input className={field} type="number" min="0" step="0.01" value={form.discount_price} onChange={update('discount_price')} />
          </label>
          <label className="block">
            <span className={label}>{t('seller_stock')}</span>
            <input className={field} type="number" min="0" step="1" value={form.stock} onChange={update('stock')} />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>{t('seller_category')}</span>
            <select className={field} value={form.category_id} onChange={update('category_id')} required>
              <option value="">{t('seller_pick_category')}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={label}>{t('seller_image_url')}</span>
            <input className={field} value={form.image_url} onChange={update('image_url')} dir="ltr" placeholder="https://" />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {saving && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          {saving ? t('seller_saving') : t('seller_save')}
        </button>
      </form>
    </div>
  );
};

export default SellerProductForm;
