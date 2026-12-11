import { useState, useEffect, useContext } from 'react';
import { 
  User, Phone, MapPin, Mail, Camera, Save, 
  Loader2, ShieldCheck, Globe, ShoppingBag, 
  Flower2, ChevronRight, LogOut, Package,
  Settings, Clock, CreditCard
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { profileApi } from '../api/profileApi';
import { orderApi } from '../api/orderApi';
import { bouquetApi } from '../api/bouquetApi';
import { AuthContext } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { uploadImage } from '../utils/uploadImage';
import { formatPrice } from '../utils/formatCurrency';
import { EGYPT_GOVERNORATES, governorateLabel } from '../constants/egypt';
import { listText } from '../utils/bouquetText';
import SafeImage from '../components/common/SafeImage';

const Profile = () => {
  const { user, setUser, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const { t, lang } = useLang();
  const [activeTab, setActiveTab] = useState('personal'); 
  const [loading, setLoading] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const initialProfileState = {
    full_name: '',
    phone: '',
    address: '',
    city: '',
    governorate: '',
    postal_code: '',
    date_of_birth: '',
    gender: '',
    profile_image: ''
  };

  const [profile, setProfile] = useState(initialProfileState);
  const [orders, setOrders] = useState([]);
  const [bouquets, setBouquets] = useState([]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await profileApi.getMe();
        // Handle potential nulls from backend
        setProfile({
          full_name: data.full_name || '',
          phone: data.phone || '',
          address: data.address || '',
          city: data.city || '',
          governorate: data.governorate || '',
          postal_code: data.postal_code || '',
          date_of_birth: data.date_of_birth || '',
          gender: data.gender || '',
          profile_image: data.profile_image || ''
        });
      } catch (error) {
        console.error("Failed to fetch profile", error);
        toast.error(t('prf_load_failed'));
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    } else if (activeTab === 'bouquets') {
      fetchBouquets();
    }
  }, [activeTab]);

  const fetchOrders = async () => {
    setLoadingData(true);
    try {
      const data = await orderApi.getMyOrders();
      setOrders(data.items || []);
    } catch (error) {
      console.error("Failed to load orders", error);
      toast.error(t('prf_orders_failed'));
    } finally {
      setLoadingData(false);
    }
  };

  const fetchBouquets = async () => {
    setLoadingData(true);
    try {
      const data = await bouquetApi.getMyBouquets();
      setBouquets(data || []);
    } catch (error) {
      console.error("Failed to load bouquets", error);
      toast.error(t('prf_bouquets_failed'));
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const toastId = toast.loading(t('prf_uploading'));
    try {
      const secureUrl = await uploadImage(file);
      setProfile({ ...profile, profile_image: secureUrl });
      // Update immediately if possible or wait for save
      toast.success(t('prf_uploaded'), { id: toastId });
    } catch {
      toast.error(t('prf_avatar_failed'), { id: toastId });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        // These three are NOT NULL in the database. Sending null for an empty
        // phone field made the whole save fail with a server error.
        full_name: profile.full_name?.trim() || '',
        phone: profile.phone?.trim() || '',
        address: profile.address?.trim() || '',
        city: profile.city?.trim() || null,
        governorate: profile.governorate || null,
        postal_code: profile.postal_code?.trim() || null,
        date_of_birth: profile.date_of_birth || null,
        gender: profile.gender || null,
        profile_image: profile.profile_image || null
      };

      const updated = await profileApi.updateMe(payload);
      setUser({ ...user, ...updated });
      setProfile({ ...profile, ...updated });
      setIsEditing(false);
      toast.success(t('prf_saved'));
    } catch (error) {
      console.error("UPDATE ERROR DETAILS:", error.response?.data || error.message);
      toast.error(error.response?.data?.detail || "Update failed. Please check your data.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-2 flex flex-col items-center justify-center pt-20 transition-colors duration-300">
        <Loader2 size={48} className="animate-spin text-primary mb-4" />
        <p className="text-ink-soft font-bold uppercase tracking-widest text-xs">{t('prf_loading')}</p>
      </div>
    );
  }

  const initials = profile.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase()
    : 'U';

  const menuItems = [
    { id: 'personal', label: t('prf_tab_personal'), icon: <User size={18} /> },
    { id: 'orders', label: t('prf_tab_orders'), icon: <Clock size={18} /> },
    { id: 'bouquets', label: t('prf_tab_bouquets'), icon: <Flower2 size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-surface-2 text-ink transition-colors duration-300 pb-20 antialiased">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TOP HEADER CARD */}
        <div className="bg-surface shadow-sm rounded-3xl p-6 md:p-8 mb-8 border border-line flex flex-col md:flex-row items-center gap-6 md:gap-8 mt-10">
          <div className="relative">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden bg-surface-2 flex items-center justify-center text-primary text-3xl md:text-4xl font-bold border-4 border-white shadow-xl">
              {profile.profile_image ? (
                <SafeImage src={profile.profile_image} alt={profile.full_name} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            {isEditing && (
              <label className="absolute bottom-1 end-1 p-2 bg-emerald-600 text-white rounded-medium cursor-pointer transition-all shadow-lg hover:bg-primary hover:scale-110 focus-within:outline-2 focus-within:outline-offset-2 active:scale-95">
                <Camera size={18} />
                <input type="file" className="sr-only" onChange={handleImageUpload} accept="image/*" />
              </label>
            )}
          </div>
          
          <div className="flex-grow text-center md:text-left">
            <h1 className="text-2xl md:text-3xl font-bold text-ink mb-1">{profile.full_name || t('prf_anonymous')}</h1>
            <p className="text-ink-soft font-medium mb-4">{user?.email}</p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-4 py-1 bg-primary-soft text-primary rounded-full text-[10px] font-bold uppercase tracking-widest border border-line">
                {t('prf_role_customer')}
              </span>
              {user?.is_admin && (
                <span className="px-4 py-1 bg-primary-soft text-primary rounded-full text-[10px] font-bold uppercase tracking-widest border border-line">
                  {t('prf_role_admin')}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex gap-3">
            {!isEditing && (
              <button 
                onClick={() => setIsEditing(true)}
                className="px-6 py-3 bg-emerald-600 text-white rounded-2xl font-bold text-sm flex items-center gap-2 hover:bg-primary transition-all cursor-pointer shadow-lg shadow-emerald-900/20"
              >
                <Settings size={18} /> {t('prf_edit')}
              </button>
            )}
            <button 
              onClick={() => { logout(); navigate('/login'); }}
              className="px-6 py-3 bg-surface-2 text-error rounded-2xl font-bold text-sm flex items-center gap-2 hover:bg-red-100 transition-all cursor-pointer border border-red-100 "
            >
              <LogOut size={18} /> {t('prf_logout')}
            </button>
          </div>
        </div>

        {/* MAIN LAYOUT GRID */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* SIDEBAR */}
          <div className="md:col-span-1 space-y-4">
            <div className="bg-surface rounded-3xl p-4 shadow-sm border border-line ">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all mb-1 cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-primary-soft text-primary shadow-sm border border-line '
                      : 'text-ink-soft hover:bg-surface-2 '
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* CONTENT AREA */}
          <div className="md:col-span-3">
            <div className="bg-surface rounded-[2.5rem] p-6 md:p-12 shadow-sm border border-line min-h-[500px]">
              
              {activeTab === 'personal' && (
                <div className="space-y-10">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-2xl font-serif font-bold text-ink mb-2">{t('prf_personal_title')}</h2>
                      <p className="text-ink-soft text-sm font-medium">{t('prf_personal_sub')}</p>
                    </div>
                  </div>
                  
                  <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* FULL NAME */}
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold text-ink-soft uppercase tracking-widest mb-3 ml-1">{t('prf_full_name')}</label>
                        <div className="relative">
                          {isEditing ? (
                            <input
                              type="text"
                              name="full_name"
                              value={profile.full_name}
                              onChange={handleChange}
                              className="w-full pl-14 pr-4 py-4 bg-surface-2 border-2 border-line rounded-2xl focus:border-primary outline-none transition-all text-ink font-bold"
                              placeholder={t('prf_full_name_ph')}
                              required
                            />
                          ) : (
                            <p className="w-full pl-14 pr-4 py-4 bg-surface-2/50 border-2 border-transparent rounded-2xl text-ink font-bold">{profile.full_name || t('prf_not_set')}</p>
                          )}
                          <User size={20} className="absolute left-5 top-4.5 text-primary " />
                        </div>
                      </div>

                      {/* PHONE NUMBER */}
                      <div>
                        <label className="block text-[10px] font-bold text-ink-soft uppercase tracking-widest mb-3 ml-1">{t('prf_phone')}</label>
                        <div className="relative">
                          {isEditing ? (
                            <input
                              type="text"
                              name="phone"
                              value={profile.phone}
                              onChange={handleChange}
                              className="w-full pl-14 pr-4 py-4 bg-surface-2 border-2 border-line rounded-2xl focus:border-primary outline-none transition-all text-ink font-bold"
                              placeholder="+20 1..."
                            />
                          ) : (
                            <p className="w-full pl-14 pr-4 py-4 bg-surface-2/50 border-2 border-transparent rounded-2xl text-ink font-bold">{profile.phone || t('prf_not_set')}</p>
                          )}
                          <Phone size={20} className="absolute left-5 top-4.5 text-primary " />
                        </div>
                      </div>

                      {/* EMAIL (Read-only) */}
                      <div>
                        <label className="block text-[10px] font-bold text-ink-soft uppercase tracking-widest mb-3 ml-1">{t('prf_email')}</label>
                        <div className="relative">
                          <p className="w-full pl-14 pr-4 py-4 bg-surface-2 border-2 border-transparent rounded-2xl text-ink-soft font-bold">{user?.email}</p>
                          <Mail size={20} className="absolute left-5 top-4.5 text-ink-soft " />
                        </div>
                      </div>

                      {/* DATE OF BIRTH */}
                      <div>
                        <label className="block text-[10px] font-bold text-ink-soft uppercase tracking-widest mb-3 ml-1">{t('prf_dob')}</label>
                        <div className="relative">
                          {isEditing ? (
                            <input
                              type="date"
                              name="date_of_birth"
                              value={profile.date_of_birth}
                              onChange={handleChange}
                              className="w-full pl-14 pr-4 py-4 bg-surface-2 border-2 border-line rounded-2xl focus:border-primary outline-none transition-all cursor-pointer text-ink font-bold"
                            />
                          ) : (
                            <p className="w-full pl-14 pr-4 py-4 bg-surface-2/50 border-2 border-transparent rounded-2xl text-ink font-bold">{profile.date_of_birth || t('prf_not_set')}</p>
                          )}
                          <Clock size={20} className="absolute left-5 top-4.5 text-primary " />
                        </div>
                      </div>

                      {/* GENDER */}
                      <div>
                        <label className="block text-[10px] font-bold text-ink-soft uppercase tracking-widest mb-3 ml-1">{t('prf_gender')}</label>
                        <div className="relative">
                          {isEditing ? (
                            <select
                              name="gender"
                              value={profile.gender}
                              onChange={handleChange}
                              className="w-full pl-14 pr-4 py-4 bg-surface-2 border-2 border-line rounded-2xl focus:border-primary outline-none transition-all appearance-none cursor-pointer text-ink font-bold"
                            >
                              <option value="">{t('prf_gender_ph')}</option>
                              <option value="male">{t('prf_male')}</option>
                              <option value="female">{t('prf_female')}</option>
                            </select>
                          ) : (
                            <p className="w-full pl-14 pr-4 py-4 bg-surface-2/50 border-2 border-transparent rounded-2xl text-ink font-bold capitalize">{profile.gender || t('prf_not_set')}</p>
                          )}
                          <User size={20} className="absolute left-5 top-4.5 text-primary " />
                        </div>
                      </div>

                      {/* ADDRESS */}
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold text-ink-soft uppercase tracking-widest mb-3 ml-1">{t('prf_address')}</label>
                        <div className="relative">
                          {isEditing ? (
                            <input
                              type="text"
                              name="address"
                              value={profile.address}
                              onChange={handleChange}
                              className="w-full pl-14 pr-4 py-4 bg-surface-2 border-2 border-line rounded-2xl focus:border-primary outline-none transition-all text-ink font-bold"
                              placeholder={t('prf_address_ph')}
                            />
                          ) : (
                            <p className="w-full pl-14 pr-4 py-4 bg-surface-2/50 border-2 border-transparent rounded-2xl text-ink font-bold">{profile.address || t('prf_not_set')}</p>
                          )}
                          <MapPin size={20} className="absolute left-5 top-4.5 text-primary " />
                        </div>
                      </div>

                      {/* GOVERNORATE */}
                      <div>
                        <label className="block text-[10px] font-bold text-ink-soft uppercase tracking-widest mb-3 ml-1">{t('prf_governorate')}</label>
                        <div className="relative">
                          {isEditing ? (
                            <select
                              name="governorate"
                              value={profile.governorate}
                              onChange={handleChange}
                              className="w-full pl-14 pr-4 py-4 bg-surface-2 border-2 border-line rounded-2xl focus:border-primary outline-none transition-all text-ink font-bold"
                            >
                              <option value="">{t('prf_not_set')}</option>
                              {EGYPT_GOVERNORATES.map((gov) => (
                                <option key={gov.value} value={gov.value}>{governorateLabel(gov.value, lang)}</option>
                              ))}
                            </select>
                          ) : (
                            <p className="w-full pl-14 pr-4 py-4 bg-surface-2/50 border-2 border-transparent rounded-2xl text-ink font-bold">
                              {profile.governorate ? governorateLabel(profile.governorate, lang) : t('prf_not_set')}
                            </p>
                          )}
                          <MapPin size={20} className="absolute left-5 top-4.5 text-primary " />
                        </div>
                      </div>

                      {/* CITY */}
                      <div>
                        <label className="block text-[10px] font-bold text-ink-soft uppercase tracking-widest mb-3 ml-1">{t('prf_city')}</label>
                        <div className="relative">
                          {isEditing ? (
                            <input
                              type="text"
                              name="city"
                              value={profile.city}
                              onChange={handleChange}
                              className="w-full pl-14 pr-4 py-4 bg-surface-2 border-2 border-line rounded-2xl focus:border-primary outline-none transition-all text-ink font-bold"
                              placeholder="e.g. Cairo"
                            />
                          ) : (
                            <p className="w-full pl-14 pr-4 py-4 bg-surface-2/50 border-2 border-transparent rounded-2xl text-ink font-bold">{profile.city || t('prf_not_set')}</p>
                          )}
                          <Globe size={20} className="absolute left-5 top-4.5 text-primary " />
                        </div>
                      </div>

                      {/* POSTAL CODE */}
                      <div>
                        <label className="block text-[10px] font-bold text-ink-soft uppercase tracking-widest mb-3 ml-1">{t('prf_postal')}</label>
                        <div className="relative">
                          {isEditing ? (
                            <input
                              type="text"
                              name="postal_code"
                              value={profile.postal_code}
                              onChange={handleChange}
                              className="w-full pl-14 pr-4 py-4 bg-surface-2 border-2 border-line rounded-2xl focus:border-primary outline-none transition-all text-ink font-bold"
                              placeholder="12345"
                            />
                          ) : (
                            <p className="w-full pl-14 pr-4 py-4 bg-surface-2/50 border-2 border-transparent rounded-2xl text-ink font-bold">{profile.postal_code || t('prf_not_set')}</p>
                          )}
                          <CreditCard size={20} className="absolute left-5 top-4.5 text-primary " />
                        </div>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="flex justify-end gap-3 pt-6">
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="min-h-11 rounded-medium px-5 py-3 text-sm font-semibold text-ink-soft hover:bg-surface-2 transition-colors"
                        >
                          {t('prf_cancel')}
                        </button>
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="inline-flex items-center gap-2 rounded-medium bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                        >
                          {isSaving ? <Loader2 size={18} className="animate-spin" /> : <><Save size={18} /> {t('prf_save')}</>}
                        </button>
                      </div>
                    )}
                  </form>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-serif font-bold text-ink mb-2">{t('prf_orders_title')}</h2>
                    <p className="text-ink-soft text-sm font-medium">{t('prf_orders_sub')}</p>
                  </div>
                  
                  {loadingData ? (
                    <div className="flex flex-col items-center justify-center py-20">
                      <Loader2 size={32} className="animate-spin text-primary mb-4" />
                      <p className="text-ink-soft text-xs font-bold uppercase tracking-widest">{t('prf_orders_loading')}</p>
                    </div>
                  ) : orders.length > 0 ? (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <Link 
                          to={`/orders/${order.id}`} 
                          key={order.id}
                          className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-surface-2 border border-line rounded-3xl hover:border-emerald-400 transition-all group shadow-sm"
                        >
                          <div className="flex items-center gap-5 mb-4 sm:mb-0">
                            <div className="w-12 h-12 bg-surface rounded-medium flex items-center justify-center text-primary shadow-sm border border-line ">
                              <Package size={24} />
                            </div>
                            <div>
                              <p className="font-bold text-ink ">Order #{order.id}</p>
                              <p className="text-xs text-ink-soft font-bold uppercase tracking-widest mt-0.5">
                                {new Date(order.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between w-full sm:w-auto gap-8">
                            <div className="text-right">
                              <p className="font-serif font-bold text-ink text-lg">{formatPrice(order.total_amount)}</p>
                              <span className={`text-[10px] font-bold uppercase tracking-widest ${
                                order.status === 'delivered' ? 'text-emerald-500' : 
                                order.status === 'cancelled' ? 'text-red-500' : 'text-amber-500'
                              }`}>
                                {order.status}
                              </span>
                            </div>
                            <ChevronRight size={20} className="text-muted group-hover:text-primary transition-colors" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                      <div className="bg-surface-2 p-8 rounded-full mb-6 border border-line ">
                        <ShoppingBag size={48} className="text-muted " />
                      </div>
                      <h3 className="text-2xl font-bold text-ink mb-2">{t('prf_orders_none')}</h3>
                      <p className="text-ink-soft max-w-xs mb-8 font-medium">{t('prf_orders_none_sub')}</p>
                      <Link to="/products" className="bg-primary text-white px-10 py-3.5 rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-emerald-900/10 active:scale-95">
                        Start Shopping
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'bouquets' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-serif font-bold text-ink mb-2">{t('prf_bouquets_title')}</h2>
                    <p className="text-ink-soft text-sm font-medium">{t('prf_bouquets_sub')}</p>
                  </div>
                  
                  {loadingData ? (
                    <div className="flex flex-col items-center justify-center py-20">
                      <Loader2 size={32} className="animate-spin text-primary mb-4" />
                      <p className="text-ink-soft text-xs font-bold uppercase tracking-widest">{t('prf_bouquets_loading')}</p>
                    </div>
                  ) : bouquets.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {bouquets.map((bouquet) => (
                        <div key={bouquet.id} className="bg-surface-2 border border-line rounded-3xl p-6 hover:shadow-xl transition-all group shadow-sm">
                          <div className="w-full aspect-square bg-surface rounded-2xl flex items-center justify-center mb-6 text-muted overflow-hidden relative border border-line ">
                            <Flower2 size={64} className="group-hover:scale-110 transition-transform duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-deep/50 to-transparent flex items-end p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="text-white text-xs font-bold uppercase tracking-widest">{t('prf_view_design')}</span>
                            </div>
                          </div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h4 className="text-lg font-bold text-ink">Bouquet #{bouquet.id}</h4>
                            <span className="shrink-0 rounded-full border border-line bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold text-primary">
                              {t(`bq_status_${bouquet.status}`)}
                            </span>
                          </div>
                          <p className="text-sm text-ink-soft mb-3" dir="auto">{listText(bouquet.flower_types, lang)}</p>
                          <div className="flex justify-between items-center pt-4 border-t border-line ">
                            <p className="text-xl font-serif font-bold text-primary ">{formatPrice(bouquet.estimated_price)}</p>
                            <span className="text-[10px] font-bold text-ink-soft uppercase tracking-widest">
                              {bouquet.total_quantity} {t('bq_stems')}
                            </span>
                          </div>
                          {bouquet.admin_note && (
                            <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
                              <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">{t('bq_note_title')}</p>
                              <p className="text-sm text-ink whitespace-pre-line" dir="auto">{bouquet.admin_note}</p>
                              {bouquet.admin_replied_at && (
                                <p className="mt-2 text-[11px] text-ink-soft" dir="auto">
                                  {new Date(bouquet.admin_replied_at).toLocaleString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                      <div className="bg-surface-2 p-8 rounded-full mb-6 border border-line ">
                        <Flower2 size={48} className="text-muted " />
                      </div>
                      <h3 className="text-2xl font-bold text-ink mb-2">{t('prf_bouquets_none')}</h3>
                      <p className="text-ink-soft max-w-xs mb-8 font-medium">{t('prf_bouquets_none_sub')}</p>
                      <Link to="/bouquets" className="bg-primary text-white px-10 py-3.5 rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-emerald-900/10 active:scale-95">
                        Build a Bouquet
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
