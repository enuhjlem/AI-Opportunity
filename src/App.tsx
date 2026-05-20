import { useState, useEffect } from 'react';
import { UseCase, AuditLog } from './types';
import MetricCards from './components/MetricCards';
import UseCaseTable from './components/UseCaseTable';
import UseCaseForm from './components/UseCaseForm';
import AuditTrail from './components/AuditTrail';
import DetailPanel from './components/DetailPanel';
import { Library, PlusCircle, ShieldCheck, HelpCircle, Activity, Sparkles, Building2 } from 'lucide-react';

export default function App() {
  const [useCases, setUseCases] = useState<UseCase[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [activeTab, setActiveTab] = useState<'discover' | 'submit' | 'audit'>('discover');
  
  // Selected detail panel element
  const [selectedCase, setSelectedCase] = useState<UseCase | null>(null);

  // General state
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch use cases and audit logs
  const refreshData = async () => {
    try {
      const [resCases, resAudits] = await Promise.all([
        fetch('/api/usecases'),
        fetch('/api/audits')
      ]);

      if (!resCases.ok || !resAudits.ok) {
        throw new Error('Server returned an error status refreshing dataset.');
      }

      const listCases = await resCases.json();
      const listAudits = await resAudits.json();

      setUseCases(listCases);
      setLogs(listAudits);
      setErrorMsg(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Failed to sync with the backend database. Retrying client-side state...');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Creation Action Handler
  const handleCreateUseCase = async (formData: any) => {
    const res = await fetch('/api/usecases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to register the use case.');
    }

    // Refresh everything
    await refreshData();
    // Redirect to Discovery Panel to view lists instantly
    setActiveTab('discover');
  };

  // Calibration/Update Action Handler
  const handleUpdateUseCase = async (updatedCase: UseCase) => {
    const res = await fetch(`/api/usecases/${updatedCase.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...updatedCase,
        changedBy: 'Governance Board Boardroom'
      })
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to update use case assessment.');
    }

    const savedVersion = await res.json();
    setUseCases(useCases.map(item => item.id === savedVersion.id ? savedVersion : item));
    setSelectedCase(savedVersion); // Enforce state refresh in detail panel
    
    // Refresh audit logs
    const resAudits = await fetch('/api/audits');
    if (resAudits.ok) {
      setLogs(await resAudits.json());
    }
  };

  // Archive/Retire Action Handler
  const handleDeleteUseCase = async (id: string) => {
    const res = await fetch(`/api/usecases/${id}?changedBy=Corporate Oversight Officer`, {
      method: 'DELETE'
    });

    if (!res.ok) {
      throw new Error('Failed to retire initiative.');
    }

    await refreshData();
    setSelectedCase(null);
  };

  // Reset Server db state to default Preseeds
  const handleResetState = async () => {
    const res = await fetch('/api/reset', { method: 'POST' });
    if (!res.ok) {
      throw new Error('Failed to reset enterprise state.');
    }
    await refreshData();
    setSelectedCase(null);
    setActiveTab('discover');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col antialiased">
      
      {/* Dynamic top safety border banner */}
      <div className="h-1.5 bg-gradient-to-r from-indigo-700 via-purple-600 to-rose-500 w-full"></div>

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-6 flex-1 flex flex-col">
        
        {/* Navigation & Logo Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 mb-6 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-md flex items-center justify-center">
              <Building2 className="h-6 w-6 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-display font-black tracking-tight text-slate-900">
                  AI Opportunity Hub
                </h1>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200 self-center">
                  v1.0.0
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Enterprise AI Strategy, Valuation Scoring, and Regulatory Governance Portal
              </p>
            </div>
          </div>

          {/* Quick Info */}
          <div className="hidden lg:flex items-center gap-5 text-right font-mono">
            <div className="text-xs">
              <span className="block text-slate-400 text-[9px] uppercase font-bold">Standard Formula</span>
              <span className="text-slate-700 font-semibold">RIFE + Decimating Risk</span>
            </div>
            <div className="h-7 w-px bg-slate-200"></div>
            <div className="text-xs">
              <span className="block text-slate-400 text-[9px] uppercase font-bold">Auditor Desk</span>
              <span className="text-slate-900 font-semibold flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" /> Compliant Active
              </span>
            </div>
          </div>
        </header>

        {/* Global Error Banner */}
        {errorMsg && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-lg font-mono flex items-center gap-2">
            <Activity className="h-4 w-4 text-amber-600 animate-spin" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Executive KPI overview dashboard row */}
        {!loading && <MetricCards useCases={useCases} />}

        {/* Tabs and Navigation Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-300/65 pb-px">
          <div className="flex gap-2.5 flex-wrap">
            {/* Discover Tab Button */}
            <button
              id="tab-discover"
              onClick={() => {
                setActiveTab('discover');
                setSelectedCase(null);
              }}
              className={`flex items-center gap-2 px-4 py-3 relative cursor-pointer font-medium text-xs md:text-sm transition-all focus:outline-none ${
                activeTab === 'discover'
                  ? 'text-slate-950 font-bold border-b-2 border-slate-900'
                  : 'text-slate-500 hover:text-slate-700 font-normal'
              }`}
            >
              <Library className="h-4 w-4" /> Discovery Library
            </button>

            {/* Strategic Evaluator Form Tab Button */}
            <button
              id="tab-submit"
              onClick={() => {
                setActiveTab('submit');
                setSelectedCase(null);
              }}
              className={`flex items-center gap-2 px-4 py-3 relative cursor-pointer font-medium text-xs md:text-sm transition-all focus:outline-none ${
                activeTab === 'submit'
                  ? 'text-slate-950 font-bold border-b-2 border-slate-900'
                  : 'text-slate-500 hover:text-slate-700 font-normal'
              }`}
            >
              <PlusCircle className="h-4 w-4" /> Strategic Evaluator
            </button>

            {/* Compliance Log & Auditor Tab Button */}
            <button
              id="tab-audit"
              onClick={() => {
                setActiveTab('audit');
                setSelectedCase(null);
              }}
              className={`flex items-center gap-2 px-4 py-3 relative cursor-pointer font-medium text-xs md:text-sm transition-all focus:outline-none ${
                activeTab === 'audit'
                  ? 'text-slate-950 font-bold border-b-2 border-slate-900'
                  : 'text-slate-500 hover:text-slate-700 font-normal'
              }`}
            >
              <ShieldCheck className="h-4 w-4" /> Governance Logs
            </button>
          </div>

          <div className="text-slate-400 text-xs font-mono mb-2 sm:mb-0 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            <span>Ledger status: Synchronization Online </span>
          </div>
        </div>

        {/* Tab content viewport */}
        <main className="flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-xl shadow-sm">
              <Activity className="h-8 w-8 text-indigo-600 animate-spin mb-3" />
              <p className="text-slate-600 font-display text-sm">Synchronizing strategic governance datasets...</p>
              <p className="text-slate-400 text-xs mt-1">Downloading audit logs & departmental quick wins.</p>
            </div>
          ) : (
            <div className="relative">
              
              {/* Conditional viewport render */}
              {activeTab === 'discover' && (
                <div className="grid grid-cols-1 gap-6">
                  {/* Explanatory introduction banners and bento elements */}
                  <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-xl p-5 md:p-6 text-white shadow-lg overflow-hidden relative border border-indigo-900">
                    <div className="absolute inset-x-0 bottom-0 top-0 bg-[radial-gradient(circle_at_top_right,rgba(129,140,248,0.2),transparent_45%)]"></div>
                    <div className="relative z-10 max-w-2xl">
                      <div className="flex items-center gap-1.5 px-2 py-0.5 roundedbg-indigo-900 text-indigo-300 font-mono text-[10px] uppercase font-bold tracking-wider mb-2 bg-indigo-900/40 w-fit border border-indigo-700/60">
                        <Sparkles className="h-3 w-3 text-indigo-400" /> Executive Recommendation Strategy
                      </div>
                      <h2 className="text-lg md:text-xl font-display font-medium text-white tracking-tight">
                        Discover & catalog your structural AI opportunities.
                      </h2>
                      <p className="text-xs text-indigo-200 leading-relaxed mt-1.5">
                        Assess strategic alignment using our proprietary four-tiered status framework. AI Opportunities are evaluated on 
                        <strong> Reach, Impact, and Feasibility (RIFE)</strong> indices, adjusted by regulatory risk ethics. Filter by target department to deploy quick-win pathways!
                      </p>
                    </div>
                  </div>

                  <UseCaseTable useCases={useCases} onSelect={setSelectedCase} />
                </div>
              )}

              {activeTab === 'submit' && (
                <UseCaseForm onSubmit={handleCreateUseCase} />
              )}

              {activeTab === 'audit' && (
                <AuditTrail logs={logs} onReset={handleResetState} />
              )}
            </div>
          )}
        </main>

        {/* Sliding Executive Detail Ledger Side Panel */}
        {!selectedCase ? null : (
          <>
            {/* Backdrop cover overlay */}
            <div 
              onClick={() => setSelectedCase(null)} 
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-40 transition-opacity"
            />
            <DetailPanel
              useCase={selectedCase}
              onClose={() => setSelectedCase(null)}
              onUpdate={handleUpdateUseCase}
              onDelete={handleDeleteUseCase}
            />
          </>
        )}

        {/* Global Footer */}
        <footer className="mt-12 py-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 font-mono gap-3">
          <div>
            © 2026 AI Opportunity Hub. Enterprise Grade. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-600 transition-colors">V1 Sprint Spec Compliant</span>
            <span>•</span>
            <span className="hover:text-slate-600 transition-colors">Ethics & Risk Oversight Board</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
