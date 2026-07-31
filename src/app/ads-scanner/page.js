"use client";

import { useState } from "react";

export default function AdsScannerPage() {
  const [keyword, setKeyword] = useState("");
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorLog, setErrorLog] = useState("");
  const [stats, setStats] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!keyword) return alert("Pehle target niche/keyword dalo!");

    setLoading(true);
    setErrorLog("");
    setLeads([]);
    setStats(null);

    try {
      const res = await fetch(`/api/ads-library?keyword=${encodeURIComponent(keyword)}`);
      const data = await res.json();

      if (data.success) {
        setLeads(data.leads);
        setStats({ scanned: data.totalScanned, valuable: data.totalHighValueLeads });
      } else {
        setErrorLog(data.error || "Bhai lagta hai Meta token permission panga hai.");
      }
    } catch (err) {
      setErrorLog(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto bg-slate-900 text-white rounded-xl my-10">
      <h1 className="text-2xl font-bold text-amber-400 border-b border-slate-700 pb-2">📞 STONENOX Cold Calling Lead Sniper</h1>
      <p className="text-xs text-slate-400 mt-1">Targeting businesses running ads continuously for 2+ months</p>
      
      <form onSubmit={handleSearch} className="my-6 flex gap-4">
        <input 
          type="text" 
          placeholder="E.g., gym raipur, real estate, digital marketing agency..." 
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="flex-1 p-3 bg-slate-950 border border-slate-700 rounded text-white focus:outline-none focus:border-amber-500"
        />
        <button 
          type="submit" 
          disabled={loading}
          className="bg-amber-500 hover:bg-amber-600 px-6 py-3 rounded font-bold text-slate-950 transition-colors disabled:bg-slate-600"
        >
          {loading ? "Sniping Meta System..." : "Fetch Premium Leads"}
        </button>
      </form>

      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-4 text-center">
          <div className="p-3 bg-slate-950 rounded border border-slate-800">
            <span className="text-xs text-slate-400 block">Total Ads Analyzed:</span>
            <span className="text-xl font-bold text-slate-200">{stats.scanned}</span>
          </div>
          <div className="p-3 bg-amber-950/40 rounded border border-amber-800">
            <span className="text-xs text-amber-400 block">🎯 2+ Months Continuous Ads (Leads):</span>
            <span className="text-xl font-bold text-amber-400">{stats.valuable}</span>
          </div>
        </div>
      )}

      {errorLog && (
        <div className="p-4 bg-rose-950/60 border border-rose-500 rounded my-4 text-sm text-slate-300">
          {errorLog}
        </div>
      )}

      {/* Leads Table/Cards List */}
      <div className="space-y-6">
        {leads.map((lead) => (
          <div key={lead.id} className="p-5 bg-slate-800 rounded-lg border-2 border-slate-700 hover:border-amber-500 transition-all">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-700 pb-3 mb-3 gap-2">
              <div>
                <h3 className="font-bold text-xl text-slate-100">🏢 Company: {lead.pageName}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  📅 Live Since: {new Date(lead.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} 
                  <span className="ml-2 bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">STABLE BUDGET</span>
                </p>
              </div>
              
              {/* BIG CONTACT NUMBER BOX */}
              <div className="bg-slate-950 px-4 py-2 rounded-md border border-amber-500 text-center w-full md:w-auto">
                <span className="text-[10px] uppercase tracking-wider text-amber-400 block font-semibold">Extracted Number</span>
                <span className="text-md font-mono text-white font-bold block mt-0.5">
                  {Array.isArray(lead.extractedNumbers) ? lead.extractedNumbers.join(", ") : lead.extractedNumbers}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-400 bg-slate-950 p-3 rounded border border-slate-900 mb-3 line-clamp-3 hover:line-clamp-none transition-all cursor-pointer">
              {lead.adText}
            </p>

            <div className="text-right">
              <a 
                href={lead.snapshotUrl} 
                target="_blank" 
                rel="noreferrer" 
                className="inline-block text-xs bg-slate-700 hover:bg-slate-600 text-white px-3 py-1.5 rounded font-medium transition-colors"
              >
                Inspect Ad Blueprint & Landing Page ↗
              </a>
            </div>
          </div>
        ))}

        {!loading && leads.length === 0 && !errorLog && (
          <p className="text-center text-slate-600 py-12">No active premium leads showing yet. Target niche keyword daal kar scan karo bhai!</p>
        )}
      </div>
    </div>
  );
}