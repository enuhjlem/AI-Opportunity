import { useState, useEffect } from 'react';
import { UseCase } from '../types';
import { evaluateUseCase } from '../preseededData';
import { X, ShieldAlert, Cpu, Coins, Calendar, Database, Sparkles, Sliders, Save, Trash2, AlertCircle, Loader2, Scale, ClipboardCheck } from 'lucide-react';

interface DetailPanelProps {
  useCase: UseCase | null;
  onClose: () => void;
  onUpdate: (updatedCase: UseCase) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function DetailPanel({ useCase, onClose, onUpdate, onDelete }: DetailPanelProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // AI Review states
  const [aiReviewLoading, setAiReviewLoading] = useState(false);
  const [aiReviewData, setAiReviewData] = useState<any | null>(null);
  const [aiReviewError, setAiReviewError] = useState('');

  // Calibration Form states
  const [reach, setReach] = useState(3);
  const [impact, setImpact] = useState(3);
  const [feasibility, setFeasibility] = useState(3);
  const [riskEthics, setRiskEthics] = useState(2);
  const [dataAvailability, setDataAvailability] = useState<UseCase['dataAvailability']>('Internal');

  // Sync state with selected useCase
  useEffect(() => {
    if (useCase) {
      setReach(useCase.reach);
      setImpact(useCase.impact);
      setFeasibility(useCase.feasibility);
      setRiskEthics(useCase.riskEthics);
      setDataAvailability(useCase.dataAvailability);
      setIsEditing(false); // Reset edit mode on item change
      setAiReviewData(null); // Clear previous audit report on select item change
      setAiReviewError('');
    }
  }, [useCase]);

  if (!useCase) return null;

  const handleAiReview = async () => {
    setAiReviewLoading(true);
    setAiReviewError('');
    setAiReviewData(null);
    try {
      const res = await fetch('/api/gemini/review-usecase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ useCase })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to analyze ethical risks.');
      }
      const data = await res.json();
      setAiReviewData(data);
    } catch (err: any) {
      setAiReviewError(err.message || 'Gemini Review Error. Ensure credentials are set.');
    } finally {
      setAiReviewLoading(false);
    }
  };

  // Calculators
  const tempEvaluation = evaluateUseCase({ reach, impact, feasibility, riskEthics });

  const handleSaveCheck = async () => {
    setSaveLoading(true);
    try {
      const updatedItem: UseCase = {
        ...useCase,
        reach,
        impact,
        feasibility,
        riskEthics,
        dataAvailability,
        score: tempEvaluation.score,
        status: tempEvaluation.status,
        updatedAt: new Date().toISOString()
      };
      await onUpdate(updatedItem);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteCheck = async () => {
    if (confirm(`Are you certain you want to retire this AI application opportunity ("${useCase.title}")? This is an irreversible compliance removal.`)) {
      setDeleteLoading(true);
      try {
        await onDelete(useCase.id);
        onClose();
      } catch (err) {
        console.error(err);
      } finally {
        setDeleteLoading(false);
      }
    }
  };

  // Human descriptive text tags for slider values
  const getReachDesc = (val: number) => {
    if (val === 5) return 'Enterprise-wide core integration';
    if (val === 4) return 'Multi-divisional workspace use';
    if (val === 3) return 'Collaborative departments';
    if (val === 2) return 'Single team operations';
    return 'Single task focus';
  };

  const getImpactDesc = (val: number) => {
    if (val === 5) return 'Strategic pivot / High transformation';
    if (val === 4) return 'Major overhead drop / High ROI';
    if (val === 3) return 'Solid efficiency growth metric';
    if (val === 2) return 'Local convenient improvements';
    return 'Incremental marginal boost';
  };

  const getFeasibilityDesc = (val: number) => {
    if (val === 5) return 'Out-of-the-box / simple widget integrations';
    if (val === 4) return 'Configurable software with clean API';
    if (val === 3) return 'Standard APIs requiring clean fields';
    if (val === 2) return 'Custom scripts with proprietary data cleans';
    return 'High-custom research & continuous training';
  };

  const getRiskDesc = (val: number) => {
    if (val === 5) return 'Critical Concerns: Automated career bias dangers / High security threat';
    if (val === 4) return 'Moderate-High Concern: Personal customer data processing';
    if (val === 3) return 'Moderate: Generated public text layouts';
    if (val === 2) return 'Low Focus: Safe standard enterprise productivity';
    return 'Null: Background statistical analytics';
  };

  // Recommendation Rationale explanation for Detail View
  const getExecutiveRationale = (status: UseCase['status'], val: number) => {
    switch (status) {
      case 'Pursue':
        return `This initiative returns an exceptional score of (${val}/5.0) reflecting massive organizational scale, healthy feasibility, and low governance liabilities. Recommended for immediate priority funding and team scheduling.`;
      case 'Pilot':
        return `This proposal score of (${val}/5.0) indicates solid ROI targets backed by safe risks. Deploying a lightweight technical proof-of-concept (POC) sandbox in a 30-day trial is advised before building full production code.`;
      case 'Refine':
        return `Though strategically valuable (Score: ${val}/5.0), this project faces either complex data integration friction or regulatory guidelines (Risk Score: ${riskEthics}/5). Back off deployment slightly, assigning engineering to refine scope and security controls first.`;
      case 'Park':
        return `With restricted organizational footprint or significant compliance hazards (Risk Score: ${riskEthics}/5, Overall Score: ${val}/5.0), this technology does not justify capital allocation and is shelved.`;
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-white border-l border-slate-200 shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-350">
      
      {/* Detail Slide Header */}
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white relative overflow-hidden">
        {/* Abstract design elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,rgba(99,102,241,0.2),transparent_70%)]"></div>

        <div className="relative z-10">
          <span className="text-[10px] font-mono tracking-widest text-indigo-400 font-bold uppercase">
            {useCase.department}
          </span>
          <h2 className="text-md md:text-lg font-display font-medium leading-tight mt-1 truncate max-w-[340px]">
            {useCase.title}
          </h2>
        </div>
        
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer relative z-10 hover:scale-105 transition-all"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Content Areas */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Compliance Core Summary Stats Widget */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase">Assessment Score</span>
              <p className="text-2xl font-display font-black text-slate-900 mt-1">
                {isEditing ? tempEvaluation.score : useCase.score} <span className="text-xs font-normal text-slate-500 font-sans">/ 5.0</span>
              </p>
            </div>
            <span className={`text-[10px] items-center font-bold px-1.5 py-0.5 rounded font-mono ${
              useCase.score >= 4 
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                : useCase.score >= 3
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'bg-slate-50 text-slate-700 border border-slate-200'
            }`}>
              RIFE Index
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase">Governance Decision</span>
              <p className={`text-base font-bold font-mono mt-1 uppercase ${
                (isEditing ? tempEvaluation.status : useCase.status) === 'Pursue' ? 'text-emerald-700 font-black' :
                (isEditing ? tempEvaluation.status : useCase.status) === 'Pilot' ? 'text-blue-700' :
                (isEditing ? tempEvaluation.status : useCase.status) === 'Refine' ? 'text-amber-700 font-black' : 'text-slate-500'
              }`}>
                {isEditing ? tempEvaluation.status : useCase.status}
              </p>
            </div>
          </div>
        </div>

        {/* Executive Actionable Briefing */}
        <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4">
          <h4 className="text-xs font-mono font-bold text-indigo-950 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="h-4 w-4 text-indigo-600" /> Compliance Scoring Rationale
          </h4>
          <p className="text-xs text-slate-700 leading-relaxed mt-2">
            {getExecutiveRationale(
              isEditing ? tempEvaluation.status : useCase.status,
              isEditing ? tempEvaluation.score : useCase.score
            )}
          </p>
        </div>

        {/* Scoring Metric Bars (Or Sliders when calibration mode active) */}
        <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-2 mb-2">
            <h4 className="text-xs font-mono font-bold text-slate-950 uppercase tracking-widest flex items-center gap-1.5">
              <Sliders className="h-4 w-4 text-slate-600" /> Assessment Calibration
            </h4>
            
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer font-mono flex items-center gap-0.5"
              >
                Toggle Calibrator
              </button>
            ) : (
              <button
                onClick={() => {
                  setReach(useCase.reach);
                  setImpact(useCase.impact);
                  setFeasibility(useCase.feasibility);
                  setRiskEthics(useCase.riskEthics);
                  setDataAvailability(useCase.dataAvailability);
                  setIsEditing(false);
                }}
                className="text-[11px] font-semibold text-slate-500 hover:text-slate-600 cursor-pointer font-mono"
              >
                Reset Attributes
              </button>
            )}
          </div>

          {/* Calibrator Active Form */}
          {isEditing ? (
            <div className="space-y-4">
              {/* Data readiness toggler */}
              <div>
                <span className="block text-[10px] font-mono font-bold text-slate-550 uppercase mb-2">
                  Update Corporate Data Readiness
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Public', 'Internal', 'Proprietary'] as const).map(opt => (
                    <button
                      key={opt}
                      onClick={() => setDataAvailability(opt)}
                      className={`text-xs py-1 rounded border cursor-pointer font-mono font-semibold transition-all ${
                        dataAvailability === opt
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reach Slider */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="font-semibold text-slate-700">Reach Scope</span>
                  <span className="font-bold text-slate-900">{reach} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={reach}
                  onChange={(e) => setReach(parseInt(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer h-1.5 bg-slate-100 rounded"
                />
                <p className="text-[10px] text-slate-500 mt-1 font-mono">{getReachDesc(reach)}</p>
              </div>

              {/* Impact Slider */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="font-semibold text-slate-700">Impact Gain ROI</span>
                  <span className="font-bold text-slate-900">{impact} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={impact}
                  onChange={(e) => setImpact(parseInt(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer h-1.5 bg-slate-100 rounded"
                />
                <p className="text-[10px] text-slate-500 mt-1 font-mono">{getImpactDesc(impact)}</p>
              </div>

              {/* Feasibility Slider */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="font-semibold text-slate-700">Feasibility Ease</span>
                  <span className="font-bold text-slate-900">{feasibility} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={feasibility}
                  onChange={(e) => setFeasibility(parseInt(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer h-1.5 bg-slate-100 rounded"
                />
                <p className="text-[10px] text-slate-500 mt-1 font-mono">{getFeasibilityDesc(feasibility)}</p>
              </div>

              {/* Risk Slider */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-1 text-rose-600">
                  <span className="font-semibold">Regulatory Risk Penalty</span>
                  <span className="font-bold">{riskEthics} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={riskEthics}
                  onChange={(e) => setRiskEthics(parseInt(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-100 rounded"
                />
                <p className="text-[10px] text-rose-600 mt-1">{getRiskDesc(riskEthics)}</p>
              </div>

              {/* Save Trigger Button */}
              <button
                onClick={handleSaveCheck}
                disabled={saveLoading}
                className="w-full mt-2 inline-flex items-center justify-center gap-1.5 bg-indigo-600 border border-indigo-700 text-white font-mono text-xs font-bold py-2 px-3 rounded-lg hover:bg-indigo-700 cursor-pointer active:scale-95 transition-all"
              >
                <Save className="h-4 w-4" /> Save Score Recalibrations
              </button>
            </div>
          ) : (
            /* Show Static Metric progress bars when not calibrating */
            <div className="space-y-4 text-xs font-mono">
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-500">Corporate Reach Index (20%)</span>
                  <span className="font-bold text-slate-900">{useCase.reach} / 5</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded overflow-hidden">
                  <div className="bg-slate-700 h-full rounded" style={{ width: `${(useCase.reach/5)*100}%` }}></div>
                </div>
                <span className="text-[9px] text-slate-400 font-sans mt-0.5 block">{getReachDesc(useCase.reach)}</span>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-500">Commercial Impact ROI (35%)</span>
                  <span className="font-bold text-slate-900">{useCase.impact} / 5</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded overflow-hidden">
                  <div className="bg-slate-900 h-full rounded" style={{ width: `${(useCase.impact/5)*100}%` }}></div>
                </div>
                <span className="text-[9px] text-slate-400 font-sans mt-0.5 block">{getImpactDesc(useCase.impact)}</span>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-500">Technical Feasibility (25%)</span>
                  <span className="font-bold text-slate-900">{useCase.feasibility} / 5</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded overflow-hidden">
                  <div className="bg-indigo-650 h-full rounded" style={{ width: `${(useCase.feasibility/5)*100}%` }}></div>
                </div>
                <span className="text-[9px] text-slate-400 font-sans mt-0.5 block">{getFeasibilityDesc(useCase.feasibility)}</span>
              </div>

              <div>
                <div className="flex justify-between mb-1.5 text-rose-700">
                  <span>Ethics & Boundary Penalties (20%)</span>
                  <span className="font-bold">{useCase.riskEthics} / 5</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded overflow-hidden">
                  <div className="bg-rose-500 h-full rounded" style={{ width: `${(useCase.riskEthics/5)*100}%` }}></div>
                </div>
                <span className="text-[9px] text-rose-600 font-sans mt-0.5 block">{getRiskDesc(useCase.riskEthics)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Detailed Attribute Blocks */}
        <div className="space-y-4">
          {/* Executive Summary Paragraph */}
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              1. Commercial Overview
            </span>
            <p className="text-xs text-slate-800 leading-relaxed mt-1 select-all bg-slate-50 p-3 rounded-lg border">
              {useCase.description}
            </p>
          </div>

          {/* Problem Statement Block */}
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <ShieldAlert className="h-3.5 w-3.5 text-slate-400" /> 2. Targeted Obstacles & Problem Statements
            </span>
            <p className="text-xs text-slate-800 leading-relaxed mt-1 bg-slate-50 p-3 rounded-lg border">
              {useCase.problemStatement}
            </p>
          </div>

          {/* Technology Vector Spec */}
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Cpu className="h-3.5 w-3.5 text-slate-400" /> 3. Target Technology Integration Architecture
            </span>
            <p className="text-xs text-slate-800 leading-relaxed mt-1 font-mono bg-slate-50 p-3 rounded-lg border">
              {useCase.proposedTech}
            </p>
          </div>

          {/* Value Yield */}
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Coins className="h-3.5 w-3.5 text-slate-400" /> 4. Expected Commercial Value / Returns
            </span>
            <p className="text-xs text-slate-800 leading-relaxed mt-1 bg-slate-50 p-3 rounded-lg border">
              {useCase.businessValue}
            </p>
          </div>

          {/* Data Class */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
            <Database className="h-4 w-4 text-slate-400" />
            <span>Data Readiness Standard:</span>
            <strong className="text-slate-800">{useCase.dataAvailability} Classification</strong>
          </div>
        </div>
      </div>

      {/* Detail Slide Footer controls (Delete/Retire) */}
      <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
        <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" /> Registered: {new Date(useCase.createdAt).toLocaleDateString()}
        </div>

        <button
          onClick={handleDeleteCheck}
          disabled={deleteLoading}
          className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 px-3 py-2 rounded-lg cursor-pointer transition-all active:scale-95 disabled:opacity-55"
        >
          <Trash2 className="h-3.5 w-3.5" /> Retire Initiative
        </button>
      </div>

    </div>
  );
}
