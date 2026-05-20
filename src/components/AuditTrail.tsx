import { useState } from 'react';
import { AuditLog } from '../types';
import { RefreshCw, Search, Clock, User, ArrowRight, ShieldCheck, AlertOctagon } from 'lucide-react';

interface AuditTrailProps {
  logs: AuditLog[];
  onReset: () => Promise<void>;
}

export default function AuditTrail({ logs, onReset }: AuditTrailProps) {
  const [search, setSearch] = useState('');
  const [btnLoading, setBtnLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Filter logs based on search text
  const filteredLogs = logs.filter(log => {
    const query = search.toLowerCase();
    return (
      log.useCaseTitle.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      log.changedBy.toLowerCase().includes(query) ||
      log.details.toLowerCase().includes(query)
    );
  });

  const handleResetClick = async () => {
    setBtnLoading(true);
    try {
      await onReset();
      setShowConfirm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setBtnLoading(false);
    }
  };

  const getActionBadge = (action: AuditLog['action']) => {
    switch (action) {
      case 'Created':
        return (
          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
            Intake Created
          </span>
        );
      case 'Updated':
        return (
          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded bg-blue-50 text-blue-700 border border-blue-200 font-mono">
            Metrics Updated
          </span>
        );
      case 'Status Change':
        return (
          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded bg-amber-50 text-amber-700 border border-amber-200">
            Status Adjusted
          </span>
        );
      case 'Deleted':
        return (
          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded bg-slate-100 text-slate-600 border border-slate-300">
            Initiative Deleted
          </span>
        );
      case 'Restored':
        return (
          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded bg-purple-50 text-purple-700 border border-purple-200">
            Hard Reset
          </span>
        );
    }
  };

  const formatTimestamp = (isoText: string) => {
    try {
      const date = new Date(isoText);
      // Nice human format: "May 20, 2026, 08:31:02 AM"
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
    } catch {
      return isoText;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
      {/* Header and Restoration Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-6">
        <div>
          <h3 className="text-lg font-display font-medium text-slate-900 flex items-center gap-1.5">
            <ShieldCheck className="h-5 w-5 text-indigo-600" /> Executive Compliance Ledger (Audit Trail)
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Read-only immutable action trail of and revisions made by executives.
          </p>
        </div>

        {/* Restore State Tool */}
        <div className="flex items-center gap-3">
          {showConfirm ? (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 p-2 rounded-lg">
              <span className="text-[11px] text-amber-800 font-mono">Wipe edits?</span>
              <button
                onClick={handleResetClick}
                disabled={btnLoading}
                className="bg-amber-600 hover:bg-amber-700 text-white font-mono text-[10px] font-bold px-2 py-1 rounded cursor-pointer disabled:opacity-55"
              >
                {btnLoading ? 'Reseating...' : 'Confirm'}
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="text-slate-500 font-mono text-[10px] px-1 hover:underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowConfirm(true)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 hover:bg-slate-100 px-3 py-2 rounded-lg border border-slate-200 cursor-pointer font-medium font-mono transition-all"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Re-seed Standard Library
            </button>
          )}
        </div>
      </div>

      {/* Audit Search Tools */}
      <div className="mb-4 relative">
        <Search className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-400" />
        <input
          type="text"
          placeholder="Search by action, auditor, or AI use case..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 outline-none transition-all placeholder:text-slate-400"
        />
      </div>

      {/* Logs Table */}
      <div className="overflow-x-auto">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-10">
            <AlertOctagon className="h-10 w-10 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-500 text-sm">No recorded governance audits match your query.</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse font-mono">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Subject AI Opportunity</th>
                <th className="py-3 px-4">Auditor / Author</th>
                <th className="py-3 px-4">Action Type</th>
                <th className="py-3 px-4">Compliance Record Detail</th>
                <th className="py-3 px-4 text-center">Status Alteration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                  {/* Timestamp */}
                  <td className="py-3 px-4 whitespace-nowrap text-slate-500 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" /> {formatTimestamp(log.timestamp)}
                  </td>

                  {/* Subject Use Case */}
                  <td className="py-3 px-4 font-semibold text-slate-900 select-all">
                    {log.useCaseTitle}
                  </td>

                  {/* Auditor */}
                  <td className="py-3 px-4 whitespace-nowrap text-slate-700">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3 w-3 text-slate-400" /> {log.changedBy}
                    </span>
                  </td>

                  {/* Action Badge */}
                  <td className="py-3 px-4">
                    {getActionBadge(log.action)}
                  </td>

                  {/* Details Paragraph */}
                  <td className="py-3 px-4 text-xs font-sans max-w-sm text-slate-600 leading-relaxed">
                    {log.details}
                  </td>

                  {/* Status Change Arrows */}
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    {log.oldStatus && log.newStatus ? (
                      <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-slate-200 bg-slate-5 border-slate-200">
                        <span className="text-[10px] font-bold text-slate-500">{log.oldStatus}</span>
                        <ArrowRight className="h-3 w-3 text-slate-400" />
                        <span className={`text-[10px] font-bold ${
                          log.newStatus === 'Pursue' ? 'text-emerald-600' :
                          log.newStatus === 'Pilot' ? 'text-blue-600' :
                          log.newStatus === 'Refine' ? 'text-amber-500' : 'text-slate-400'
                        }`}>{log.newStatus}</span>
                      </div>
                    ) : log.newStatus ? (
                      <span className={`text-[10px] font-bold ${
                        log.newStatus === 'Pursue' ? 'text-emerald-600' :
                        log.newStatus === 'Pilot' ? 'text-blue-600' :
                        log.newStatus === 'Refine' ? 'text-amber-500' : 'text-slate-400'
                      }`}>Mapped: {log.newStatus}</span>
                    ) : (
                      <span className="text-slate-400 italic font-sans text-[10px]">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
