import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search, Ghost } from 'lucide-react';
import { motion } from 'framer-motion';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-accent px-6">
      <div className="max-w-2xl w-full text-center space-y-12">
        <motion.div
           animate={{ y: [0, -20, 0] }}
           transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
           className="inline-block p-10 bg-white rounded-[40px] shadow-2xl"
        >
           <Ghost size={120} className="text-primary opacity-20" />
        </motion.div>
        
        <div className="space-y-4">
           <h1 className="text-6xl font-extrabold text-primary">404</h1>
           <h2 className="text-3xl font-bold text-text-primary">Lost in Transit?</h2>
           <p className="text-text-secondary text-lg max-w-md mx-auto">
              The property or page you're looking for doesn't exist or has been moved to a new neighborhood.
           </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
           <Link to="/" className="btn btn-primary px-10 py-4 shadow-xl shadow-green-900/10">
              <Home size={20} /> Back to Safety
           </Link>
           <Link to="/search" className="btn btn-secondary px-10 py-4 bg-white">
              <Search size={20} /> Explore Homes
           </Link>
        </div>

        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest pt-12">
           © 2026 Bharat Home Rentals • Premium Indian Estates
        </p>
      </div>
    </div>
  );
};

export default NotFoundPage;
