import React, { useState, useEffect } from 'react';
import { searchProperties } from '../services/api';
import { 
  Filter, Search as SearchIcon, X, 
  ChevronDown, Map as MapIcon, Grid, List as ListIcon,
  ChevronLeft, ChevronRight, SlidersHorizontal, ArrowUpRight
} from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const SearchPage: React.FC = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [sortBy, setSortBy] = useState('newest');
  
  const location = useLocation();
  const navigate = useNavigate();
  const query = new URLSearchParams(location.search);

  // Filter States
  const [city, setCity] = useState(query.get('city') || '');
  const [bhk, setBhk] = useState(query.get('bhkConfig') || '');
  const [budget, setBudget] = useState(query.get('maxPrice') || '200000');

  useEffect(() => {
    fetchListings();
  }, [location.search, sortBy]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const filters = {
        city: query.get('city'),
        bhkConfig: query.get('bhkConfig'),
        maxPrice: query.get('maxPrice'),
        sort: sortBy
      };
      const data = await searchProperties(filters);
      setListings(data);
    } catch (error) {
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = (overrideParams?: any) => {
    const params = new URLSearchParams();
    
    const finalCity = overrideParams?.hasOwnProperty('city') ? overrideParams.city : city;
    const finalBhk = overrideParams?.hasOwnProperty('bhkConfig') ? overrideParams.bhkConfig : bhk;
    const finalBudget = overrideParams?.hasOwnProperty('maxPrice') ? overrideParams.maxPrice : budget;

    if (finalCity) params.set('city', finalCity);
    if (finalBhk) params.set('bhkConfig', finalBhk);
    if (finalBudget && finalBudget !== '200000') params.set('maxPrice', finalBudget);
    
    navigate(`/search?${params.toString()}`);
  };

  const clearFilters = () => {
    setCity('');
    setBhk('');
    setBudget('200000');
    navigate('/search');
  };

  const activeFilters = [];
  if (query.get('city')) activeFilters.push({ label: `City: ${query.get('city')}`, key: 'city' });
  if (query.get('bhkConfig')) activeFilters.push({ label: `BHK: ${query.get('bhkConfig')}`, key: 'bhkConfig' });
  if (query.get('maxPrice')) activeFilters.push({ label: `Max ₹${(parseInt(query.get('maxPrice')!) / 1000).toFixed(0)}k`, key: 'maxPrice' });

  const removeFilter = (key: string) => {
    if (key === 'city') setCity('');
    if (key === 'bhkConfig') setBhk('');
    if (key === 'maxPrice') setBudget('200000');
    
    handleApplyFilters({ [key]: '' });
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen pt-24 font-inter">
      <div className="container-custom px-4">
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          
          {/* Filter Sidebar */}
          <aside className="lg:w-96 w-full lg:sticky lg:top-32 space-y-8">
            <div className="bg-white p-10 rounded-[40px] shadow-2xl shadow-slate-200/50 border border-slate-100">
               <div className="flex items-center justify-between mb-10">
                  <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                     <SlidersHorizontal size={24} className="text-primary" /> Filters
                  </h3>
                  <button 
                    onClick={clearFilters}
                    className="text-[10px] font-black text-secondary uppercase tracking-[0.2em] hover:brightness-90 transition-all border-b border-transparent hover:border-secondary"
                  >
                    Reset
                  </button>
               </div>

               <div className="space-y-12">
                  <FilterGroup label="Primary Location">
                     <select 
                       value={city}
                       onChange={(e) => setCity(e.target.value)}
                       className="w-full p-5 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-900 outline-none cursor-pointer focus:bg-white focus:ring-4 focus:ring-primary/5 transition-all"
                     >
                        <option value="">All Indian Cities</option>
                        <option value="Mumbai">Mumbai</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Bangalore">Bangalore</option>
                        <option value="Hyderabad">Hyderabad</option>
                        <option value="Pune">Pune</option>
                        <option value="Chennai">Chennai</option>
                     </select>
                  </FilterGroup>

                  <FilterGroup label="Internal Configuration">
                     <div className="flex flex-wrap gap-2">
                        {['1RK', '1BHK', '2BHK', '3BHK', '4BHK+'].map(val => (
                           <button 
                             key={val} 
                             onClick={() => setBhk(val)}
                             className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${bhk === val ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                           >
                             {val}
                           </button>
                        ))}
                     </div>
                  </FilterGroup>

                  <FilterGroup label={`Maximum Yield: ₹${(parseInt(budget) / 1000).toFixed(0)}k`}>
                     <input 
                       type="range" 
                       min="5000" 
                       max="200000" 
                       step="5000"
                       value={budget}
                       onChange={(e) => setBudget(e.target.value)}
                       className="w-full accent-primary h-1.5 bg-slate-100 rounded-full appearance-none cursor-pointer" 
                     />
                     <div className="flex justify-between text-[10px] font-black text-slate-400 mt-4 uppercase tracking-[0.1em]">
                        <span>₹5k</span>
                        <span>₹2L+</span>
                     </div>
                  </FilterGroup>

                  <button 
                    onClick={() => handleApplyFilters()}
                    className="w-full py-5 bg-primary text-white rounded-2xl font-black text-lg shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                  >
                     Apply Intelligence
                  </button>
               </div>
            </div>

            <div className="bg-secondary p-10 rounded-[40px] text-white relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform scale-125"><MapIcon size={120} /></div>
               <h4 className="text-xl font-black mb-4 relative z-10 leading-tight">Can't find what <br/> you want?</h4>
               <p className="text-white/70 font-bold mb-8 relative z-10 text-sm">Our AI will find it for you within 24 hours.</p>
               <button className="bg-white text-secondary px-8 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest relative z-10 hover:shadow-xl transition-all">Submit Req.</button>
            </div>
          </aside>

          {/* Main List */}
          <main className="flex-1 space-y-10 min-w-0">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
               <div className="space-y-2">
                  <h2 className="text-4xl font-black text-slate-900 tracking-tight">Verified Marketplace</h2>
                  <p className="text-slate-500 font-bold text-lg">{listings.length} premium properties curated for your search.</p>
               </div>
               
               <div className="flex items-center gap-4">
                  <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100 flex gap-1">
                     <ViewToggle active={viewMode === 'grid'} onClick={() => setViewMode('grid')} icon={<Grid size={18} />} />
                     <ViewToggle active={viewMode === 'map'} onClick={() => setViewMode('map')} icon={<MapIcon size={18} />} />
                  </div>

                  <select 
                     value={sortBy} 
                     onChange={(e) => setSortBy(e.target.value)}
                     className="bg-white px-6 py-3.5 rounded-2xl shadow-sm border border-slate-100 font-black text-xs uppercase tracking-widest text-slate-600 outline-none cursor-pointer focus:ring-4 focus:ring-primary/5 transition-all"
                  >
                     <option value="newest">Latest Uploads</option>
                     <option value="rentLow">Yield: Low to High</option>
                     <option value="rentHigh">Yield: High to Low</option>
                  </select>
               </div>
            </div>

            {/* Active Filters */}
            <AnimatePresence>
              {activeFilters.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-wrap gap-3"
                >
                   {activeFilters.map(f => (
                      <span key={f.key} className="bg-white px-5 py-2.5 rounded-full border border-slate-100 shadow-sm text-[10px] font-black uppercase tracking-widest text-slate-600 flex items-center gap-3">
                         {f.label}
                         <button onClick={() => removeFilter(f.key)} className="text-slate-300 hover:text-red-500 transition-colors"><X size={14} /></button>
                      </span>
                   ))}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="min-h-[500px]">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {[1, 2, 3, 4, 5, 6].map(i => <LoadingCard key={i} />)}
                </div>
              ) : listings.length === 0 ? (
                 <div className="py-32 text-center space-y-6 bg-white rounded-[40px] border border-dashed border-slate-200">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
                      <SearchIcon size={40} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-slate-900">Zero Matches</h3>
                      <p className="text-slate-500 font-bold max-w-xs mx-auto mt-2">No luxury properties found with these exact constraints.</p>
                    </div>
                    <button onClick={clearFilters} className="btn bg-primary/5 text-primary px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest">Reset Constraints</button>
                 </div>
              ) : viewMode === 'map' ? (
                 <div className="h-[70vh] bg-slate-100 rounded-[40px] flex items-center justify-center text-slate-400 font-black flex-col gap-6 relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10 flex items-center justify-center scale-150 grayscale"><MapIcon size={400}/></div>
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-xl flex items-center justify-center text-primary relative z-10"><MapIcon size={32} /></div>
                    <div className="text-center relative z-10">
                      <h4 className="text-xl text-slate-900">Interactive Map View</h4>
                      <p className="text-sm font-bold opacity-60">Architecting spatial intelligence...</p>
                    </div>
                 </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mb-16">
                     <AnimatePresence mode="popLayout">
                        {listings.map((listing: any) => (
                           <PropertyCard key={listing._id} listing={listing} />
                        ))}
                     </AnimatePresence>
                  </div>

                  {/* Pagination */}
                  <div className="flex items-center justify-center gap-6">
                     <button className="p-4 bg-white rounded-2xl border border-slate-100 opacity-30 cursor-not-allowed"><ChevronLeft size={20} /></button>
                     <div className="flex items-center gap-3">
                        <button className="w-12 h-12 rounded-2xl bg-primary text-white font-black shadow-xl shadow-primary/20">1</button>
                        <button className="w-12 h-12 rounded-2xl bg-white text-slate-400 font-black border border-slate-100 hover:bg-slate-50 transition-all">2</button>
                        <button className="w-12 h-12 rounded-2xl bg-white text-slate-400 font-black border border-slate-100 hover:bg-slate-50 transition-all">3</button>
                     </div>
                     <button className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all text-slate-400 hover:text-primary"><ChevronRight size={20} /></button>
                  </div>
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

const FilterGroup = ({ label, children }: any) => (
   <div className="space-y-5">
      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">{label}</h4>
      {children}
   </div>
);

const ViewToggle = ({ active, onClick, icon }: any) => (
  <button 
    onClick={onClick}
    className={`p-2.5 rounded-xl transition-all ${active ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-105' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
  >
    {icon}
  </button>
);

const LoadingCard = () => (
   <div className="bg-white rounded-3xl overflow-hidden border border-slate-100 animate-pulse">
      <div className="aspect-[4/3] bg-slate-100"></div>
      <div className="p-8 space-y-6">
         <div className="h-4 bg-slate-50 rounded-full w-1/3"></div>
         <div className="h-8 bg-slate-50 rounded-2xl w-full"></div>
         <div className="space-y-3">
            <div className="h-4 bg-slate-50 rounded-full w-full"></div>
            <div className="h-4 bg-slate-50 rounded-full w-2/3"></div>
         </div>
      </div>
   </div>
);

export default SearchPage;
