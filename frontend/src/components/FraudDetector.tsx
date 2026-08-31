import React, { useState } from 'react';
import { Shield, AlertTriangle, CheckCircle, Search, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface FraudResult {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'UNKNOWN';
  badge: string;
  color: string;
  signals: string[];
  predictedRent: number;
  actualRent: number;
  deviation: number;
  riskScore: number;
}

interface Props {
  city: string;
  bhkConfig: string;
  areaSqft: string;
  furnishing: string;
  floorNumber: string;
  monthlyRent: string;
}

const FraudDetector: React.FC<Props> = ({
  city, bhkConfig, areaSqft, furnishing, floorNumber, monthlyRent
}) => {
  const [result, setResult] = useState<FraudResult | null>(null);
  const [loading, setLoading] = useState(false);

  const canAnalyze = city && bhkConfig && areaSqft && furnishing && monthlyRent;

  const analyze = async () => {
    if (!canAnalyze) {
      toast.error('Fill all property details first');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('http://localhost:5000/api/predict-rent/detect-fraud', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city,
          bhkConfig,
          areaSqft: Number(areaSqft),
          furnishing,
          floorNumber: Number(floorNumber) || 0,
          monthlyRent: Number(monthlyRent)
        })
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      toast.error('Analysis failed — ML service offline');
    } finally {
      setLoading(false);
    }
  };

  const getBgColor = (level: string) => {
    if (level === 'LOW') return 'from-emerald-50 to-green-50 border-emerald-100';
    if (level === 'MEDIUM') return 'from-orange-50 to-amber-50 border-orange-100';
    if (level === 'HIGH') return 'from-red-50 to-rose-50 border-red-100';
    return 'from-slate-50 to-gray-50 border-slate-100';
  };

  const getIcon = (level: string) => {
    if (level === 'LOW') return <CheckCircle size={24} className="text-emerald-500" />;
    if (level === 'MEDIUM') return <Search size={24} className="text-orange-500" />;
    if (level === 'HIGH') return <AlertTriangle size={24} className="text-red-500" />;
    return <Shield size={24} className="text-slate-400" />;
  };

  const getScoreColor = (score: number) => {
    if (score < 20) return 'bg-emerald-500';
    if (score < 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className={`bg-gradient-to-br border-2 rounded-3xl p-8 space-y-5 ${result ? getBgColor(result.riskLevel) : 'from-slate-50 to-gray-50 border-slate-100'}`}>
      
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-red-500 rounded-2xl flex items-center justify-center">
          <Shield size={20} className="text-white" />
        </div>
        <div>
          <h4 className="font-black text-slate-900 text-lg">AI Fraud Detector</h4>
          <p className="text-xs text-slate-500 font-medium">
            Powered by RentWise ML — detects fake & suspicious listings
          </p>
        </div>
      </div>

      {/* Analyze Button */}
      <button
        type="button"
        onClick={analyze}
        disabled={loading || !canAnalyze}
        className="w-full py-4 bg-red-500 hover:bg-red-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black rounded-2xl transition-all flex items-center justify-center gap-3 active:scale-95"
      >
        {loading ? (
          <><Loader2 size={20} className="animate-spin" /> Analyzing Listing...</>
        ) : (
          <><Shield size={20} /> Check for Fraud</>
        )}
      </button>

      {!canAnalyze && (
        <p className="text-xs text-slate-400 font-medium text-center">
          Fill City, BHK, Area, Furnishing & Rent above to analyze
        </p>
      )}

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            {/* Badge */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getIcon(result.riskLevel)}
                <span className="font-black text-xl text-slate-900">{result.badge}</span>
              </div>
              <span className="text-sm font-black text-slate-500">
                Risk Score: {result.riskScore}/100
              </span>
            </div>

            {/* Risk Score Bar */}
            <div className="space-y-2">
              <div className="h-3 bg-white rounded-full overflow-hidden shadow-inner">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(result.riskScore, 100)}%` }}
                  transition={{ duration: 0.8 }}
                  className={`h-full rounded-full ${getScoreColor(result.riskScore)}`}
                />
              </div>
            </div>

            {/* Rent Comparison */}
            {result.predictedRent > 0 && (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">
                    Listed Rent
                  </p>
                  <p className="text-xl font-black text-slate-700">
                    ₹{result.actualRent?.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">
                    Market Rate
                  </p>
                  <p className="text-xl font-black text-emerald-600">
                    ₹{result.predictedRent?.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            )}

            {/* Deviation */}
            {result.deviation > 0 && (
              <p className="text-xs font-bold text-center text-slate-500">
                Listed rent is{' '}
                <span className={`font-black ${result.riskLevel === 'LOW' ? 'text-emerald-600' : 'text-red-500'}`}>
                  {result.deviation}% {result.actualRent < result.predictedRent ? 'below' : 'above'}
                </span>{' '}
                market rate
              </p>
            )}

            {/* Signals */}
            {result.signals.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                  Warning Signals:
                </p>
                {result.signals.map((signal, i) => (
                  <div key={i} className="flex items-start gap-2 bg-white rounded-xl p-3 shadow-sm">
                    <AlertTriangle size={14} className="text-orange-500 mt-0.5 shrink-0" />
                    <p className="text-xs font-bold text-slate-600">{signal}</p>
                  </div>
                ))}
              </div>
            )}

            {result.signals.length === 0 && result.riskLevel === 'LOW' && (
              <div className="flex items-center gap-2 bg-white rounded-xl p-3 shadow-sm">
                <CheckCircle size={14} className="text-emerald-500 shrink-0" />
                <p className="text-xs font-bold text-slate-600">
                  No suspicious patterns detected — listing looks genuine!
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FraudDetector;