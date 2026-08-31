import { FileText } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { 
  Plus, Home, MapPin, 
  TrendingUp, Users, ClipboardList, 
  PlusCircle, Activity, LayoutDashboard,
  Clock, CheckCircle, XCircle, MoreVertical,
  Trash2, Edit3, ExternalLink, IndianRupee
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { getLandlordProperties, getLandlordLeases, getLandlordPayments, deleteProperty, updatePropertyStatus } from '../services/api';
import toast from 'react-hot-toast';

const LandlordDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [properties, setProperties] = useState<any[]>([]);
  const [leases, setLeases] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const [props, leaseData, paymentData] = await Promise.all([
  getLandlordProperties(user._id || user.id),
  getLandlordLeases(),
  getLandlordPayments()
]);
        setProperties(props);
        setLeases(leaseData);
        setPayments(paymentData);
      } catch (err: any) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this property?')) return;
    try {
      await deleteProperty(id);
      setProperties(properties.filter(p => (p.propertyId._id || p.propertyId) !== id));
      toast.success('Property deleted');
    } catch (err) {
      toast.error('Failed to delete property');
    }
  };

  const handleStatusToggle = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'ACTIVE' ? 'RENTED' : 'ACTIVE';
      await updatePropertyStatus(id, newStatus);
      setProperties(properties.map(p => {
        const propId = p.propertyId._id || p.propertyId;
        if (propId === id) return { ...p, status: newStatus };
        return p;
      }));
      toast.success(`Status updated: ${newStatus}`);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  // ── PDF Download Handler ─────────────────────────────────────────
  const handleDownloadLease = async (leaseId: string) => {
    try {
      const token = localStorage.getItem('rentwise_token');
      const res = await fetch(`http://localhost:5000/api/pdf/lease/${leaseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to generate PDF');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RentWise_Lease_${leaseId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Lease PDF downloaded! 🎉');
    } catch (err) {
      toast.error('Could not generate PDF');
    }
  };

  const totalEarnings = payments
    .filter(p => p.paymentStatus === 'SUCCESS')
    .reduce((sum, p) => sum + p.amount, 0);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] font-inter">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-black uppercase tracking-widest text-slate-400">Syncing Portfolio...</p>
      </div>
    </div>
  );

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="bg-[#FAFAFA] min-h-screen pb-32 font-inter">
      <div className="container-custom py-12 px-4">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-16 gap-8">
          <div className="space-y-2">
            <span className="bg-primary/5 text-primary text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest ring-1 ring-primary/10">Premium Landlord</span>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Portfolio Engine</h1>
            <p className="text-slate-500 font-bold">Managing <span className="text-secondary">{properties.length} Assets</span> for {user?.fullName}</p>
          </div>
          <div className="flex gap-4">
            <button className="flex items-center gap-3 px-8 py-4 bg-white border border-slate-100 rounded-2xl font-black shadow-sm hover:shadow-xl transition-all">
              <Activity size={20} className="text-primary" /> Reports
            </button>
            <Link to="/create-property" className="flex items-center gap-3 px-8 py-4 bg-primary text-white rounded-2xl font-black shadow-2xl shadow-primary/20 hover:scale-105 transition-all">
              <PlusCircle size={20} /> List Asset
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <StatCard label="Live Ads" value={properties.filter(p => p.status === 'ACTIVE').length} growth="Global Reach" icon={<Home size={24} />} trend="up" />
          <StatCard label="Active Leases" value={leases.filter(l => l.status === 'ACTIVE').length} growth="98% Occ." icon={<ClipboardList size={24} />} trend="neutral" />
          <StatCard label="Total Revenue" value={`₹${(totalEarnings / 1000).toFixed(1)}K`} growth="Life-time" icon={<TrendingUp size={24} />} trend="up" />
          <StatCard label="Leads / Views" value={payments.length * 12} growth="+124 this week" icon={<Users size={24} />} trend="up" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">

            {/* Properties */}
            <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-10 border-b flex items-center justify-between bg-slate-50/50">
                <h3 className="text-2xl font-black text-slate-900">Your Inventory</h3>
                <div className="flex p-1 bg-white rounded-xl shadow-sm border border-slate-100">
                  <TabBtn active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label="Assets" />
                  <TabBtn active={activeTab === 'leases'} onClick={() => setActiveTab('leases')} label="Documents" />
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {properties.length > 0 ? properties.map(p => (
                  <PropertyRow
                    key={p.propertyId._id || p.propertyId}
                    property={p}
                    onDelete={() => handleDelete(p.propertyId._id || p.propertyId)}
                    onToggle={() => handleStatusToggle(p.propertyId._id || p.propertyId, p.status)}
                  />
                )) : (
                  <div className="p-24 text-center space-y-6">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300"><Home size={40} /></div>
                    <p className="text-slate-400 font-black uppercase text-xs tracking-widest">Inventory is empty</p>
                    <Link to="/create-property" className="btn btn-secondary inline-block px-8 py-3 rounded-xl font-black">List First Home</Link>
                  </div>
                )}
              </div>
            </div>

            {/* Leases Table */}
            <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-10 border-b bg-slate-50/50 flex justify-between items-center">
                <h3 className="text-2xl font-black text-slate-900">Lease Applications</h3>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-white px-4 py-1.5 rounded-full shadow-sm ring-1 ring-slate-100">
                  {leases.length} Active Requests
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#FCFCFC] border-b">
                    <tr className="text-left font-black text-[10px] uppercase tracking-[0.15em] text-slate-400">
                      <th className="px-10 py-6">Applicant</th>
                      <th className="px-10 py-6">Property</th>
                      <th className="px-10 py-6">Timeline</th>
                      <th className="px-10 py-6">Status</th>
                      <th className="px-10 py-6">Lease PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {leases.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-10 py-16 text-center text-slate-400 font-black text-xs uppercase tracking-widest">
                          No leases yet
                        </td>
                      </tr>
                    ) : leases.map(lease => (
                      <LeaseRow
                        key={lease._id}
                        lease={lease}
                        onDownloadPDF={() => handleDownloadLease(lease._id)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-8">
            <div className="bg-primary p-12 rounded-[40px] text-white overflow-hidden relative group">
              <div className="absolute -top-10 -right-10 bg-white/10 w-48 h-48 rounded-full blur-3xl group-hover:scale-125 transition-all"></div>
              <h3 className="text-3xl font-black mb-4 relative z-10">AI Optimization</h3>
              <p className="text-white/70 font-medium mb-10 relative z-10 leading-relaxed">
                Your properties are receiving 15% more visibility due to quality listings.
              </p>
              <button className="w-full py-4 bg-white text-primary rounded-2xl font-black shadow-2xl relative z-10 hover:scale-[1.02] transition-all">
                Upgrade Listing
              </button>
            </div>

            <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-100 space-y-8">
              <h4 className="text-xl font-black text-slate-900 flex items-center gap-3">
                <Activity size={20} className="text-secondary" /> Portfolio Health
              </h4>
              <HealthBar label="Payment Reliability" value={98} color="bg-primary" />
              <HealthBar label="Tenant Satisfaction" value={84} color="bg-secondary" />
              <HealthBar label="Market Visibility" value={72} color="bg-blue-500" />
            </div>

            <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-100 space-y-8">
              <h4 className="text-xl font-black text-slate-900 flex justify-between items-center">
                Payments
                <Link to="#" className="text-xs text-primary underline">All</Link>
              </h4>
              <div className="space-y-6">
                {payments.length === 0 ? (
                  <p className="text-slate-300 text-xs font-black uppercase tracking-widest text-center">No payments yet</p>
                ) : payments.slice(0, 4).map(p => (
                  <div key={p._id} className="flex justify-between items-center">
                    <div className="flex gap-4 items-center">
                      <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                        <TrendingUp size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">₹{p.amount.toLocaleString()}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{p.paymentType}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-slate-300">
                      {new Date(p.paymentDate).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

// ── Sub Components ────────────────────────────────────────────────────────────

const PropertyRow = ({ property, onDelete, onToggle }: any) => {
  const p = property.propertyId;
  return (
    <div className="p-10 flex items-center justify-between hover:bg-slate-50 transition-all group">
      <div className="flex items-center gap-8">
        <div className="w-24 h-24 rounded-3xl overflow-hidden shadow-2xl group-hover:scale-110 transition-transform duration-500">
          <img
            src={p.images?.[0] || 'https://images.unsplash.com/photo-1560448204-61dc36dc98c8?q=80&w=200'}
            className="w-full h-full object-cover" alt=""
          />
        </div>
        <div className="space-y-3">
          <h4 className="text-xl font-black text-slate-900 leading-tight">{p.title}</h4>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <MapPin size={12} className="text-primary" /> {p.location?.city}
            </span>
            <span className="flex items-center gap-1.5 text-[10px] font-black text-primary uppercase tracking-widest">
              <IndianRupee size={12} /> {property.monthlyRent?.toLocaleString()}
            </span>
          </div>
          <button
            onClick={onToggle}
            className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-[0.2em] transition-all shadow-sm ${property.status === 'ACTIVE' ? 'bg-green-50 text-green-700 ring-1 ring-green-100' : 'bg-orange-50 text-orange-700 ring-1 ring-orange-100'}`}
          >
            {property.status}
          </button>
        </div>
      </div>
      <div className="flex gap-4">
        <button className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-primary hover:border-primary/20 hover:shadow-xl transition-all">
          <Edit3 size={20} />
        </button>
        <button onClick={onDelete} className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-red-500 hover:border-red-100 hover:shadow-xl transition-all">
          <Trash2 size={20} />
        </button>
        <Link to={`/properties/${property._id}`} className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-secondary hover:border-secondary/20 hover:shadow-xl transition-all">
          <ExternalLink size={20} />
        </Link>
      </div>
    </div>
  );
};

const LeaseRow = ({ lease, onDownloadPDF }: any) => (
  <tr className="hover:bg-slate-50 transition-all">
    <td className="px-10 py-8">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center font-black text-primary text-xl shadow-sm border border-primary/5 capitalize">
          {lease.tenantId?.fullName?.[0] || 'T'}
        </div>
        <div>
          <p className="font-black text-slate-900">{lease.tenantId?.fullName || 'Tenant'}</p>
          <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">ID: {lease._id.slice(-6)}</p>
        </div>
      </div>
    </td>
    <td className="px-10 py-8 text-sm font-black text-slate-400 truncate max-w-[200px]">
      {lease.listingId?.propertyId?.title || 'Home Rental'}
    </td>
    <td className="px-10 py-8 text-xs font-black text-slate-300 uppercase tracking-widest">
      {new Date(lease.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
    </td>
    <td className="px-10 py-8">
      <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
        lease.status === 'ACTIVE' ? 'bg-green-50 text-green-700 ring-1 ring-green-100' :
        lease.status === 'PENDING' ? 'bg-orange-50 text-orange-700 ring-1 ring-orange-100' :
        'bg-slate-50 text-slate-400 ring-1 ring-slate-100'
      }`}>
        <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${lease.status === 'ACTIVE' ? 'bg-green-500' : 'bg-orange-500'}`}></div>
        {lease.status}
      </span>
    </td>
    {/* ── PDF Download Button ── */}
    <td className="px-10 py-8">
      <button
        onClick={onDownloadPDF}
        className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black rounded-xl transition-all active:scale-95"
      >
        <FileText size={14} /> Download PDF
      </button>
    </td>
  </tr>
);

const StatCard = ({ label, value, growth, icon, trend }: any) => (
  <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group">
    <div className="flex justify-between items-start mb-8">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform ${trend === 'up' ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-400'}`}>
        {icon}
      </div>
      <span className={`text-[10px] font-black px-3 py-1.5 rounded-lg ${trend === 'up' ? 'bg-green-50 text-green-700 ring-1 ring-green-100' : 'bg-slate-50 text-slate-400 ring-1 ring-slate-100'}`}>
        {growth}
      </span>
    </div>
    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{label}</p>
    <h4 className="text-4xl font-black text-slate-900 tracking-tight">{value}</h4>
  </div>
);

const HealthBar = ({ label, value, color }: any) => (
  <div className="space-y-2">
    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
      <span className="text-slate-400">{label}</span>
      <span className="text-slate-900">{value}%</span>
    </div>
    <div className="h-2.5 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
      <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 1 }} className={`h-full ${color} shadow-sm shadow-black/10`} />
    </div>
  </div>
);

const TabBtn = ({ active, onClick, label }: any) => (
  <button onClick={onClick} className={`px-6 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${active ? 'bg-white text-primary shadow-sm ring-1 ring-slate-100' : 'text-slate-400 hover:text-slate-600'}`}>
    {label}
  </button>
);

export default LandlordDashboard;