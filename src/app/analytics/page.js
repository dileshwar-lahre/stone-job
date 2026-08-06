'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { 
  FiRefreshCw, 
  FiSearch, 
  FiTrendingUp, 
  FiClock, 
  FiCheckCircle, 
  FiAlertCircle, 
  FiPhone, 
  FiX, 
  FiCalendar, 
  FiArrowLeft,
  FiMessageSquare,
  FiChevronDown,
  FiChevronUp,
  FiEye,
  FiZap
} from 'react-icons/fi';

const getLocalDateString = (d = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function LuxuryStonenoxAnalyticsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL'); 
  const [chartMetric, setChartMetric] = useState('total'); 
  const [isLoading, setIsLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());
  const [expandedDayDate, setExpandedDayDate] = useState(null);

  const fetchAnalyticsData = useCallback(async (dateStr) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/analytics?date=${dateStr}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setAnalyticsData(data);
      } else {
        setAnalyticsData(null);
      }
    } catch (err) {
      console.error("Analytics Fetch Error:", err);
      setAnalyticsData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalyticsData(selectedDate);
  }, [selectedDate, fetchAnalyticsData]);

  const metrics = analyticsData?.metrics || { 
    total: 0, todayTotal: 0, interested: 0, todayInterested: 0, 
    pending: 0, todayPending: 0, dropped: 0, todayDropped: 0 
  };
  const chartData = analyticsData?.graphData || [];
  const callLogs = analyticsData?.callLogs || [];

  // Graph Scaling (Removed forced min-5 limit so lower values display fluidly)
  const maxChartVal = useMemo(() => {
    if (!chartData.length) return 1;
    const vals = chartData.map(d => d[chartMetric] || 0);
    return Math.max(...vals, 1);
  }, [chartData, chartMetric]);

  const filteredRequests = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return callLogs.filter(item => {
      if (activeFilter !== 'ALL') {
        if (activeFilter === 'INTERESTED' && item.status !== 'Interested') return false;
        if (activeFilter === 'PENDING' && item.status !== 'Pending') return false;
        if (activeFilter === 'DROPPED' && item.status !== 'Dropped') return false;
      }

      if (!query) return true;
      return (
        item.businessName?.toLowerCase().includes(query) ||
        item.ownerName?.toLowerCase().includes(query) ||
        item.phone?.includes(query) ||
        item.category?.toLowerCase().includes(query) ||
        item.city?.toLowerCase().includes(query)
      );
    });
  }, [callLogs, searchQuery, activeFilter]);

  const triggerWhatsAppAPI = (phone, businessName) => {
    const cleanNumber = String(phone).replace(/[^0-9]/g, '');
    const message = encodeURIComponent(`Hello ${businessName}, connecting from Stonenox Matrix.`);
    window.open(`https://wa.me/91${cleanNumber}?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 font-mono pt-24 pb-32 px-3 sm:px-5 md:px-6 w-full space-y-4 antialiased select-none selection:bg-blue-600 selection:text-white overflow-x-hidden">
      
      {/* 1. TOP CONTROL BAR */}
      <div className="w-full bg-[#0a0a0a] p-3.5 rounded-2xl border border-white/10 shadow-[0_0_30px_rgba(59,130,246,0.06)] flex items-center justify-between gap-3 backdrop-blur-2xl">
        <div className="flex items-center gap-2.5">
          <Link href="/" className="p-2 bg-black hover:bg-zinc-900 text-blue-400 rounded-xl border border-white/10 active:scale-95 transition">
            <FiArrowLeft size={16} />
          </Link>
          <div className="flex items-center gap-1.5">
            <FiZap size={15} className="text-blue-500 animate-pulse" />
            <span className="text-xs font-black text-white tracking-widest uppercase">STONENOX MATRIX</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-black border border-blue-500/30 px-3.5 py-1.5 rounded-xl text-xs shadow-[0_0_12px_rgba(59,130,246,0.15)]">
            <FiCalendar size={14} className="text-blue-400 shrink-0" />
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-[11px] font-mono font-black text-blue-400 outline-none cursor-pointer"
            />
          </div>

          <button 
            onClick={() => fetchAnalyticsData(selectedDate)}
            disabled={isLoading}
            className="p-2.5 bg-black hover:bg-zinc-900 text-blue-400 rounded-xl border border-blue-500/30 active:scale-95 transition cursor-pointer shadow-[0_0_10px_rgba(59,130,246,0.1)]"
            title="Sync Database"
          >
            <FiRefreshCw className={isLoading ? "animate-spin text-blue-400" : "text-blue-400"} size={14} />
          </button>
        </div>
      </div>

      {/* 2. STAT BLOCKS */}
      <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => setActiveFilter('ALL')}
          className={`bg-[#0a0a0a] border p-4 rounded-2xl transition-all cursor-pointer flex flex-col justify-between overflow-hidden shadow-lg ${
            activeFilter === 'ALL' ? 'border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)] bg-gradient-to-br from-[#0a0a0a] to-blue-950/20' : 'border-white/10 hover:border-blue-500/40'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-blue-400 truncate">Total Calls</span>
            <FiPhone size={15} className="text-blue-400 shrink-0" />
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black text-white tracking-tight">{metrics.todayTotal}</span>
            <span className="text-[10px] font-bold text-slate-500 block sm:inline sm:ml-1 truncate">/{metrics.total} Total</span>
          </div>
        </div>

        <div 
          onClick={() => setActiveFilter('INTERESTED')}
          className={`bg-[#0a0a0a] border p-4 rounded-2xl transition-all cursor-pointer flex flex-col justify-between overflow-hidden shadow-lg ${
            activeFilter === 'INTERESTED' ? 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)] bg-gradient-to-br from-[#0a0a0a] to-emerald-950/20' : 'border-white/10 hover:border-emerald-500/40'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-emerald-400 truncate">Interested</span>
            <FiCheckCircle size={15} className="text-emerald-400 shrink-0" />
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight">{metrics.todayInterested}</span>
            <span className="text-[10px] font-bold text-slate-500 block sm:inline sm:ml-1 truncate">({metrics.interested} Total)</span>
          </div>
        </div>

        <div 
          onClick={() => setActiveFilter('PENDING')}
          className={`bg-[#0a0a0a] border p-4 rounded-2xl transition-all cursor-pointer flex flex-col justify-between overflow-hidden shadow-lg ${
            activeFilter === 'PENDING' ? 'border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.3)] bg-gradient-to-br from-[#0a0a0a] to-amber-950/20' : 'border-white/10 hover:border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-amber-400 truncate">Callbacks</span>
            <FiClock size={15} className="text-amber-400 shrink-0" />
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black text-amber-400 tracking-tight">{metrics.todayPending}</span>
            <span className="text-[10px] font-bold text-slate-500 block sm:inline sm:ml-1 truncate">({metrics.pending} Total)</span>
          </div>
        </div>

        <div 
          onClick={() => setActiveFilter('DROPPED')}
          className={`bg-[#0a0a0a] border p-4 rounded-2xl transition-all cursor-pointer flex flex-col justify-between overflow-hidden shadow-lg ${
            activeFilter === 'DROPPED' ? 'border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.3)] bg-gradient-to-br from-[#0a0a0a] to-rose-950/20' : 'border-white/10 hover:border-rose-500/40'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-rose-400 truncate">Dropped</span>
            <FiAlertCircle size={15} className="text-rose-400 shrink-0" />
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black text-rose-400 tracking-tight">{metrics.todayDropped}</span>
            <span className="text-[10px] font-bold text-slate-500 block sm:inline sm:ml-1 truncate">({metrics.dropped} Total)</span>
          </div>
        </div>
      </div>

      {/* 3. SCROLLABLE 7-DAY TREND GRAPH (CLEAN DYNAMIC SCALE) */}
      <div className="w-full bg-[#0a0a0a] border border-white/10 p-4 sm:p-5 rounded-2xl space-y-3.5 overflow-hidden shadow-xl">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/5">
          <div className="flex items-center gap-2">
            <FiTrendingUp className="text-blue-400 shrink-0" size={16} />
            <span className="text-xs font-black text-white uppercase tracking-wider">7-Day Trend Graph // Click Day Bar</span>
          </div>

          <div className="flex items-center gap-1 bg-black p-1 rounded-xl border border-white/10 text-[10px] font-black overflow-x-auto">
            {['total', 'interested', 'pending', 'dropped'].map(metric => (
              <button
                key={metric}
                onClick={() => setChartMetric(metric)}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer uppercase whitespace-nowrap ${
                  chartMetric === metric ? 'bg-blue-600 text-white shadow-[0_0_10px_rgba(59,130,246,0.5)] font-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                {metric}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-blue-600/30">
          <div className="min-w-[440px] sm:min-w-full h-48 pt-4 flex items-end justify-between gap-2 px-1 relative border-b border-white/10 pb-2">
            
            {/* Fluid dynamic scale marker */}
            <div className="absolute inset-x-0 top-0 border-b border-dashed border-white/5 text-[8px] font-bold text-slate-600 pl-1">
              PEAK: {maxChartVal} //
            </div>

            {chartData.map((day, idx) => {
              const val = day[chartMetric] || 0;
              const heightPercent = maxChartVal > 0 ? Math.max(Math.round((val / maxChartVal) * 100), 10) : 10;
              const isSelected = selectedDate === day.fullDate;
              const isExpanded = expandedDayDate === day.fullDate;

              return (
                <div 
                  key={idx} 
                  onClick={() => {
                    setSelectedDate(day.fullDate);
                    setExpandedDayDate(isExpanded ? null : day.fullDate);
                  }}
                  className="flex-1 min-w-[70px] flex flex-col items-center h-full justify-end group cursor-pointer z-10"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-blue-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow mb-1 pointer-events-none">
                    {val}
                  </span>

                  <div className={`w-full max-w-[30px] sm:max-w-[38px] bg-black rounded-t-lg flex items-end h-full transition-all border ${
                    isSelected ? "border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] bg-blue-950/20" : "border-white/5"
                  }`}>
                    <div 
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full rounded-t-md transition-all duration-300 ${
                        chartMetric === 'interested' ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' :
                        chartMetric === 'pending' ? 'bg-amber-500 shadow-[0_0_10px_#f59e0b]' :
                        chartMetric === 'dropped' ? 'bg-rose-500 shadow-[0_0_10px_#f43f5e]' : 'bg-blue-600 shadow-[0_0_10px_#2563eb]'
                      }`}
                    />
                  </div>

                  <span className={`text-[10px] font-bold tracking-tight mt-2 truncate w-full text-center flex items-center justify-center gap-0.5 ${
                    isSelected ? "text-blue-400 font-black" : "text-slate-400 group-hover:text-white"
                  }`}>
                    {day.displayDate} {isExpanded ? <FiChevronUp size={10} /> : <FiChevronDown size={10} />}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ACCORDION */}
        <AnimatePresence>
          {expandedDayDate && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-black/95 border border-blue-500/40 rounded-2xl p-4 space-y-3 mt-3 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
                <span className="font-black text-blue-400 uppercase tracking-wide">
                  Logs for {expandedDayDate}
                </span>
                <button 
                  onClick={() => setExpandedDayDate(null)}
                  className="text-slate-500 hover:text-white text-[10px] font-bold uppercase bg-white/5 px-2 py-1 rounded-lg border border-white/10"
                >
                  Close [X]
                </button>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-600/30">
                {callLogs
                  .filter(l => (l.lastCalledAt || l.updatedAt || l.createdAt || '').split('T')[0] === expandedDayDate)
                  .map(record => (
                    <div key={record._id} className="bg-[#121212] border border-white/5 p-3 rounded-xl flex items-center justify-between gap-3 hover:border-blue-500/30 transition">
                      <div className="min-w-0 flex-1">
                        <div className="font-extrabold text-white text-xs truncate uppercase">{record.businessName}</div>
                        <div className="text-[11px] text-slate-400 truncate">{record.category} • <span className="text-blue-400 font-mono">+91 {record.phone}</span></div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <a href={`tel:+91${record.phone}`} className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition shadow"><FiPhone size={12} /></a>
                        <button onClick={() => triggerWhatsAppAPI(record.phone, record.businessName)} className="p-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-500 transition shadow"><FiMessageSquare size={12} /></button>
                      </div>
                    </div>
                  ))}

                {callLogs.filter(l => (l.lastCalledAt || l.updatedAt || l.createdAt || '').split('T')[0] === expandedDayDate).length === 0 && (
                  <p className="text-center text-slate-500 text-xs py-4 uppercase font-bold tracking-wider">
                    No activity recorded on this date.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. SEARCH & FILTER */}
      <div className="w-full bg-[#0a0a0a] p-3.5 rounded-2xl border border-white/10 flex flex-col md:flex-row gap-3 items-center justify-between overflow-hidden shadow-lg">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search Business, Phone, Category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-black border border-white/10 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 font-bold shadow-inner"
          />
          <FiSearch className="absolute left-3 top-3 text-slate-600" size={14} />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {[
            { id: 'ALL', label: 'All Records' },
            { id: 'INTERESTED', label: '🟢 Interested' },
            { id: 'PENDING', label: '🟡 Callbacks' },
            { id: 'DROPPED', label: '🔴 Dropped' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase transition-all shrink-0 cursor-pointer ${
                activeFilter === tab.id ? "bg-blue-600 text-white shadow-[0_0_12px_rgba(59,130,246,0.5)]" : "bg-black text-slate-400 border border-white/10 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5. DATA TABLE */}
      <div className="w-full bg-[#0a0a0a] rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[650px]">
            <thead>
              <tr className="border-b border-white/10 bg-black/90 text-xs uppercase font-black text-slate-500">
                <th className="p-3.5 pl-5">Business / Lead</th>
                <th className="p-3.5">Phone</th>
                <th className="p-3.5">Category & City</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Brief ("Kya Baat Hui")</th>
                <th className="p-3.5 pr-5 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs font-bold">
              {filteredRequests.map((req) => (
                <tr key={req._id} className="hover:bg-blue-600/[0.04] transition-colors">
                  <td className="p-3.5 pl-5">
                    <div className="font-extrabold text-white uppercase tracking-tight truncate max-w-[190px]" title={req.businessName}>{req.businessName || "Verified Lead"}</div>
                    <div className="text-[11px] text-slate-500 font-normal truncate max-w-[190px]">{req.ownerName ? `Owner: ${req.ownerName}` : req.companyName}</div>
                  </td>

                  <td className="p-3.5 font-mono text-blue-400 font-bold text-xs whitespace-nowrap">
                    +91 {req.phone}
                  </td>

                  <td className="p-3.5">
                    <div className="font-bold text-slate-300 truncate max-w-[140px]">{req.category}</div>
                    <div className="text-[11px] text-slate-500 font-normal truncate max-w-[140px]">{req.city}, {req.source || 'BNI'}</div>
                  </td>

                  <td className="p-3.5 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                      req.status === 'Interested' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      req.status === 'Pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {req.responseType || req.status}
                    </span>
                  </td>

                  <td className="p-3.5 max-w-xs">
                    {req.notes ? (
                      <div className="p-2 rounded-xl bg-black border border-white/10 text-xs text-slate-300 italic truncate font-sans" title={req.notes}>
                        "{req.notes}"
                      </div>
                    ) : (
                      <span className="text-slate-600 text-xs font-normal">-- No note --</span>
                    )}
                  </td>

                  <td className="p-3.5 pr-5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <a href={`tel:+91${req.phone}`} className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition shadow" title="Call">
                        <FiPhone size={13} />
                      </a>
                      <button onClick={() => triggerWhatsAppAPI(req.phone, req.businessName)} className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition shadow" title="WhatsApp">
                        <FiMessageSquare size={13} />
                      </button>
                      <button onClick={() => setSelectedRecord(req)} className="p-2 bg-black hover:bg-zinc-800 text-slate-400 rounded-xl border border-white/10 transition" title="Inspect">
                        <FiEye size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredRequests.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-600 font-bold uppercase text-xs tracking-wider">
                    {isLoading ? "Fetching MongoDB Records..." : "No call logs match selected date or filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. INSPECTION MODAL */}
      <AnimatePresence>
        {selectedRecord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedRecord(null)} className="fixed inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative z-10 w-full max-w-sm bg-[#0a0a0a] rounded-3xl p-5 border border-white/10 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">Inspection Node</h3>
                  <p className="text-xs text-blue-400 font-mono">+91 {selectedRecord.phone}</p>
                </div>
                <button onClick={() => setSelectedRecord(null)} className="p-1.5 text-slate-400 hover:text-white rounded-xl bg-black border border-white/10"><FiX size={16} /></button>
              </div>

              <div className="space-y-3 text-xs font-bold text-slate-400">
                <div className="bg-black p-3.5 rounded-2xl border border-white/5 space-y-1">
                  <span className="text-slate-500 block uppercase text-[9px]">Business Name</span>
                  <span className="text-white text-xs font-extrabold uppercase break-words">{selectedRecord.businessName}</span>
                </div>
                <div className="bg-black p-3.5 rounded-2xl border border-white/5 space-y-1">
                  <span className="text-blue-400 block uppercase text-[9px]">Conversation Brief</span>
                  <p className="text-slate-200 italic font-sans text-xs break-words">"{selectedRecord.notes || "No notes logged."}"</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <a href={`tel:+91${selectedRecord.phone}`} className="py-3 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase rounded-2xl text-center shadow-lg transition">Call Now</a>
                <button onClick={() => setSelectedRecord(null)} className="py-3 bg-black border border-white/10 hover:bg-zinc-800 text-slate-300 font-black text-xs uppercase rounded-2xl transition">Close</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}