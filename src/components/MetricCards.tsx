import { UseCase } from '../types';
import { Layers, CheckCircle, AlertTriangle, Database } from 'lucide-react';

interface MetricCardsProps {
  useCases: UseCase[];
}

export default function MetricCards({ useCases }: MetricCardsProps) {
  const total = useCases.length;
  
  // Calculate average score of all active cases
  const avgScore = total > 0 
    ? parseFloat((useCases.reduce((acc, curr) => acc + curr.score, 0) / total).toFixed(2)) 
    : 0;

  // Calculate Pursue rate
  const pursueCount = useCases.filter(u => u.status === 'Pursue').length;
  const pursueRate = total > 0 ? Math.round((pursueCount / total) * 100) : 0;

  // Average Risk scale (1-5)
  const avgRisk = total > 0 
    ? parseFloat((useCases.reduce((acc, curr) => acc + curr.riskEthics, 0) / total).toFixed(1)) 
    : 0;

  // Determine Overall Risk Level Text
  let riskLevel = 'Low';
  let riskColor = 'text-emerald-600 bg-emerald-50 border-emerald-200';
  if (avgRisk > 3.5) {
    riskLevel = 'Critical';
    riskColor = 'text-rose-600 bg-rose-50 border-rose-200';
  } else if (avgRisk >= 2.5) {
    riskLevel = 'Moderate';
    riskColor = 'text-amber-600 bg-amber-50 border-amber-200';
  }

  // Count Data Readiness
  const proprietaryCount = useCases.filter(u => u.dataAvailability === 'Proprietary').length;
  const internalCount = useCases.filter(u => u.dataAvailability === 'Internal').length;
  const publicCount = useCases.filter(u => u.dataAvailability === 'Public').length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Total Initiatives */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02),0_10px_20px_rgba(0,0,0,0.015)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04),0_12px_24px_rgba(0,0,0,0.02)] hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-1.2 h-full bg-slate-900"></div>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">Catalog Volume</p>
            <h3 className="text-3xl font-display font-bold text-slate-900 mt-2.5 tracking-tight">{total}</h3>
            <p className="text-xs text-slate-500 mt-1.5 font-medium">Logged AI Initiatives</p>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 group-hover:bg-slate-100/70 transition-colors">
            <Layers className="h-5 w-5 text-slate-700" />
          </div>
        </div>
      </div>

      {/* Pursue / Viability Ratio */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02),0_10px_20px_rgba(0,0,0,0.015)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04),0_12px_24px_rgba(0,0,0,0.02)] hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-1.2 h-full bg-emerald-600"></div>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">Pursue Rate</p>
            <h3 className="text-3xl font-display font-bold text-emerald-600 mt-2.5 tracking-tight">{pursueRate}%</h3>
            <p className="text-xs text-slate-500 mt-1.5 font-medium">
              {pursueCount} of {total} flagged as <span className="text-emerald-600 font-bold font-mono">PURSUE</span>
            </p>
          </div>
          <div className="p-2.5 bg-emerald-50/70 rounded-xl border border-emerald-100/55 group-hover:bg-emerald-55/80 transition-colors">
            <CheckCircle className="h-5 w-5 text-emerald-600" />
          </div>
        </div>
      </div>

      {/* Average Governance Risk Index */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02),0_10px_20px_rgba(0,0,0,0.015)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04),0_12px_24px_rgba(0,0,0,0.02)] hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-1.2 h-full bg-amber-500"></div>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">Compliance Risk</p>
            <div className="flex items-baseline gap-2 mt-2.5">
              <h3 className="text-3xl font-display font-bold text-slate-900 tracking-tight">{avgRisk}</h3>
              <span className={`text-[9px] uppercase tracking-wider font-mono font-bold px-2 py-0.5 rounded-md border ${riskColor}`}>
                {riskLevel}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-medium">Ethics index mean (1-5)</p>
          </div>
          <div className="p-2.5 bg-amber-50/70 rounded-xl border border-amber-100/55 group-hover:bg-amber-100/80 transition-colors">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          </div>
        </div>
      </div>

      {/* Data Readiness Mix */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02),0_10px_20px_rgba(0,0,0,0.015)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04),0_12px_24px_rgba(0,0,0,0.02)] hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-1.2 h-full bg-blue-600"></div>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">Data Classifications</p>
            <h3 className="text-3xl font-display font-bold text-slate-900 mt-2.5 tracking-tight">
              {proprietaryCount} <span className="text-xs font-sans font-normal text-slate-400">prop.</span>
            </h3>
            <div className="flex gap-2 items-center mt-1.5 text-[10px] text-slate-500 font-mono font-medium">
              <span className="text-blue-600">{internalCount} Int</span>
              <span className="text-slate-300">•</span>
              <span className="text-purple-600">{publicCount} Pub</span>
            </div>
          </div>
          <div className="p-2.5 bg-blue-50/70 rounded-xl border border-blue-100/55 group-hover:bg-blue-100/80 transition-colors">
            <Database className="h-5 w-5 text-blue-600" />
          </div>
        </div>
      </div>
    </div>
  );
}
