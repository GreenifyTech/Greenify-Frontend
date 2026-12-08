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

const FLOWER_TYPES = [
  { id: 'rose', name: 'Rose', price: 5, icon: '🌹' },
  { id: 'lily', name: 'Lily', price: 7, icon: '🌺' },
  { id: 'tulip', name: 'Tulip', price: 4, icon: '🌷' },
  { id: 'sunflower', name: 'Sunflower', price: 6, icon: '🌻' },
  { id: 'orchid', name: 'Orchid', price: 12, icon: '🌸' },
  { id: 'daisy', name: 'Daisy', price: 3, icon: '🌼' },
];

const COLORS = [
  { id: 'red', name: 'Red', hex: '#EF4444', class: 'bg-page0' },
  { id: 'white', name: 'White', hex: '#FFFFFF', class: 'bg-surface border-field' },
  { id: 'pink', name: 'Pink', hex: '#F472B6', class: 'bg-pink-400' },
  { id: 'yellow', name: 'Yellow', hex: '#FACC15', class: 'bg-yellow-400' },
  { id: 'purple', name: 'Purple', hex: '#A855F7', class: 'bg-purple-500' },
  { id: 'blue', name: 'Blue', hex: '#3B82F6', class: 'bg-blue-500' },
];

const BouquetBuilder = () => {
  const { user } = useContext(AuthContext);
  const [selectedFlowers, setSelectedFlowers] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [referencePreview, setReferencePreview] = useState('');
  const [isUploadingReference, setIsUploadingReference] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [savedBouquets, setSavedBouquets] = useState([]);
  const [isLoadingBouquets, setIsLoadingBouquets] = useState(true);

  useEffect(() => {
    fetchSavedBouquets();
  }, []);

  const handleReference = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Choose an image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('That image is larger than 2 MB.');
      return;
    }
    setReferencePreview(URL.createObjectURL(file));
    setIsUploadingReference(true);
    try {
      const { url } = await bouquetApi.uploadReference(file);
      setReferenceUrl(url);
      toast.success('Reference photo added.');
    } catch (error) {
      setReferenceUrl('');
      setReferencePreview('');
      toast.error(error?.response?.data?.detail || 'Could not upload that photo. Try again.');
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
      toast.error("Maximum 6 flower types per bouquet.");
    }
  };

  const toggleColor = (colorId) => {
    if (selectedColors.includes(colorId)) {
      setSelectedColors(selectedColors.filter(c => c !== colorId));
    } else if (selectedColors.length < 3) {
      setSelectedColors([...selectedColors, colorId]);
    } else {
      toast.error("Limit: 3 colors per palette.");
    }
  };


  const handleSubmit = async () => {
    if (selectedFlowers.length === 0) {
      toast.error("Please select at least one flower type");
      return;
    }
    if (selectedColors.length === 0) {
      toast.error("Please select at least one color");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: `Botanical Creation (${selectedFlowers.map(f => f.name).join(', ')})`,
        flower_types: selectedFlowers.map(f => f.name),
        colors: selectedColors,
        total_quantity: quantity,
        notes: notes,
        reference_image_url: referenceUrl || undefined,
        shipping_address: user?.address || 'Default Address',
        phone: user?.phone || '0000000000',
        payment_method: 'cash_on_delivery'
      };
      
      await bouquetApi.createBouquet(payload);
      toast.success("Bouquet saved successfully!", { icon: '🌿' });
      setSelectedFlowers([]);
      setSelectedColors([]);
      setQuantity(1);
      setNotes('');
      fetchSavedBouquets();
    } catch (error) {
      console.error("Failed to save bouquet", error);
      toast.error("Failed to save bouquet. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await bouquetApi.deleteBouquet(id);
      toast.success("Bouquet removed", { icon: '🗑️' });
      fetchSavedBouquets();
    } catch {
      toast.error("Failed to delete bouquet");
    }
  };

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
      .then((r) => alive && setEstimate(Number(r.total)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [selectedFlowers, quantity]);

  return (
    <div dir="ltr" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16 w-full flex-grow bg-page text-left text-ink transition-all duration-300 antialiased">
      <div className="mb-12 md:mb-16 text-center lg:text-left">
        <h1 className="text-3xl md:text-5xl font-display font-bold text-ink flex items-center justify-center lg:justify-start gap-4 mb-3">
          <Sparkles className="text-brand animate-pulse" size={40} /> Bouquet Builder
        </h1>
        <p className="text-muted text-sm md:text-lg font-medium max-w-2xl">Design your arrangement: pick the species, the colours and the stem count. The florist builds exactly what you describe.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-16 items-start">
        {/* LEFT COLUMN: BUILDER FORM */}
        <div className="lg:col-span-2 space-y-8 md:space-y-12">
          {/* Flower Selection - Step 1: Icon Grid */}
          <section className="tagcard p-8 md:p-12">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <span className="num">01</span>
                <h3 className="text-2xl font-display font-bold text-ink">Select Species</h3>
              </div>
              <Info size={20} className="text-muted hover:text-brand transition-colors cursor-help" />
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6">
              {FLOWER_TYPES.map((flower) => {
                const isSelected = selectedFlowers.find(f => f.id === flower.id);
                return (
                  <button
                    key={flower.id}
                    onClick={() => toggleFlower(flower)}
                    className={`p-6 md:p-8 rounded-[6px] border-2 transition-all flex flex-col items-center gap-3 cursor-pointer relative ${
                      isSelected 
                        ? 'border-brand bg-page text-brand   ring-2 ring-brand/20 scale-[1.02]' 
                        : 'border-line bg-page text-muted hover:border-emerald-200 hover:bg-surface '
                    }`}
                  >
                    <span className="text-5xl md:text-6xl mb-2 drop- group-active:scale-90 transition-transform">
                      {flower.icon}
                    </span>
                    <span className="font-black text-xs uppercase tracking-[0.2em]">{flower.name}</span>
                    <span className="text-[10px] font-black opacity-40">{formatPrice(flower.price)} / stem</span>
                    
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
              <span className="num">02</span>
              <h3 className="text-2xl font-display font-bold text-ink">Color Palette</h3>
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
                    <div className={`w-16 h-16 md:w-20 md:h-20 rounded-[2px] border-[6px] border-white  transition-all ${color.class} ${
                      isSelected 
                        ? 'ring-4 ring-brand ring-offset-4 scale-110' 
                        : 'scale-100 hover:scale-110'
                    }`}>
                      {isSelected && (
                        <div className="w-full h-full flex items-center justify-center text-on-brand">
                          <CheckIcon colorId={color.id} />
                        </div>
                      )}
                    </div>
                    <span className={`text-[10px] md:text-xs font-black uppercase tracking-[0.2em] transition-colors ${isSelected ? 'text-brand' : 'text-muted group-hover:text-ink'}`}>
                      {color.name}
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
                <span className="num">03</span>
                <h3 className="text-2xl font-display font-bold text-ink">Stem Count</h3>
              </div>
              <div className="flex items-center justify-between bg-page border border-line rounded-[6px] p-3">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-14 h-14 flex items-center justify-center bg-surface rounded-[4px] text-muted hover:text-brand  transition-all active:scale-90 cursor-pointer"
                >
                  <Minus size={24} />
                </button>
                <span className="text-4xl md:text-5xl font-display font-bold text-ink px-6">
                  {quantity}
                </span>
                <button 
                  onClick={() => setQuantity(Math.min(30, quantity + 1))}
                  className="w-14 h-14 flex items-center justify-center bg-surface rounded-[4px] text-muted hover:text-brand  transition-all active:scale-90 cursor-pointer"
                >
                  <Plus size={24} />
                </button>
              </div>
            </section>
           
            <section className="tagcard p-8 md:p-12">
              <div className="flex items-center gap-4 mb-8">
                <span className="num">04</span>
                <h3 className="text-2xl font-display font-bold text-ink">Notes</h3>
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Special requests..."
                className="w-full px-6 py-5 bg-page border border-line rounded-[6px] focus:border-brand focus:bg-surface outline-none transition-all h-32 resize-none text-sm font-medium text-ink"
              />
            </section>

            <section className="tagcard p-8 md:p-12">
              <div className="flex items-center gap-4 mb-4">
                <span className="num">05</span>
                <h3 className="text-2xl font-display font-bold text-ink">Reference Photo</h3>
              </div>
              <p className="text-sm text-muted mb-6">Optional. Upload a photo of an arrangement you like and the florist will match it.</p>
              {referencePreview ? (
                <div className="relative w-full overflow-hidden rounded-[6px] border border-line">
                  <img src={referencePreview} alt="Your reference" className="h-56 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => { setReferenceUrl(''); setReferencePreview(''); }}
                    className="absolute top-3 right-3 rounded-[2px] bg-surface/90 px-3 py-1 text-xs font-semibold text-ink "
                  >
                    Remove
                  </button>
                  {isUploadingReference ? (
                    <span className="absolute bottom-3 left-3 rounded-[2px] bg-surface/90 px-3 py-1 text-xs font-semibold text-ink ">Uploading...</span>
                  ) : null}
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center rounded-[6px] border-2 border-dashed border-field px-6 py-10 text-sm font-semibold text-muted transition-colors hover:border-brand hover:text-brand">
                  <input type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleReference} />
                  {isUploadingReference ? 'Uploading...' : 'Choose a photo'}
                </label>
              )}
            </section>
          </div>
        </div>

        {/* RIGHT COLUMN: STICKY SUMMARY CARD */}
        <aside className="lg:sticky lg:top-24">
          <div className="tagcard p-8 md:p-10">
            <div className="mb-6 rounded-[6px] border border-line bg-page p-6">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted">What you are ordering</p>
              <p dir="ltr" className="mt-3 text-left font-display text-lg font-bold text-ink">
                {selectedFlowers.length ? `${quantity} ${quantity === 1 ? 'stem' : 'stems'}: ${selectedFlowers.map((f) => f.name).join(', ')}` : 'Nothing selected yet'}
              </p>
              <div dir="ltr" className="mt-3 flex flex-wrap items-center gap-2">
                {selectedColors.map((id) => {
                  const colour = COLORS.find((col) => col.id === id);
                  if (!colour) return null;
                  return (
                    <span key={id} className="inline-flex items-center gap-2 rounded-[2px] border border-field bg-surface px-3 py-1 text-xs font-semibold text-ink">
                      <span className="h-3 w-3 rounded-[2px] border border-slate-300" style={{ backgroundColor: colour.hex }} />
                      {colour.name}
                    </span>
                  );
                })}
              </div>
              {referencePreview ? (
                <img src={referencePreview} alt="Your reference" className="mt-4 h-24 w-full rounded-[4px] object-cover" />
              ) : null}
              <p dir="ltr" className="mt-4 text-left text-xs text-muted">This is exactly what the florist receives. An illustration of the arrangement is coming.</p>
            </div>
            
            <h2 className="text-3xl font-display font-bold text-ink mb-6">Your Creation</h2>
            
            <div className="mb-10">
              <div className="pt-8 border-t border-line flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-black text-muted uppercase tracking-[0.3em] mb-2">Total</p>
                  <span className="font-display text-[32px] font-semibold leading-none text-brand whitespace-nowrap">{formatPrice(estimate)}</span>
                </div>
                <div className="w-12 h-12 bg-page rounded-[4px] flex items-center justify-center text-brand mb-1">
                   <ShoppingBag size={24} />
                </div>
              </div>
            </div>
           
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || selectedFlowers.length === 0}
              className="btn w-full"
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  <span>Order Masterpiece</span>
                  <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </aside>
      </div>

      {/* SAVED BOUQUETS GRID */}
      <section className="mt-20 md:mt-32">
        <div className="flex items-center justify-between mb-12 border-b border-line pb-6">
          <h2 className="text-2xl md:text-4xl font-display font-bold text-ink">Floral Archive</h2>
          <span className="text-[10px] font-black text-muted uppercase tracking-widest bg-line px-4 py-2 rounded-[2px]">
            {savedBouquets.length} Saved
          </span>
        </div>
        
        {isLoadingBouquets ? (
          <div className="flex justify-center py-24">
            <Loader2 className="animate-spin text-brand" size={48} />
          </div>
        ) : savedBouquets.length === 0 ? (
          <div className="text-center py-32 bg-surface rounded-[6px] border-2 border-dashed border-line ">
            <div className="w-20 h-20 bg-page rounded-[2px] flex items-center justify-center mx-auto mb-6 text-line">
              <Flower2 size={40} />
            </div>
            <p className="text-muted italic text-sm font-bold uppercase tracking-widest">No saved creations.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {savedBouquets.map((bouquet) => (
              <div key={bouquet.id} className="bg-surface rounded-[6px] p-8  border border-line   transition-all group relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-14 h-14 bg-page rounded-[4px] flex items-center justify-center text-brand border border-line/50 ">
                    <Flower2 size={28} />
                  </div>
                  <button 
                    onClick={() => handleDelete(bouquet.id)}
                    className="p-3 text-muted hover:text-error hover:bg-page rounded-[4px] transition-all cursor-pointer active:scale-90"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                
                <h3 className="font-display font-bold text-ink mb-4 truncate text-xl" title={bouquet.name}>{bouquet.name}</h3>
                
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted text-[10px] font-black uppercase tracking-widest">Stem Count</span>
                    <span className="font-bold text-ink bg-page px-3 py-1 rounded-lg">{bouquet.total_quantity}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted text-[10px] font-black uppercase tracking-widest">Valuation</span>
                    <span className="font-display font-bold text-brand text-lg">{formatPrice(bouquet.estimated_price)}</span>
                  </div>
                </div>
                
                <Link 
                  to="/cart" 
                  className="w-full py-4 rounded-[4px] bg-brand text-on-brand text-sm font-bold flex items-center justify-center gap-3 hover:bg-ink transition-all   active:scale-95"
                >
                  Place Order <ArrowRight size={18} />
                </Link>
                
                <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-page/30 rounded-[2px] blur-2xl group-hover:bg-line/40 transition-all"></div>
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
