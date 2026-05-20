import { useState, useMemo } from 'react';
import { UseCase, DEPARTMENTS } from '../types';
import { Search, Filter, Shield, Award, CheckCircle2, HelpCircle, Ban, ArrowUpRight, Grid3X3, SortAsc, AlertCircle } from 'lucide-react';

interface UseCaseTableProps {
  useCases: UseCase[];
  onSelect: (useCase: UseCase) => void;
}

type SortField = 'score' | 'title' | 'risk' | 'createdAt';
type SortOrder = 'asc' | 'desc';

export default function UseCaseTable({ useCases, onSelect }: UseCaseTableProps) {
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedData, setSelectedData] = useState<string>('All');
  
  const [sortField, setSortField] = useState<SortField>('score');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Clear all active filters helper
  const handleResetFilters = () => {
    setSearch('');
    setSelectedDept('All');
    setSelectedStatus('All');
    setSelectedData('All');
  };

  // Filter Use Cases
  const filteredUseCases = useMemo(() => {
    return useCases.filter(item => {
      // Search text match
      const query = search.toLowerCase();
      const matchesSearch = 
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.problemStatement.toLowerCase().includes(query) ||
        item.proposedTech.toLowerCase().includes(query);

      const matchesDept = selectedDept === 'All' || item.department === selectedDept;
      const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
      const matchesData = selectedData === 'All' || item.dataAvailability === selectedData;

      return matchesSearch && matchesDept && matchesStatus && matchesData;
    });
  }, [useCases, search, selectedDept, selectedStatus, selectedData]);

  // Sort Filtered Use Cases
  const sortedUseCases = useMemo(() => {
    return [...filteredUseCases].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'score') {
        comparison = b.score - a.score; // Higher score first by default
      } else if (sortField === 'title') {
        comparison = a.title.localeCompare(b.title); // A-Z by default
      } else if (sortField === 'risk') {
        comparison = b.riskEthics - a.riskEthics; // Higher risk first by default
      } else if (sortField === 'createdAt') {
        comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); // Newest first
      }

      return sortOrder === 'desc' ? comparison : -comparison;
    });
  }, [filteredUseCases, sortField, sortOrder]);

  // Map status to visual design
  const getStatusBadge = (status: UseCase['status']) => {
    switch (status) {
      case 'Pursue':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" /> PURSUE
          </span>
        );
      case 'Pilot':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            <Award className="h-3.5 w-3.5" /> PILOT
          </span>
        );
      case 'Refine':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            <HelpCircle className="h-3.5 w-3.5" /> REFINE
          </span>
        );
      case 'Park':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold rounded-full bg-slate-100 text-slate-500 border border-slate-300">
            <Ban className="h-3.5 w-3.5" /> PARKED
          </span>
        );
    }
  };

  // Map risk value to textual representation
  const getRiskLabel = (val: number) => {
    if (val >= 4) return <span className="text-rose-600 font-semibold">High ({val})</span>;
    if (val >= 3) return <span className="text-amber-600 font-semibold text-xs">Med ({val})</span>;
    return <span className="text-emerald-600 font-medium text-xs">Low ({val})</span>;
  };

  // Toggle sort field helper
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle order
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder(field === 'title' ? 'asc' : 'desc'); // A-Z for titles default, numeric desc for others
    }
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.015),0_12px_28px_rgba(0,0,0,0.015)]">
      {/* Search and Filters Segment */}
      <div className="p-6 border-b border-slate-100 bg-slate-50/30">
        <h4 className="text-[10px] font-bold text-slate-400 mb-4 flex items-center gap-2 font-mono uppercase tracking-widest">
          <Filter className="h-4 w-4 text-slate-400" /> Discovery Index Requisites & Filters
        </h4>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Query initiatives or tech..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-slate-950/10 focus:border-slate-800 outline-none transition-all placeholder:text-slate-400"
            />
          </div>

          {/* Department Filter */}
          <div>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-slate-950/10 focus:border-slate-800 outline-none transition-all cursor-pointer text-slate-700"
            >
              <option value="All">All Departments ({DEPARTMENTS.length})</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-slate-950/10 focus:border-slate-800 outline-none transition-all cursor-pointer text-slate-700"
            >
              <option value="All">All Status Options</option>
              <option value="Pursue">PURSUE (Highly Viable)</option>
              <option value="Pilot">PILOT (Sandbox Sandbox)</option>
              <option value="Refine">REFINE (Mitigations Needed)</option>
              <option value="Park">PARKED (Shelved / Postponed)</option>
            </select>
          </div>

          {/* Data Readiness Filter */}
          <div>
            <select
              value={selectedData}
              onChange={(e) => setSelectedData(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-slate-950/10 focus:border-slate-800 outline-none transition-all cursor-pointer text-slate-700"
            >
              <option value="All">All Classifications</option>
              <option value="Public">Public Access (Web / Open APIs)</option>
              <option value="Internal">Internal (Protected Databases)</option>
              <option value="Proprietary">Proprietary (Core Intel IP)</option>
            </select>
          </div>
        </div>

        {/* Sorting Indicators & Reset Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-5 border-t border-slate-100">
          <div className="flex items-center gap-4 text-xs text-slate-500 font-mono">
            <span>Filtered: <strong className="text-slate-800 font-semibold">{filteredUseCases.length}</strong> listings</span>
            {(selectedDept !== 'All' || selectedStatus !== 'All' || selectedData !== 'All' || search) && (
              <button 
                onClick={handleResetFilters}
                className="text-amber-600 hover:text-amber-700 font-semibold cursor-pointer underline underline-offset-4 tracking-tight transition-all"
              >
                Clear Operational Filters
              </button>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-400 font-mono mr-1 flex items-center gap-1">
              <SortAsc className="h-3 w-3" /> Sort Directory:
            </span>
            <button
              onClick={() => handleSort('score')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer font-semibold font-mono border transition-all ${sortField === 'score' ? 'bg-slate-900 border-slate-900 text-white' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'}`}
            >
              RIFE Index {sortField === 'score' ? (sortOrder === 'desc' ? '▼' : '▲') : ''}
            </button>
            <button
              onClick={() => handleSort('risk')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer font-semibold font-mono border transition-all ${sortField === 'risk' ? 'bg-slate-900 border-slate-900 text-white' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'}`}
            >
              Liability {sortField === 'risk' ? (sortOrder === 'desc' ? '▼' : '▲') : ''}
            </button>
            <button
              onClick={() => handleSort('title')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer font-semibold font-mono border transition-all ${sortField === 'title' ? 'bg-slate-900 border-slate-900 text-white' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'}`}
            >
              Alphabetical {sortField === 'title' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
            </button>
            <button
              onClick={() => handleSort('createdAt')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer font-semibold font-mono border transition-all ${sortField === 'createdAt' ? 'bg-slate-900 border-slate-900 text-white' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'}`}
            >
              Date Logged {sortField === 'createdAt' ? (sortOrder === 'desc' ? '▼' : '▲') : ''}
            </button>
          </div>
        </div>
      </div>

      {/* Main Table Screen */}
      <div className="overflow-x-auto">
        {sortedUseCases.length === 0 ? (
          <div className="py-16 text-center bg-white">
            <AlertCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-800 text-sm font-semibold">No AI opportunities match these filters.</p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Adjust search parameters or operational selectors to broaden parameters.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/50 text-[10px] uppercase tracking-widest text-slate-400 font-mono font-bold">
                <th className="py-4 px-6 font-bold">Strategic AI Initiative</th>
                <th className="py-4 px-4 font-bold">Scope & Tech Stack</th>
                <th className="py-4 px-4 font-bold">Data Readiness</th>
                <th className="py-4 px-4 text-center font-bold">RIFE Score</th>
                <th className="py-4 px-4 text-center font-bold">Risk Weight</th>
                <th className="py-4 px-4 text-center font-bold">Oversight Decision</th>
                <th className="py-4 px-6 text-right font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150/45 text-sm">
              {sortedUseCases.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => onSelect(item)}
                  className="hover:bg-slate-50/50 transition-colors group cursor-pointer"
                >
                  {/* Title & Description */}
                  <td className="py-4.5 px-6 max-w-sm">
                    <div className="font-display font-semibold text-slate-900 group-hover:text-indigo-950 transition-colors line-clamp-1">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {item.description}
                    </div>
                  </td>

                  {/* Department & Tech */}
                  <td className="py-4.5 px-4 max-w-[180px]">
                    <span className="inline-block text-[9px] bg-slate-100 font-bold font-mono text-slate-600 px-1.5 py-0.5 rounded-md uppercase border border-slate-200/40">
                      {item.department}
                    </span>
                    <div className="text-xs text-slate-500 mt-1.5 font-mono line-clamp-1">
                      {item.proposedTech}
                    </div>
                  </td>

                  {/* Data Availability */}
                  <td className="py-4.5 px-4">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border ${
                      item.dataAvailability === 'Proprietary' 
                        ? 'bg-rose-50/50 text-rose-700 border-rose-100' 
                        : item.dataAvailability === 'Internal'
                          ? 'bg-blue-50/50 text-blue-700 border-blue-100'
                          : 'bg-slate-50 text-slate-650 border-slate-200'
                    }`}>
                      {item.dataAvailability}
                    </span>
                  </td>

                  {/* Score */}
                  <td className="py-4.5 px-4 text-center font-mono font-black text-slate-900 bg-slate-50/15">
                    <div className="flex flex-col items-center justify-center">
                      <span className="text-[15px]">{item.score}</span>
                      <span className="text-[9px] text-slate-400 font-normal">out of 5</span>
                    </div>
                  </td>

                  {/* Risk & Ethics */}
                  <td className="py-4.5 px-4 text-center font-mono text-xs">
                    {getRiskLabel(item.riskEthics)}
                  </td>

                  {/* Status Badging */}
                  <td className="py-4.5 px-4 text-center whitespace-nowrap">
                    {getStatusBadge(item.status)}
                  </td>

                  {/* Drill Down trigger */}
                  <td className="py-4.5 px-6 text-right whitespace-nowrap">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200/70 group-hover:bg-slate-900 group-hover:border-slate-900 group-hover:text-white px-3 py-1.5 rounded-xl transition-all duration-200 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                    >
                      Audit <ArrowUpRight className="h-3 w-3" />
                    </button>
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
