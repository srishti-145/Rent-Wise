import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Search, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import { FaInstagram, FaLinkedin, FaTwitter, FaGithub } from 'react-icons/fa';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen flex flex-col font-inter">
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 shadow-sm">
        <div className="container-custom py-4 px-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-primary p-2 rounded-[12px] group-hover:rotate-6 transition-transform shadow-lg shadow-primary/20">
              <Home size={22} color="white" />
            </div>
            <span className="text-xl font-black tracking-tight text-slate-900">Bharat Home</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-10">
            <Link 
              to="/search" 
              className={`flex items-center gap-2 font-black text-xs uppercase tracking-widest transition-colors ${location.pathname === '/search' ? 'text-primary' : 'text-slate-400 hover:text-primary'}`}
            >
              <Search size={18} />
              <span>Explore</span>
            </Link>

            {user ? (
              <div className="flex items-center gap-8">
                {user.userType === 'LANDLORD' && (
                  <Link 
                    to="/dashboard" 
                    className={`flex items-center gap-2 font-black text-xs uppercase tracking-widest ${location.pathname === '/dashboard' ? 'text-primary' : 'text-slate-400 hover:text-primary'}`}
                  >
                    <LayoutDashboard size={18} />
                    <span>Dashboard</span>
                  </Link>
                )}
                <div className="h-4 w-px bg-slate-200"></div>
                <button 
                  onClick={logout} 
                  className="flex items-center gap-2 text-slate-400 hover:text-red-500 font-black text-xs uppercase tracking-widest transition-all"
                >
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-slate-400 hover:text-primary font-black text-xs uppercase tracking-widest px-4">Login</Link>
                <Link to="/register" className="bg-primary text-white py-3.5 px-8 rounded-xl font-black text-xs uppercase tracking-widest hover:shadow-xl hover:shadow-primary/20 transition-all">
                  Join Now
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Toggle */}
          <button className="md:hidden text-slate-900" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-100 py-8 px-6 space-y-6">
            <Link to="/search" className="block font-black text-xs uppercase tracking-widest text-slate-600" onClick={() => setIsMenuOpen(false)}>Explore</Link>
            {user ? (
              <>
                {user.userType === 'LANDLORD' && <Link to="/dashboard" className="block font-black text-xs uppercase tracking-widest text-slate-600" onClick={() => setIsMenuOpen(false)}>Dashboard</Link>}
                <button onClick={() => { logout(); setIsMenuOpen(false); }} className="block font-black text-xs uppercase tracking-widest text-red-500">Sign Out</button>
              </>
            ) : (
              <div className="pt-6 border-t border-slate-50 flex flex-col gap-6">
                <Link to="/login" className="block font-black text-xs uppercase tracking-widest text-slate-600" onClick={() => setIsMenuOpen(false)}>Login</Link>
                <Link to="/register" className="block font-black text-xs uppercase tracking-widest bg-primary text-white text-center py-4 rounded-xl" onClick={() => setIsMenuOpen(false)}>Join Now</Link>
              </div>
            )}
          </div>
        )}
      </nav>

      <main className="flex-1">
        {children}
      </main>

      {/* Global Footer */}
      <footer className="bg-[#0A1A12] py-20 text-white">
        <div className="container-custom px-4">
           <div className="grid grid-cols-1 md:grid-cols-4 gap-16 lg:gap-24">
              <div className="md:col-span-1 space-y-6">
                 <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-xl">
                       <Home size={22} className="text-primary" />
                    </div>
                    <span className="text-2xl font-black tracking-tight">Bharat Home</span>
                 </div>
                 <p className="text-white/40 font-medium leading-relaxed">
                    India's premier real-estate ecosystem. 100% verified listings with zero brokerage.
                 </p>
                 <div className="flex gap-4">
                    <SocialIcon icon={<FaTwitter size={18}/>} />
                    <SocialIcon icon={<FaInstagram size={18}/>} />
                    <SocialIcon icon={<FaLinkedin size={18}/>} />
                    <SocialIcon icon={<FaGithub size={18}/>} />
                 </div>
              </div>

              <FooterLinks title="Product" links={['Find a Home', 'List Property', 'Lease Builder', 'Verification']} />
              <FooterLinks title="Company" links={['About Us', 'Careers', 'Contact', 'Press']} />
              <FooterLinks title="Legal" links={['Privacy Policy', 'Terms of Service', 'Cookie Policy']} />
           </div>
           <div className="mt-20 pt-8 border-t border-white/5 text-center text-white/30 text-[10px] font-black uppercase tracking-widest">
              © 2026 Bharat Home Rentals. All Rights Reserved. Engineered for Excellence.
           </div>
        </div>
      </footer>
    </div>
  );
};

const SocialIcon = ({ icon }: any) => (
   <a href="#" className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-white/40 hover:bg-primary hover:text-white hover:shadow-lg transition-all">{icon}</a>
);

const FooterLinks = ({ title, links }: any) => (
   <div className="space-y-6">
      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">{title}</h4>
      <ul className="space-y-4">
         {links.map((link: string) => (
            <li key={link}><Link to="#" className="text-white/60 font-bold hover:text-white transition-colors">{link}</Link></li>
         ))}
      </ul>
   </div>
);

export default Layout;
