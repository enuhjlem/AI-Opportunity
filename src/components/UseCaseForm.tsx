import React, { useState, useEffect } from 'react';
import { DEPARTMENTS, UseCase } from '../types';
import { evaluateUseCase } from '../preseededData';
import { FileText, Cpu, Coins, ShieldAlert, Award, PlayCircle, Loader2, Sparkles } from 'lucide-react';

interface UseCaseFormProps {
  onSubmit: (formData: any) => Promise<void>;
}

export default function UseCaseForm({ onSubmit }: UseCaseFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // AI draft states
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiSeed, setAiSeed] = useState('');
  const [aiSuccessMessage, setAiSuccessMessage] = useState('');

  // Field States
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Information Technology');
  const [description, setDescription] = useState('');
  const [problemStatement, setProblemStatement] = useState('');
  const [proposedTech, setProposedTech] = useState('');
  const [businessValue, setBusinessValue] = useState('');
  const [dataAvailability, setDataAvailability] = useState<UseCase['dataAvailability']>('Internal');

  // Sliders
  const [reach, setReach] = useState(3);
  const [impact, setImpact] = useState(3);
  const [feasibility, setFeasibility] = useState(3);
  const [riskEthics, setRiskEthics] = useState(2);

  // Live Score Preview
  const [liveEvaluation, setLiveEvaluation] = useState({ score: 3, status: 'Pilot' as UseCase['status'] });

  useEffect(() => {
    const evalResult = evaluateUseCase({
      reach,
      impact,
      feasibility,
      riskEthics
    });
    setLiveEvaluation(evalResult);
  }, [reach, impact, feasibility, riskEthics]);

  const handleAiGenerate = async () => {
    if (!aiSeed.trim()) {
      setErrorMsg('Please specify a brief idea for the AI initiative first.');
      return;
    }
    setAiGenerating(true);
    setErrorMsg('');
    setAiSuccessMessage('');
    try {
      const res = await fetch('/api/gemini/generate-usecase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiSeed })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Gemini processing failed.');
      }
      const data = await res.json();
      
      // Update form values with AI suggestions
      setTitle(data.title || '');
      setDepartment(data.department || 'Information Technology');
      setDescription(data.description || '');
      setProblemStatement(data.problemStatement || '');
      setProposedTech(data.proposedTech || '');
      setBusinessValue(data.businessValue || '');
      setDataAvailability(data.dataAvailability || 'Internal');
      setReach(data.reach !== undefined ? Number(data.reach) : 3);
      setImpact(data.impact !== undefined ? Number(data.impact) : 3);
      setFeasibility(data.feasibility !== undefined ? Number(data.feasibility) : 3);
      setRiskEthics(data.riskEthics !== undefined ? Number(data.riskEthics) : 2);
      
      setAiSuccessMessage('Gemini AI successfully crafted a complete strategic usecase blueprint below! Review metrics and details before publishing.');
      // Auto-expire success message
      setTimeout(() => setAiSuccessMessage(''), 8000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred during AI generation. Make sure GEMINI_API_KEY is configured.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccess(false);

    // Simple validations
    if (!title.trim()) {
      setErrorMsg('Use Case Title is required.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Description is required.');
      return;
    }
    if (!problemStatement.trim()) {
      setErrorMsg('Problem Statement is required. Help us understand the target paint point.');
      return;
    }
    if (!proposedTech.trim()) {
      setErrorMsg('Proposed AI Tech is required. Specify models, SDKs, or tools.');
      return;
    }
    if (!businessValue.trim()) {
      setErrorMsg('Expected Business Value is required. Clear ROI or strategic metric focus is essential.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title,
        department,
        description,
        problemStatement,
        proposedTech,
        businessValue,
        dataAvailability,
        reach,
        impact,
        feasibility,
        riskEthics,
        changedBy: 'Executive Assessor'
      });

      // Clear Form on Success
      setTitle('');
      setDescription('');
      setProblemStatement('');
      setProposedTech('');
      setBusinessValue('');
      setDataAvailability('Internal');
      setReach(3);
      setImpact(3);
      setFeasibility(3);
      setRiskEthics(2);
      
      setSuccess(true);
      // Auto-expire success alert after 5 seconds
      setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred logging this AI initiative.');
    } finally {
      setSubmitting(false);
    }
  };

  // Human descriptive text tags for slider values
  const getReachDesc = (val: number) => {
    if (val === 5) return 'Enterprise-wide core integration';
    if (val === 4) return 'Multi-divisional workspace use';
    if (val === 3) return 'Collaborative departments (some coordination)';
    if (val === 2) return 'Single team / operations workflow target';
    return 'Single user / local tasks (limited footprint)';
  };

  const getImpactDesc = (val: number) => {
    if (val === 5) return 'Strategic pivot / massive new digital system';
    if (val === 4) return 'Major structural overhead reduction / High ROI';
    if (val === 3) return 'Solid double digit efficiency increase';
    if (val === 2) return 'Moderate local speed enhancements';
    return 'Incremental marginal convenience gain';
  };

  const getFeasibilityDesc = (val: number) => {
    if (val === 5) return 'Out of the box plugins / Simple widget dropin';
    if (val === 4) return 'Off-the-shelf package / low configuration constraints';
    if (val === 3) return 'Standard API integration / partial data cleaning';
    if (val === 2) return 'Custom pipelines / significant data preprocessing';
    return 'High-custom research / complex training requirements';
  };

  const getRiskDesc = (val: number) => {
    if (val === 5) return 'High ethical concern / automated candidate selection / compliance audit';
    if (val === 4) return 'Sensitive data storage / compliance exposure';
    if (val === 3) return 'Client-facing generation (requires manual control)';
    if (val === 2) return 'Internal task assistant / low data lookup';
    return 'Zero risk / background statistical processing';
  };

  const getStatusExplanation = (status: UseCase['status']) => {
    switch (status) {
      case 'Pursue':
        return 'High Potential, High Feasibility, and Minimal Risk. Highly recommended to pursue this quarter.';
      case 'Pilot':
        return 'Balanced metrics. Execute a quick sandbox prototype first to check technical constraints.';
      case 'Refine':
        return 'High strategic value, but suffers from low feasibility score or higher risk parameters. Requires refined design.';
      case 'Park':
        return 'Low expected reach/impact, or carries high governance risk factors. Marked as non-viable at this time.';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Input Form Column */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="border-b border-indigo-100 pb-4 mb-5">
          <h3 className="text-lg font-display font-medium text-slate-900">Governance-Aligned Use Case Intake Form</h3>
          <p className="text-xs text-slate-500 mt-1">
            Submit an AI opportunity initiative. Governance logs are automatically initialized based on these structural properties.
          </p>
        </div>

        {/* 💡 Executive Quick Draft (Gemini AI Powered) */}
        <div className="bg-gradient-to-br from-indigo-50/70 via-blue-55/40 to-white border border-indigo-200/50 rounded-xl p-4.5 mb-6 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[8px] font-mono font-bold uppercase rounded-bl border-l border-b border-indigo-200">
            Powered by Gemini
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 font-display mb-2">
            <Sparkles className="h-4 w-4 text-indigo-600 animate-pulse animate-duration-1000" />
            <span>AI Fast Drafter — Smart Copilot</span>
          </div>
          <p className="text-[11px] text-slate-600 mb-3 leading-relaxed">
            Enter a raw opportunity idea below. The Gemini AI copilot will write a professional strategic description, problem statement, proposed technology stack, and estimate RIFE scores instantly!
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. A resumes scanner to help HR select safe matching candidates..."
              value={aiSeed}
              onChange={(e) => setAiSeed(e.target.value)}
              disabled={aiGenerating}
              className="flex-1 min-w-0 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={handleAiGenerate}
              disabled={aiGenerating || !aiSeed.trim()}
              className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-slate-900 hover:scale-[1.02] active:scale-[0.98] text-white text-[11px] font-semibold px-3.5 py-2 rounded-lg cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed select-none whitespace-nowrap shadow-sm"
            >
              {aiGenerating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Drafting...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" /> Auto-Draft Opportunity
                </>
              )}
            </button>
          </div>
        </div>

        {aiSuccessMessage && (
          <div className="mb-5 p-3.5 bg-indigo-50 border border-indigo-200 text-indigo-950 text-xs rounded-xl flex items-start gap-2">
            <Sparkles className="h-4 w-4 text-indigo-650 mt-0.5 shrink-0 animate-pulse" />
            <span className="leading-relaxed">{aiSuccessMessage}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-mono">
            <strong>Intake Validation Failure:</strong> {errorMsg}
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg">
            <h4 className="font-semibold text-emerald-950 font-display">Success! Initiative Successfully Logged</h4>
            <p className="mt-1">
              Your AI initiative has been calculated, formatted, and added to the official executive ledger catalog and audit trails.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title & Department */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 font-mono">
                Initiative Title
              </label>
              <input
                type="text"
                placeholder="e.g. Automated Invoice Processing (OCR)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 font-mono">
                Target Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all bg-white"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description & Problem Statement */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 font-mono flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-slate-400" /> Executive Description & Brief
            </label>
            <textarea
              rows={2}
              placeholder="Provide a high-level summary of what the AI does for team workflow..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 font-mono flex items-center gap-1">
              <ShieldAlert className="h-3.5 w-3.5 text-slate-400" /> Organizational Problem Statement
            </label>
            <textarea
              rows={2}
              placeholder="What immediate pain point, delay, or financial friction is this resolving? Why evaluate now?"
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all"
            />
          </div>

          {/* Proposed Tech Stack & Expected Business Value */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 font-mono flex items-center gap-1">
                <Cpu className="h-3.5 w-3.5 text-slate-400" /> Proposed Target Technology
              </label>
              <input
                type="text"
                placeholder="e.g. OpenAI GPT-4o API, Llama-3, custom PyTorch models"
                value={proposedTech}
                onChange={(e) => setProposedTech(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 font-mono flex items-center gap-1">
                <Coins className="h-3.5 w-3.5 text-slate-400" /> Expected Business Value / ROI
              </label>
              <input
                type="text"
                placeholder="e.g. Cuts support times by 40% (est $45k/year)"
                value={businessValue}
                onChange={(e) => setBusinessValue(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all"
              />
            </div>
          </div>

          {/* Data Availability Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
              Corporate Data Readiness (Availability)
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['Public', 'Internal', 'Proprietary'] as const).map((opt) => (
                <label
                  key={opt}
                  className={`flex flex-col p-2 border rounded-lg cursor-pointer text-center select-none transition-all ${
                    dataAvailability === opt
                      ? 'bg-slate-900 text-white border-slate-900 font-medium'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs">{opt}</span>
                  <span className={`text-[9px] mt-0.5 ${dataAvailability === opt ? 'text-slate-300' : 'text-slate-400'}`}>
                    {opt === 'Public' && 'API/External Web data'}
                    {opt === 'Internal' && 'Protected private database'}
                    {opt === 'Proprietary' && 'Sensitive / Core IP'}
                  </span>
                  <input
                    type="radio"
                    name="dataAvailability"
                    value={opt}
                    checked={dataAvailability === opt}
                    onChange={() => setDataAvailability(opt)}
                    className="sr-only"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Scoring Sliders Section */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-4">
            <h4 className="text-xs font-bold font-mono text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="h-4 w-4 text-indigo-600" /> Metric Assessment Sliders (1-5 scales)
            </h4>

            {/* Reach Slider */}
            <div>
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-xs font-bold text-slate-700">Reach (Scale of Impact)</span>
                <span className="text-sm font-mono font-bold text-slate-900 px-1.5 bg-white border rounded">
                  {reach} / 5
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={reach}
                onChange={(e) => setReach(parseInt(e.target.value))}
                className="w-full accent-slate-900 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
              />
              <p className="text-[10px] text-slate-500 mt-1 font-medium">{getReachDesc(reach)}</p>
            </div>

            {/* Impact Slider */}
            <div>
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-xs font-bold text-slate-700">Impact (ROI Gain Value)</span>
                <span className="text-sm font-mono font-bold text-slate-900 px-1.5 bg-white border rounded">
                  {impact} / 5
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={impact}
                onChange={(e) => setImpact(parseInt(e.target.value))}
                className="w-full accent-slate-900 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
              />
              <p className="text-[10px] text-slate-500 mt-1 font-medium">{getImpactDesc(impact)}</p>
            </div>

            {/* Feasibility Slider */}
            <div>
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-xs font-bold text-slate-700">Feasibility (Technical Ease)</span>
                <span className="text-sm font-mono font-bold text-slate-900 px-1.5 bg-white border rounded">
                  {feasibility} / 5
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={feasibility}
                onChange={(e) => setFeasibility(parseInt(e.target.value))}
                className="w-full accent-slate-900 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
              />
              <p className="text-[10px] text-slate-500 mt-1 font-medium">{getFeasibilityDesc(feasibility)}</p>
            </div>

            {/* Risk Slider */}
            <div>
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-xs font-bold text-slate-755">Compliance / Risk Penalty Score</span>
                <span className="text-sm font-mono font-bold text-rose-600 px-1.5 bg-white border rounded border-rose-200">
                  {riskEthics} / 5
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={riskEthics}
                onChange={(e) => setRiskEthics(parseInt(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
              />
              <p className="text-[10px] text-rose-600 mt-1 font-medium">{getRiskDesc(riskEthics)}</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex justify-center items-center gap-2 bg-slate-900 hover:bg-slate-950 text-white font-display font-medium text-sm py-3 px-4 rounded-lg shadow-sm focus:ring-2 focus:ring-slate-900 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Publishing Submission...
              </>
            ) : (
              'Submit AI Use Case & Calculate Recommendation'
            )}
          </button>
        </form>
      </div>

      {/* Live Preview Gauge Column */}
      <div className="lg:col-span-5 flex flex-col justify-start">
        <div className="bg-slate-900 text-white border border-slate-800 rounded-xl p-6 shadow-xl sticky top-4 overflow-hidden relative group">
          {/* Subtle background abstract matrix lines */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.15),transparent_60%)]"></div>
          
          <div className="relative">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <span className="text-xs font-mono tracking-widest text-indigo-400 font-bold uppercase">
                Governance SandBox
              </span>
              <span className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wide bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                <PlayCircle className="h-3 w-3 text-emerald-500 animate-pulse" /> Live Tracker
              </span>
            </div>

            {/* Circular score display */}
            <div className="py-8 flex flex-col items-center justify-center">
              <div className="relative flex items-center justify-center w-36 h-36 rounded-full border-4 border-slate-800 bg-slate-950/80 shadow-inner">
                {/* Dynamically scale border ring color if Pursue vs Park */}
                <div className={`absolute inset-0 rounded-full border-4 ${
                  liveEvaluation.status === 'Pursue' 
                    ? 'border-emerald-500 opacity-60' 
                    : liveEvaluation.status === 'Pilot'
                      ? 'border-blue-500 opacity-60'
                      : liveEvaluation.status === 'Refine'
                        ? 'border-amber-500 opacity-60'
                        : 'border-slate-500 opacity-60'
                }`}></div>

                <div className="text-center z-10">
                  <span className="block text-4xl font-display font-black tracking-tight self-center">
                    {liveEvaluation.score}
                  </span>
                  <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-1">
                    RIFE Score
                  </span>
                </div>
              </div>

              {/* Status Ribbon */}
              <div className="mt-6 text-center">
                <span className={`inline-block text-sm px-4 py-1.5 rounded-full font-mono font-bold tracking-widest border shadow-sm ${
                  liveEvaluation.status === 'Pursue'
                    ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                    : liveEvaluation.status === 'Pilot'
                      ? 'bg-blue-950/80 text-blue-400 border-blue-800'
                      : liveEvaluation.status === 'Refine'
                        ? 'bg-amber-950/80 text-amber-500 border-amber-800'
                        : 'bg-slate-950/80 text-slate-400 border-slate-700'
                }`}>
                  RECOMMEND STATUS: {liveEvaluation.status.toUpperCase()}
                </span>
                <p className="text-xs text-slate-300 mt-3 px-4 font-sans leading-relaxed max-w-sm">
                  {getStatusExplanation(liveEvaluation.status)}
                </p>
              </div>
            </div>

            {/* Structural Equation Breakdown Info */}
            <div className="mt-4 pt-4 border-t border-slate-800 bg-slate-950/40 rounded-lg p-3 space-y-2">
              <h5 className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold mb-2">
                Core Weights Matrix Breakdown:
              </h5>
              
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Reach (20%)</span>
                <span className="text-slate-200">{reach} / 5</span>
              </div>
              <div className="w-full bg-slate-800 h-1 rounded overflow-hidden">
                <div className="bg-slate-400 h-full" style={{ width: `${(reach/5)*100}%` }}></div>
              </div>

              <div className="flex justify-between text-xs font-mono mt-1">
                <span className="text-slate-400">Impact (35%)</span>
                <span className="text-slate-200">{impact} / 5</span>
              </div>
              <div className="w-full bg-slate-800 h-1 rounded overflow-hidden">
                <div className="bg-white h-full" style={{ width: `${(impact/5)*100}%` }}></div>
              </div>

              <div className="flex justify-between text-xs font-mono mt-1">
                <span className="text-slate-400">Feasibility (25%)</span>
                <span className="text-slate-200">{feasibility} / 5</span>
              </div>
              <div className="w-full bg-slate-800 h-1 rounded overflow-hidden">
                <div className="bg-indigo-400 h-full" style={{ width: `${(feasibility/5)*100}%` }}></div>
              </div>

              <div className="flex justify-between text-xs font-mono mt-1">
                <span className="text-slate-400">Risk Mitigation Score (20% - Inverted)</span>
                <span className="text-rose-400 font-bold">{6 - riskEthics} / 5 (Penalty: {riskEthics})</span>
              </div>
              <div className="w-full bg-slate-800 h-1 rounded overflow-hidden">
                <div className="bg-rose-400 h-full" style={{ width: `${((6 - riskEthics)/5)*100}%` }}></div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 font-mono text-center mt-4">
              *Formula: (Reach × 0.2) + (Impact × 0.35) + (Feasibility × 0.25) + ((6 - Risk) × 0.2)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
