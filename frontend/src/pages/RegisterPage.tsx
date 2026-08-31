import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, ShieldCheck, ChevronRight } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { register as registerApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'tenant'
  });
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (formData.phone.length < 10) {
      return toast.error('Please enter a valid 10-digit phone number');
    }

    setLoading(true);
    try {
      const data = await registerApi({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        userType: formData.role.toUpperCase()
      });
      // FIX: token first, user second (matches AuthContext signature)
      login(data.token, data.user);
      toast.success('Account created successfully!');
      navigate(formData.role === 'landlord' ? '/dashboard' : '/search');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-20 bg-bg-accent flex items-center justify-center font-inter">
      <div className="container-custom flex justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-xl bg-white p-10 rounded-[40px] shadow-2xl space-y-8 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-secondary"></div>

          <div className="space-y-2 text-center">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Create Account</h1>
            <p className="text-slate-500 font-medium">Join India's most trusted rental community</p>
          </div>

          {/* Role toggle */}
          <div className="flex p-1 bg-slate-50 rounded-2xl">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'tenant' })}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-sm transition-all ${formData.role === 'tenant' ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <User size={18} /> I'm a Tenant
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'landlord' })}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-sm transition-all ${formData.role === 'landlord' ? 'bg-white text-secondary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <ShieldCheck size={18} /> I'm a Landlord
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-4">Full Name</label>
                <div className="relative group">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                  <input
                    type="text" name="fullName" value={formData.fullName} onChange={handleChange}
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-primary/10 transition-all placeholder:text-slate-300"
                    placeholder="Priya Sharma" required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-4">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                  <input
                    type="email" name="email" value={formData.email} onChange={handleChange}
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-primary/10 transition-all placeholder:text-slate-300"
                    placeholder="priya@example.com" required
                  />
                </div>
              </div>

              {/* Phone — NEW FIELD */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-4">Phone Number</label>
                <div className="relative group">
                  <Phone className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                  <input
                    type="tel" name="phone" value={formData.phone} onChange={handleChange}
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-primary/10 transition-all placeholder:text-slate-300"
                    placeholder="9876543210" maxLength={10} required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-4">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                  <input
                    type="password" name="password" value={formData.password} onChange={handleChange}
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-primary/10 transition-all placeholder:text-slate-300"
                    placeholder="••••••••" required
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-4">Confirm Password</label>
                <div className="relative group">
                  <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                  <input
                    type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 outline-none focus:ring-2 focus:ring-primary/10 transition-all placeholder:text-slate-300"
                    placeholder="••••••••" required
                  />
                </div>
              </div>

            </div>

            <p className="text-xs text-slate-400 font-medium px-2 leading-relaxed">
              By creating an account, you agree to our <Link to="#" className="text-primary font-bold hover:underline">Terms of Service</Link> and <Link to="#" className="text-primary font-bold hover:underline">Privacy Policy</Link>.
            </p>

            <button
              type="submit" disabled={loading}
              className="w-full btn btn-primary py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-primary/20 active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : (<>Create Account <ChevronRight size={20} /></>)}
            </button>
          </form>

          <p className="text-center text-slate-500 font-bold">
            Already have an account? <Link to="/login" className="text-secondary font-black hover:underline underline-offset-4 ml-1">Sign In</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;
