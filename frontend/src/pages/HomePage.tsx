import React, { useState } from 'react';
import { 
  Search, MapPin, Home, Shield, 
  MessageSquare, FileText, ChevronRight, Star,
  CheckCircle, TrendingUp, ArrowRight, Quote,
  ChevronDown, Map as MapIcon, Grid, List as ListIcon,
  ChevronLeft, ChevronRight as ChevronRightIcon,
  UserPlus, Globe, Send, Briefcase, Camera
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchCity, setSearchCity] = useState('');
  const [searchBhk, setSearchBhk] = useState('');
  const [searchBudget, setSearchBudget] = useState('');

  const handleHeroSearch = () => {
    const params = new URLSearchParams();
    if (searchCity) params.set('city', searchCity);
    if (searchBhk) params.set('bhkConfig', searchBhk);
    if (searchBudget) params.set('maxPrice', searchBudget);
    navigate(`/search?${params.toString()}`);
  };

  const handleCityClick = (city: string) => {
    navigate(`/search?city=${city}`);
  };

  const localities = [
    { name: 'Mumbai', count: '1,245', img: 'https://images.unsplash.com/photo-1570160897040-30430aac2eb1?q=80&w=800' },
    { name: 'Bangalore', count: '2,890', img: 'https://images.unsplash.com/photo-1596760411126-593bac593361?q=80&w=800' },
    { name: 'Delhi', count: '1,032', img: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?q=80&w=800' },
    { name: 'Hyderabad', count: '890', img: 'https://images.unsplash.com/photo-1572445271230-a78b5944a659?q=80&w=800' },
    { name: 'Pune', count: '1,120', img: 'https://images.unsplash.com/photo-1595188049187-f8314ccb186b?q=80&w=800' },
    { name: 'Chennai', count: '745', img: 'https://images.unsplash.com/photo-1582512390368-7f5492463e26?q=80&w=800' },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-20 overflow-hidden bg-[#0A1A12]">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] -mr-96 -mt-96"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-secondary/5 rounded-full blur-[100px] -ml-72 -mb-72"></div>
        </div>

        <div className="container-custom relative z-10 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block px-4 py-2 rounded-full bg-white/10 backdrop-blur-md text-white text-sm font-bold border border-white/10 mb-6">
                ✨ India's Most Trusted Rental Platform
              </span>
              <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-8">
                Find Your <span className="text-secondary italic">Dream Home</span> <br />
                Without the Brokerage.
              </h1>
              <p className="text-xl text-white/70 max-w-2xl mx-auto mb-12">
                Join 50,000+ happy tenants finding verified properties daily. 
                AI-powered matching, Zero brokerage, Guaranteed savings.
              </p>
            </motion.div>

            {/* Integrated Search Bar */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white p-3 rounded-3xl shadow-2xl flex flex-col md:flex-row items-center gap-2 max-w-5xl mx-auto"
            >
              <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="flex items-center gap-3 px-6 py-4 border-r border-gray-100 last:border-0 group">
                  <MapPin className="text-primary group-hover:scale-110 transition-transform" />
                  <div className="text-left w-full">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Select City</p>
                    <select 
                      value={searchCity}
                      onChange={(e) => setSearchCity(e.target.value)}
                      className="text-sm font-bold text-slate-900 outline-none w-full bg-transparent cursor-pointer"
                    >
                      <option value="">Choose City</option>
                      <option value="Mumbai">Mumbai</option>
                      <option value="Bangalore">Bangalore</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Pune">Pune</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-6 py-4 border-r border-gray-100 last:border-0 group">
                  <Home className="text-primary group-hover:scale-110 transition-transform" />
                  <div className="text-left w-full">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Configuration</p>
                    <select 
                      value={searchBhk}
                      onChange={(e) => setSearchBhk(e.target.value)}
                      className="text-sm font-bold text-slate-900 outline-none w-full bg-transparent cursor-pointer"
                    >
                      <option value="">Select BHK</option>
                      <option value="1RK">1 RK</option>
                      <option value="1BHK">1 BHK</option>
                      <option value="2BHK">2 BHK</option>
                      <option value="3BHK">3 BHK</option>
                      <option value="4BHK+">4 BHK+</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-6 py-4 group">
                  <TrendingUp className="text-primary group-hover:scale-110 transition-transform" />
                  <div className="text-left w-full">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Budget</p>
                    <select 
                      value={searchBudget}
                      onChange={(e) => setSearchBudget(e.target.value)}
                      className="text-sm font-bold text-slate-900 outline-none w-full bg-transparent cursor-pointer"
                    >
                      <option value="">Select Budget</option>
                      <option value="20000">Under ₹20,000</option>
                      <option value="40000">Under ₹40,000</option>
                      <option value="60000">Under ₹60,000</option>
                      <option value="100000">Under ₹1,00,000</option>
                    </select>
                  </div>
                </div>
              </div>

              <button 
                onClick={handleHeroSearch}
                className="w-full md:w-auto px-10 py-5 bg-secondary text-white rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-secondary-dark active:scale-95 transition-all shadow-xl"
              >
                <Search size={22} /> Search
              </button>
            </motion.div>

            <div className="flex flex-wrap justify-center gap-12 pt-16">
               <HeroStat number="5000+" label="Active Listings" />
               <HeroStat number="1.2M+" label="Monthly Visitors" />
               <HeroStat number="4.8/5" label="User Rating" />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white">
        <div className="container-custom">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
             <h2 className="text-4xl font-extrabold text-slate-900">Better Rental Experience</h2>
             <p className="text-slate-500 font-medium text-lg">Direct access to verified properties with AI-powered security.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <FeatureCard title="Verified Properties" description="Every listing is personally verified for physical existence." icon={<CheckCircle className="text-primary" size={32} />} />
            <FeatureCard title="Zero Brokerage" description="Connect directly with owners and save thousands in fees." icon={<TrendingUp className="text-secondary" size={32} />} />
            <FeatureCard title="Auto-Documents" description="Generate and sign lease agreements digitally in minutes." icon={<FileText className="text-primary" size={32} />} />
          </div>
        </div>
      </section>

      {/* Cities */}
      <section className="py-24 bg-gray-50">
        <div className="container-custom">
          <div className="flex justify-between items-end mb-16 px-4">
             <div>
                <h2 className="text-4xl font-extrabold">Explore Cities</h2>
                <p className="text-slate-500 font-medium">Premium properties in major hubs.</p>
             </div>
             <Link to="/search" className="text-primary font-bold flex items-center gap-2">View All <ArrowRight size={20}/></Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 p-4">
            {localities.map(city => (
              <LocalityCard key={city.name} city={city.name} count={city.count} image={city.img} onClick={() => handleCityClick(city.name)} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 container-custom">
        <div className="bg-primary rounded-[40px] p-12 md:p-24 text-center text-white relative overflow-hidden shadow-2xl">
          <h2 className="text-4xl md:text-6xl font-black mb-8 leading-tight">Ready to Find Your Home?</h2>
          <p className="text-xl text-white/70 max-w-xl mx-auto mb-12">Search thousands of verified listings with zero brokerage.</p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button onClick={() => navigate('/search')} className="px-12 py-5 bg-white text-primary rounded-full font-black text-lg hover:shadow-xl transition-all">Browse Homes</button>
            <button onClick={() => navigate('/register')} className="px-12 py-5 border-2 border-white text-white rounded-full font-black text-lg hover:bg-white/10 transition-all">List Property</button>
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: any) => (
  <div className="p-10 bg-gray-50 rounded-[32px] space-y-6 hover:shadow-xl transition-all">
    <div className="w-16 h-16 bg-white rounded-2xl shadow-md flex items-center justify-center">{icon}</div>
    <h3 className="text-2xl font-bold">{title}</h3>
    <p className="text-slate-500 font-medium leading-relaxed">{description}</p>
  </div>
);

const LocalityCard = ({ city, count, image, onClick }: any) => (
  <motion.div onClick={onClick} whileHover={{ y: -8 }} className="group relative h-[300px] rounded-[32px] overflow-hidden cursor-pointer shadow-lg">
    <img src={image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={city} />
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
    <div className="absolute bottom-0 left-0 p-8 w-full flex justify-between items-end">
      <div>
        <h3 className="text-2xl font-black text-white">{city}</h3>
        <p className="text-white/60 font-bold text-xs uppercase tracking-widest">{count} Listings</p>
      </div>
      <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white"><ArrowRight size={24} /></div>
    </div>
  </motion.div>
);

const HeroStat = ({ number, label }: any) => (
  <div className="text-center">
    <p className="text-4xl font-black text-white mb-1">{number}</p>
    <p className="text-xs font-bold text-white/50 uppercase tracking-widest">{label}</p>
  </div>
);

export default HomePage;
