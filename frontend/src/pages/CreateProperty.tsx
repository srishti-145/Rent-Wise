import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, ArrowLeft, Home, MapPin, 
  IndianRupee, Shield, Info, CheckCircle,
  Wifi, Car, Wind, Tv, Coffee, Key, Activity,
  Hammer, Droplets, Sun, Sparkles, Zap
} from 'lucide-react';
import { motion } from 'framer-motion';
import { createProperty } from '../services/api';
import toast from 'react-hot-toast';

const CreateProperty: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyType: 'APARTMENT',
    bhkConfig: '1BHK',
    furnishing: 'Unfurnished',
    areaSqft: '',
    location: {
      address: '',
      city: '',
      pincode: '',
      coordinates: { lat: 28.6139, lng: 77.2090 } 
    },
    monthlyRent: '',
    securityDeposit: '',
    maintenanceCharges: '',
    maintenanceType: 'EXTRA',
    amenities: [] as string[],
    availableFrom: new Date().toISOString().split('T')[0]
  });

  const amenityOptions = [
    { id: 'wifi', label: 'High Speed WiFi', icon: <Wifi size={20} /> },
    { id: 'parking', label: 'Private Parking', icon: <Car size={20} /> },
    { id: 'ac', label: 'Air Conditioning', icon: <Wind size={20} /> },
    { id: 'tv', label: 'Smart TV', icon: <Tv size={20} /> },
    { id: 'power', label: 'Power Backup', icon: <Zap size={20} /> },
    { id: 'security', label: '24/7 Security', icon: <Shield size={20} /> },
    { id: 'gym', label: 'Fitness Center', icon: <Activity size={20} /> },
    { id: 'water', label: '24/7 Water', icon: <Droplets size={20} /> }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev as any)[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAmenityToggle = (id: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(id) 
        ? prev.amenities.filter(a => a !== id)
        : [...prev.amenities, id]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        monthlyRent: Number(formData.monthlyRent),
        securityDeposit: Number(formData.securityDeposit),
        maintenanceCharges: Number(formData.maintenanceCharges),
        areaSqft: Number(formData.areaSqft)
      };

      await createProperty(payload);
      toast.success('Listing published successfully! 🎉');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to list property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen pb-32 pt-28 font-inter">
      <div className="container-custom max-w-4xl px-4">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-primary transition-all mb-12 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Dashboard
        </button>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[40px] shadow-2xl shadow-slate-200/50 overflow-hidden border border-slate-100"
        >
          <div className="bg-[#0A1A12] p-16 text-white relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 scale-150">
                <Sparkles size={160} />
             </div>
             <div className="relative z-10 space-y-4">
                <span className="bg-secondary text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">Global Marketplace</span>
                <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-none">List Your Home</h1>
                <p className="text-white/50 font-medium text-lg">Broadcast your property to thousands of high-intent tenants.</p>
             </div>
          </div>

          <form onSubmit={handleSubmit} className="p-16 space-y-16">
            {/* Section 1: Soul of the Home */}
            <div className="space-y-10">
               <div className="flex items-center gap-4">
                  <div className="w-1.5 h-10 bg-primary rounded-full"></div>
                  <h3 className="text-2xl font-black text-slate-900">Soul of the Home</h3>
               </div>
               
               <div className="space-y-8">
                  <InputField label="Listing Identity" name="title" value={formData.title} onChange={handleInputChange} placeholder="e.g. Minimalist Heaven in South Bangalore" required />
                  <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">Narrative</label>
                     <textarea 
                        required name="description" value={formData.description} onChange={handleInputChange}
                        rows={5} placeholder="Describe the energy of the home, landmarks, and preferred tenants..."
                        className="w-full px-8 py-5 bg-slate-50 border-none rounded-3xl focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-300"
                     />
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <SelectField label="Architecture" name="bhkConfig" value={formData.bhkConfig} onChange={handleInputChange}>
                     <option value="1RK">1 RK</option>
                     <option value="1BHK">1 BHK</option>
                     <option value="2BHK">2 BHK</option>
                     <option value="3BHK">3 BHK</option>
                     <option value="4BHK+">Penthouse / 4BHK+</option>
                  </SelectField>
                  <SelectField label="Vibe" name="furnishing" value={formData.furnishing} onChange={handleInputChange}>
                     <option value="Unfurnished">Unfurnished</option>
                     <option value="Semi-furnished">Semi-furnished</option>
                     <option value="Fully furnished">Fully furnished</option>
                  </SelectField>
                  <InputField label="Dimensions (SQFT)" name="areaSqft" value={formData.areaSqft} onChange={handleInputChange} placeholder="1200" type="number" required />
               </div>
            </div>

            {/* Section 2: Precise Geo-Location */}
            <div className="space-y-10">
               <div className="flex items-center gap-4">
                  <div className="w-1.5 h-10 bg-secondary rounded-full"></div>
                  <h3 className="text-2xl font-black text-slate-900">Geo-Location</h3>
               </div>
               <div className="space-y-8">
                  <InputField label="Building & Street" name="location.address" value={formData.location.address} onChange={handleInputChange} placeholder="Floor 12, Sky Deck Towers" required />
                  <div className="grid grid-cols-2 gap-8">
                     <InputField label="City Hub" name="location.city" value={formData.location.city} onChange={handleInputChange} placeholder="Bangalore" required />
                     <InputField label="Pincode" name="location.pincode" value={formData.location.pincode} onChange={handleInputChange} placeholder="560102" required />
                  </div>
               </div>
            </div>

            {/* Section 3: Financial Structure */}
            <div className="space-y-10">
               <div className="flex items-center gap-4">
                  <div className="w-1.5 h-10 bg-blue-500 rounded-full"></div>
                  <h3 className="text-2xl font-black text-slate-900">Financial Structure</h3>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <InputField label="Monthly Value (₹)" name="monthlyRent" value={formData.monthlyRent} onChange={handleInputChange} placeholder="45000" type="number" required />
                  <InputField label="Security Bond (₹)" name="securityDeposit" value={formData.securityDeposit} onChange={handleInputChange} placeholder="90000" type="number" required />
                  <InputField label="Live From" name="availableFrom" value={formData.availableFrom} onChange={handleInputChange} type="date" required />
               </div>
            </div>

            {/* Section 4: Modern Comforts */}
            <div className="space-y-10">
               <div className="flex items-center gap-4">
                  <div className="w-1.5 h-10 bg-green-500 rounded-full"></div>
                  <h3 className="text-2xl font-black text-slate-900">Modern Comforts</h3>
               </div>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {amenityOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleAmenityToggle(opt.id)}
                      className={`flex flex-col items-center justify-center gap-4 p-8 rounded-[32px] border-2 transition-all group ${
                        formData.amenities.includes(opt.id)
                          ? 'bg-primary/5 border-primary text-primary shadow-2xl shadow-primary/5'
                          : 'bg-white border-slate-100 text-slate-300 grayscale hover:grayscale-0 hover:border-slate-200'
                      }`}
                    >
                      <div className={`transition-transform duration-500 ${formData.amenities.includes(opt.id) ? 'scale-125' : 'group-hover:scale-110'}`}>{opt.icon}</div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-center leading-tight">{opt.label}</span>
                    </button>
                  ))}
               </div>
            </div>

            <div className="pt-16 border-t border-slate-100">
               <button 
                  disabled={loading}
                  type="submit" 
                  className="w-full py-6 bg-primary text-white text-xl font-black rounded-[24px] shadow-2xl shadow-primary/30 hover:shadow-primary/40 active:scale-95 transition-all flex items-center justify-center gap-4 disabled:opacity-50"
               >
                  {loading ? (
                    <>
                      <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                      Publishing to Marketplace...
                    </>
                  ) : (
                    <>
                      <PlusCircle size={24} /> Broadcast Listing
                    </>
                  )}
               </button>
               <p className="text-center text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-8">
                  Listing your property activates our AI-Powered Tenant Matching Engine.
               </p>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

const InputField = ({ label, ...props }: any) => (
  <div className="space-y-2 flex-1">
    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">{label}</label>
    <input 
      {...props}
      className="w-full px-8 py-5 bg-slate-50 border-none rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none transition-all font-black text-slate-900 placeholder:text-slate-300" 
    />
  </div>
);

const SelectField = ({ label, children, ...props }: any) => (
  <div className="space-y-2 flex-1">
    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">{label}</label>
    <select 
      {...props}
      className="w-full px-8 py-5 bg-slate-50 border-none rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none transition-all font-black text-slate-900 cursor-pointer"
    >
      {children}
    </select>
  </div>
);

const PlusCircle = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
);

export default CreateProperty;
