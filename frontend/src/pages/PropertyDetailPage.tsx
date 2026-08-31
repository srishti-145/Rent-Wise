import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  MapPin, Bed, Square, Shield, IndianRupee,
  Star, Heart, Share2, Calendar, Zap, CheckCircle2, 
  ChevronRight, User, ArrowLeft, Clock, CheckCircle, 
  Info, MessageCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getPropertyDetail, addToShortlist } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ChatWindow from '../components/ChatWindow';
import toast from 'react-hot-toast';

const PropertyDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  const [otherPersonName, setOtherPersonName] = useState('');

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const data = await getPropertyDetail(id!);
        setListing(data);
      } catch (err) {
        toast.error('Could not load property details');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleShortlist = async () => {
    try {
      await addToShortlist(listing._id);
      setIsShortlisted(true);
      toast.success('Added to shortlist!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Please login to shortlist');
    }
  };

  const handleContactLandlord = async () => {
    if (!user) {
      toast.error('Please login to contact landlord');
      navigate('/login');
      return;
    }
    if (user.userType === 'LANDLORD') {
      toast.error('Landlords cannot contact other landlords');
      return;
    }
    try {
      const token = localStorage.getItem('rentwise_token');
      const res = await fetch('http://localhost:5000/api/chats/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          listingId: listing?._id,
          landlordId: listing?.propertyId?.ownerId?._id || listing?.propertyId?.ownerId
        })
      });
      const data = await res.json();
      setChatId(data._id);
      setOtherPersonName(data.landlordId?.fullName || 'Landlord');
      toast.success('Chat started!');
    } catch (err) {
      toast.error('Could not start chat');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 font-inter">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-slate-500 font-black tracking-widest uppercase text-xs">Loading Premium Experience...</p>
      </div>
    </div>
  );

  if (!listing) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 font-inter">
      <div className="text-center space-y-6 max-w-md p-8">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-500">
          <Info size={40} />
        </div>
        <h2 className="text-3xl font-black text-slate-900">Property Not Found</h2>
        <p className="text-slate-500 font-medium">The property you are looking for is no longer available.</p>
        <button onClick={() => navigate('/search')} className="btn btn-primary w-full py-4 rounded-xl font-black">Back to Search</button>
      </div>
    </div>
  );

  const property = listing.propertyId;
  const owner = property?.ownerId || {};

  return (
    <div className="bg-[#FAFAFA] min-h-screen pb-32 font-inter">

      {/* Navigation Header */}
      <div className="bg-white border-b sticky top-0 z-40 px-4">
        <div className="container-custom py-4 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-600 font-bold hover:text-primary transition-colors">
            <ArrowLeft size={20} /> Back
          </button>
          <div className="flex gap-3">
            <button onClick={handleShortlist} className={`p-3 rounded-xl border transition-all ${isShortlisted ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white hover:bg-slate-50 text-slate-400'}`}>
              <Heart size={20} fill={isShortlisted ? 'currentColor' : 'none'} />
            </button>
            <button className="p-3 bg-white border rounded-xl text-slate-400 hover:bg-slate-50 transition-all">
              <Share2 size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Hero Gallery */}
      <section className="container-custom pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[500px] overflow-hidden rounded-[32px] shadow-2xl">
          <div className="lg:col-span-2 relative group cursor-zoom-in">
            <img
              src={property?.images?.[0] || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1200'}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
              alt="Property"
            />
            <div className="absolute top-8 left-8">
              <span className="bg-secondary text-white text-[10px] font-black px-5 py-2.5 rounded-full shadow-2xl tracking-[0.2em]">PREMIUM LISTING</span>
            </div>
          </div>
          <div className="hidden lg:flex lg:flex-col gap-4 lg:col-span-1">
            <img src="https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=800" className="flex-1 object-cover hover:brightness-90 transition-all duration-500" alt="Interior" />
            <img src="https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?q=80&w=800" className="flex-1 object-cover hover:brightness-90 transition-all duration-500" alt="Bedroom" />
          </div>
          <div className="hidden lg:block lg:col-span-1 relative group cursor-pointer">
            <img src="https://images.unsplash.com/photo-1493809842364-78817add7ffb?q=80&w=800" className="w-full h-full object-cover hover:brightness-75 transition-all duration-500" alt="View" />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all bg-black/20">
              <div className="bg-white/20 backdrop-blur-xl px-6 py-3 rounded-2xl border border-white/30 text-white font-black text-sm">View All Photos</div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-custom mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12 items-start px-4">

        {/* Left Side */}
        <div className="lg:col-span-2 space-y-12 mb-20">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black text-primary px-3 py-1 bg-primary/5 rounded-lg uppercase tracking-widest ring-1 ring-primary/10">{property?.bhkConfig}</span>
              <span className="text-[10px] font-black text-secondary px-3 py-1 bg-secondary/5 rounded-lg uppercase tracking-widest ring-1 ring-secondary/10">{property?.propertyType}</span>
              <span className="flex items-center gap-1.5 text-[10px] font-black text-green-600 px-3 py-1 bg-green-50 rounded-lg uppercase tracking-widest ring-1 ring-green-600/10">
                <CheckCircle size={12} /> Verified
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-none">
              {property?.title || listing?.title || 'Premium Property'}
            </h1>
            <div className="flex items-center gap-3 text-slate-500 font-bold bg-white p-4 rounded-2xl border border-slate-100 shadow-sm w-fit">
              <MapPin className="text-primary" size={20} />
              <span className="text-lg">
                {property?.location?.locality}, {property?.location?.city}
              </span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatBox icon={<Square size={20} />} label="Area" value={`${property?.areaSqft} sqft`} />
            <StatBox icon={<Shield size={20} />} label="Furnishing" value={property?.furnishing} />
            <StatBox icon={<Clock size={20} />} label="Available" value={listing?.availableFrom ? new Date(listing.availableFrom).toLocaleDateString('en-IN') : 'Immediate'} />
            <StatBox icon={<CheckCircle2 size={20} />} label="Status" value={listing?.status} />
          </div>

          {/* Description */}
          <div className="bg-white p-10 rounded-[32px] shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-1.5 h-10 bg-secondary rounded-full"></div>
              <h3 className="text-2xl font-black text-slate-900">About this Home</h3>
            </div>
            <p className="text-slate-500 font-medium text-lg leading-relaxed">
              {property?.description || 'A beautiful property available for rent.'}
            </p>
          </div>

          {/* Amenities */}
          {property?.amenities?.length > 0 && (
            <div className="space-y-8">
              <h3 className="text-3xl font-black text-slate-900">Amenities</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {property.amenities.map((a: string) => (
                  <div key={a} className="flex items-center gap-4 group">
                    <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center text-primary">
                      <CheckCircle2 size={20} />
                    </div>
                    <span className="font-bold text-slate-600 capitalize">{a}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="lg:col-span-1 lg:sticky lg:top-36 space-y-8 mb-20">
          <div className="bg-white p-10 rounded-[40px] shadow-2xl shadow-primary/5 border border-primary/5 space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>

            {/* Price */}
            <div className="flex items-end justify-between relative z-10">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Monthly Rent</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-secondary">
                    ₹{listing?.monthlyRent?.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm font-bold text-slate-400">/mo</span>
                </div>
              </div>
              <div className="px-3 py-1.5 bg-green-50 text-green-700 text-[10px] font-black rounded-lg ring-1 ring-green-100">ZERO BROKERAGE</div>
            </div>

            {/* Cost Breakdown */}
            <div className="space-y-3 relative z-10">
              <CostRow label="Maintenance" value={`₹${listing?.maintenanceCharges || 0}`} />
              <CostRow label="Security Deposit" value={`₹${listing?.securityDeposit?.toLocaleString('en-IN')}`} color="text-primary" />
              <CostRow label="Notice Period" value={`${listing?.noticePeriodMonths || 1} Month`} />
              <CostRow label="Lock-in Period" value={`${listing?.lockInPeriodMonths || 11} Months`} />
            </div>

            {/* Action Buttons */}
            <div className="space-y-4 relative z-10">
              <button className="w-full py-5 bg-primary text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
                <Calendar size={20} /> Schedule a Tour
              </button>
              {/* CONTACT LANDLORD — Chat button */}
              <button
                onClick={handleContactLandlord}
                className="w-full py-5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black text-lg transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <MessageCircle size={20} /> Contact Landlord
              </button>
            </div>
          </div>

          {/* Landlord Card */}
          <div className="bg-primary p-8 rounded-[32px] text-white flex items-center justify-between group cursor-pointer shadow-xl shadow-primary/10 hover:brightness-110 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-lg rounded-2xl flex items-center justify-center border border-white/20">
                <User size={28} />
              </div>
              <div>
                <h4 className="font-black text-lg">{owner?.fullName || 'Verified Landlord'}</h4>
                <p className="text-xs text-white/60 font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Star size={12} className="text-secondary fill-secondary" /> Verified Owner
                </p>
              </div>
            </div>
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-all">
              <ChevronRight size={20} />
            </div>
          </div>
        </aside>
      </div>

      {/* Chat Window — appears when Contact Landlord clicked */}
      {chatId && (
        <ChatWindow
          chatId={chatId}
          onClose={() => setChatId(null)}
          otherPersonName={otherPersonName}
        />
      )}
    </div>
  );
};

const StatBox = ({ icon, label, value }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center space-y-2 hover:shadow-md transition-all group shadow-sm">
    <div className="mx-auto w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">{icon}</div>
    <div>
      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{label}</p>
      <p className="text-sm font-black text-slate-900 leading-tight">{value}</p>
    </div>
  </div>
);

const CostRow = ({ label, value, color = 'text-slate-900' }: any) => (
  <div className="flex justify-between items-center text-sm">
    <span className="font-bold text-slate-400">{label}</span>
    <span className={`font-black ${color}`}>{value}</span>
  </div>
);

export default PropertyDetailPage;