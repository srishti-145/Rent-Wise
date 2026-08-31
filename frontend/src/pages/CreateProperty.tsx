import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Shield, Activity,
  Wifi, Car, Wind, Tv, Droplets, Zap,
  Sparkles, TrendingUp, Loader2, IndianRupee
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createProperty } from '../services/api';
import toast from 'react-hot-toast';
import FraudDetector from '../components/FraudDetector';

interface PredictionResult {
  min: number;
  max: number;
  suggested: number;
  confidence: string;
}

const RentPredictor: React.FC<{
  city: string;
  bhkConfig: string;
  areaSqft: string;
  furnishing: string;
  floorNumber: string;
}> = ({ city, bhkConfig, areaSqft, furnishing, floorNumber }) => {
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canPredict = city && bhkConfig && areaSqft && furnishing;

  const getPrediction = async () => {
    if (!canPredict) { toast.error('Fill City, BHK, Area and Furnishing first'); return; }
    setLoading(true); setError(''); setPrediction(null);
    try {
      const res = await fetch('http://localhost:5000/api/predict-rent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: city.toLowerCase(), bhkConfig, areaSqft: Number(areaSqft), furnishing, floorNumber: Number(floorNumber) || 0 })
      });
      if (!res.ok) throw new Error('Prediction service unavailable');
      const data = await res.json();
      setPrediction(data);
    } catch (e: any) {
      setError('ML service offline — start the Python server');
    } finally { setLoading(false); }
  };

  return (
    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-100 rounded-3xl p-8 space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center">
          <TrendingUp size={20} className="text-white" />
        </div>
        <div>
          <h4 className="font-black text-slate-900 text-lg">AI Rent Predictor</h4>
          <p className="text-xs text-slate-500 font-medium">Powered by RentWise ML — trained on 10,000+ Indian listings</p>
        </div>
      </div>
      <button type="button" onClick={getPrediction} disabled={loading || !canPredict}
        className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black rounded-2xl transition-all flex items-center justify-center gap-3 active:scale-95">
        {loading ? (<><Loader2 size={20} className="animate-spin" /> Analysing Market Data...</>) : (<><Sparkles size={20} /> Predict Fair Rent</>)}
      </button>
      {!canPredict && <p className="text-xs text-slate-400 font-medium text-center">Fill City, BHK, Area & Furnishing above to unlock prediction</p>}
      {error && <p className="text-xs text-red-400 font-medium text-center">{error}</p>}
      <AnimatePresence>
        {prediction && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">Min</p>
                <p className="text-xl font-black text-slate-700">₹{prediction.min.toLocaleString('en-IN')}</p>
              </div>
              <div className="bg-emerald-500 rounded-2xl p-4 text-center shadow-lg shadow-emerald-200">
                <p className="text-xs font-black uppercase tracking-widest text-white/70 mb-1">Suggested</p>
                <p className="text-xl font-black text-white">₹{prediction.suggested.toLocaleString('en-IN')}</p>
              </div>
              <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">Max</p>
                <p className="text-xl font-black text-slate-700">₹{prediction.max.toLocaleString('en-IN')}</p>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
              <span>Confidence: <span className="text-emerald-600">{prediction.confidence}</span></span>
              <span>Based on {city} market data</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CreateProperty: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', propertyType: 'APARTMENT', bhkConfig: '1BHK',
    furnishing: 'UNFURNISHED', areaSqft: '', floorNumber: '', totalFloors: '',
    location: { addressLine1: '', addressLine2: '', locality: '', city: '', state: '', pincode: '', coordinates: { type: 'Point', coordinates: [77.2090, 28.6139] } },
    monthlyRent: '', securityDeposit: '', maintenanceCharges: '', maintenanceType: 'EXTRA',
    availableFrom: new Date().toISOString().split('T')[0], amenities: [] as string[]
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
    if (name.startsWith('location.')) {
      const field = name.replace('location.', '');
      setFormData(prev => ({ ...prev, location: { ...prev.location, [field]: value } }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAmenityToggle = (id: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(id) ? prev.amenities.filter(a => a !== id) : [...prev.amenities, id]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const payload = {
        ...formData,
        monthlyRent: Number(formData.monthlyRent),
        securityDeposit: Number(formData.securityDeposit),
        maintenanceCharges: Number(formData.maintenanceCharges) || 0,
        areaSqft: Number(formData.areaSqft),
        floorNumber: Number(formData.floorNumber) || 0,
        totalFloors: Number(formData.totalFloors) || 0
      };
      await createProperty(payload);
      toast.success('Listing published successfully! 🎉');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to list property');
    } finally { setLoading(false); }
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen pb-32 pt-28 font-inter">
      <div className="container-custom max-w-4xl px-4">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-primary transition-all mb-12 group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Dashboard
        </button>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-[40px] shadow-2xl shadow-slate-200/50 overflow-hidden border border-slate-100">
          <div className="bg-[#0A1A12] p-16 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 scale-150"><Sparkles size={160} /></div>
            <div className="relative z-10 space-y-4">
              <span className="bg-secondary text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">AI-Powered Platform</span>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-none">List Your Home</h1>
              <p className="text-white/50 font-medium text-lg">Use our AI to find the perfect rent before you publish.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-16 space-y-16">

            {/* Section 1: Property Details */}
            <div className="space-y-10">
              <SectionHeader color="bg-primary" title="Property Details" />
              <div className="space-y-8">
                <InputField label="Listing Title" name="title" value={formData.title} onChange={handleInputChange} placeholder="e.g. Spacious 2BHK in Koramangala" required />
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">Description</label>
                  <textarea required name="description" value={formData.description} onChange={handleInputChange} rows={4} placeholder="Describe the property..." className="w-full px-8 py-5 bg-slate-50 border-none rounded-3xl focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-300" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <SelectField label="Property Type" name="propertyType" value={formData.propertyType} onChange={handleInputChange}>
                    <option value="APARTMENT">Apartment</option>
                    <option value="INDEPENDENT_HOUSE">Independent House</option>
                    <option value="PG">PG / Hostel</option>
                  </SelectField>
                  <SelectField label="BHK Config" name="bhkConfig" value={formData.bhkConfig} onChange={handleInputChange}>
                    <option value="1RK">1 RK</option>
                    <option value="1BHK">1 BHK</option>
                    <option value="2BHK">2 BHK</option>
                    <option value="3BHK">3 BHK</option>
                    <option value="4BHK">4 BHK</option>
                    <option value="4+BHK">4+ BHK / Penthouse</option>
                  </SelectField>
                  <SelectField label="Furnishing" name="furnishing" value={formData.furnishing} onChange={handleInputChange}>
                    <option value="UNFURNISHED">Unfurnished</option>
                    <option value="SEMI_FURNISHED">Semi-furnished</option>
                    <option value="FULLY_FURNISHED">Fully Furnished</option>
                  </SelectField>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <InputField label="Area (sq ft)" name="areaSqft" value={formData.areaSqft} onChange={handleInputChange} placeholder="1200" type="number" required />
                  <InputField label="Floor Number" name="floorNumber" value={formData.floorNumber} onChange={handleInputChange} placeholder="3" type="number" />
                  <InputField label="Total Floors" name="totalFloors" value={formData.totalFloors} onChange={handleInputChange} placeholder="10" type="number" />
                </div>
              </div>
            </div>

            {/* Section 2: Location */}
            <div className="space-y-10">
              <SectionHeader color="bg-secondary" title="Location" />
              <div className="space-y-6">
                <InputField label="Address Line 1" name="location.addressLine1" value={formData.location.addressLine1} onChange={handleInputChange} placeholder="Floor 3, Maple Residency, MG Road" required />
                <InputField label="Address Line 2 (Optional)" name="location.addressLine2" value={formData.location.addressLine2} onChange={handleInputChange} placeholder="Near Metro Station" />
                <div className="grid grid-cols-2 gap-6">
                  <InputField label="Locality / Area" name="location.locality" value={formData.location.locality} onChange={handleInputChange} placeholder="Koramangala" required />
                  <InputField label="City" name="location.city" value={formData.location.city} onChange={handleInputChange} placeholder="Bangalore" required />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <InputField label="State" name="location.state" value={formData.location.state} onChange={handleInputChange} placeholder="Karnataka" required />
                  <InputField label="Pincode" name="location.pincode" value={formData.location.pincode} onChange={handleInputChange} placeholder="560034" required />
                </div>
              </div>
            </div>

            {/* Section 3: AI Rent Intelligence */}
            <div className="space-y-10">
              <SectionHeader color="bg-emerald-500" title="AI Rent Intelligence" />
              <RentPredictor
                city={formData.location.city}
                bhkConfig={formData.bhkConfig}
                areaSqft={formData.areaSqft}
                furnishing={formData.furnishing}
                floorNumber={formData.floorNumber}
              />
            </div>

            {/* Section 4: Financial Structure */}
            <div className="space-y-10">
              <SectionHeader color="bg-blue-500" title="Financial Structure" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <InputField label="Monthly Rent (₹)" name="monthlyRent" value={formData.monthlyRent} onChange={handleInputChange} placeholder="25000" type="number" required />
                <InputField label="Security Deposit (₹)" name="securityDeposit" value={formData.securityDeposit} onChange={handleInputChange} placeholder="50000" type="number" required />
                <InputField label="Maintenance (₹)" name="maintenanceCharges" value={formData.maintenanceCharges} onChange={handleInputChange} placeholder="2000" type="number" />
                <SelectField label="Maintenance Type" name="maintenanceType" value={formData.maintenanceType} onChange={handleInputChange}>
                  <option value="INCLUDED">Included in Rent</option>
                  <option value="EXTRA">Charged Extra</option>
                </SelectField>
                <InputField label="Available From" name="availableFrom" value={formData.availableFrom} onChange={handleInputChange} type="date" required />
              </div>
            </div>

            {/* Section 5: AI Fraud Detection */}
            <div className="space-y-10">
              <SectionHeader color="bg-red-500" title="AI Fraud Detection" />
              <FraudDetector
                city={formData.location.city}
                bhkConfig={formData.bhkConfig}
                areaSqft={formData.areaSqft}
                furnishing={formData.furnishing}
                floorNumber={formData.floorNumber}
                monthlyRent={formData.monthlyRent}
              />
            </div>

            {/* Section 6: Amenities */}
            <div className="space-y-10">
              <SectionHeader color="bg-green-500" title="Amenities" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {amenityOptions.map((opt) => (
                  <button key={opt.id} type="button" onClick={() => handleAmenityToggle(opt.id)}
                    className={`flex flex-col items-center justify-center gap-4 p-8 rounded-[32px] border-2 transition-all group ${formData.amenities.includes(opt.id) ? 'bg-primary/5 border-primary text-primary' : 'bg-white border-slate-100 text-slate-300 hover:border-slate-200'}`}>
                    <div className={`transition-transform duration-300 ${formData.amenities.includes(opt.id) ? 'scale-125' : 'group-hover:scale-110'}`}>{opt.icon}</div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-center leading-tight">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="pt-16 border-t border-slate-100">
              <button disabled={loading} type="submit" className="w-full py-6 bg-primary text-white text-xl font-black rounded-[24px] shadow-2xl shadow-primary/30 active:scale-95 transition-all flex items-center justify-center gap-4 disabled:opacity-50">
                {loading ? (<><Loader2 size={24} className="animate-spin" /> Publishing...</>) : (<><IndianRupee size={24} /> Publish Listing</>)}
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    </div>
  );
};

const SectionHeader = ({ color, title }: { color: string; title: string }) => (
  <div className="flex items-center gap-4">
    <div className={`w-1.5 h-10 ${color} rounded-full`}></div>
    <h3 className="text-2xl font-black text-slate-900">{title}</h3>
  </div>
);

const InputField = ({ label, ...props }: any) => (
  <div className="space-y-2 flex-1">
    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">{label}</label>
    <input {...props} className="w-full px-8 py-5 bg-slate-50 border-none rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none transition-all font-black text-slate-900 placeholder:text-slate-300" />
  </div>
);

const SelectField = ({ label, children, ...props }: any) => (
  <div className="space-y-2 flex-1">
    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">{label}</label>
    <select {...props} className="w-full px-8 py-5 bg-slate-50 border-none rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none transition-all font-black text-slate-900 cursor-pointer">
      {children}
    </select>
  </div>
);

export default CreateProperty;