import React, { useState } from 'react';
import { 
  Heart, MapPin, Bed, Square, 
  CheckCircle, Star, Shield, ArrowUpRight, Wifi, Car, Wind
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { addToShortlist } from '../services/api';
import toast from 'react-hot-toast';

interface CardProps {
  listing: any;
}

const PropertyCard: React.FC<CardProps> = ({ listing }) => {
  const navigate = useNavigate();
  const [isShortlisted, setIsShortlisted] = useState(false);
  const property = listing.propertyId;
  
  if (!property) return null;

  const handleShortlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await addToShortlist(listing._id);
      setIsShortlisted(true);
      toast.success('Added to shortlist');
    } catch (err) {
      toast.error('Login to shortlist properties');
    }
  };

  const handleCardClick = () => {
    navigate(`/properties/${listing._id}`);
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -8 }}
      onClick={handleCardClick}
      className="premium-card group bg-white flex flex-col h-full relative cursor-pointer overflow-hidden rounded-3xl border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500"
    >
      {/* Media Overlay */}
      <div className="aspect-[4/3] relative overflow-hidden bg-slate-100">
        <img 
          src={property.images?.[0] || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=600'} 
          alt={property.title} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>
        
        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
           <div className="bg-primary/90 backdrop-blur-md text-white text-[10px] font-extrabold px-3 py-1.5 rounded-full flex items-center gap-1 shadow-lg ring-1 ring-white/20">
             <CheckCircle size={12} /> VERIFIED
           </div>
           {listing.monthlyRent < 30000 && (
             <div className="bg-secondary/90 backdrop-blur-md text-white text-[10px] font-extrabold px-3 py-1.5 rounded-full flex items-center gap-1 shadow-lg ring-1 ring-white/20">
               <Star size={12} /> POPULAR
             </div>
           )}
        </div>

        {/* Shortlist Heart */}
        <button 
          onClick={handleShortlist}
          className={`absolute top-4 right-4 w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center transition-all duration-300 shadow-lg ${isShortlisted ? 'bg-red-500 text-white' : 'bg-white/20 text-white hover:bg-white hover:text-red-500'}`}
        >
          <Heart size={20} fill={isShortlisted ? 'currentColor' : 'none'} />
        </button>

        {/* Price Tag */}
        <div className="absolute bottom-4 left-4 text-white">
           <p className="text-3xl font-extrabold tracking-tight">
             ₹{listing.monthlyRent.toLocaleString('en-IN')}
             <span className="text-sm font-bold opacity-80">/mo</span>
           </p>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-bold text-primary uppercase tracking-widest bg-primary/5 px-2 py-1 rounded-md">{property.bhkConfig}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{property.propertyType}</span>
        </div>
        
        <h3 className="text-xl font-bold text-slate-900 mb-2 truncate group-hover:text-primary transition-colors">{property.title}</h3>
        
        <div className="flex items-center gap-1 text-slate-500 text-sm font-medium mb-6">
          <MapPin size={16} className="text-primary shrink-0" />
          <span className="truncate">{property.location.city}, India</span>
        </div>

        {/* Amenities Row */}
        <div className="flex items-center gap-4 mt-auto pt-6 border-t border-slate-50">
           <Amenity icon={<Bed size={14}/>} label={property.bhkConfig.split(' ')[0]} />
           <Amenity icon={<Square size={14}/>} label={`${property.areaSqft}ft`} />
           <Amenity icon={<Shield size={14}/>} label="Safe" />
        </div>
      </div>
    </motion.div>
  );
};

const Amenity = ({ icon, label }: any) => (
  <div className="flex items-center gap-1.5 text-slate-400">
    <div className="text-primary/60">{icon}</div>
    <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
  </div>
);

export default PropertyCard;
