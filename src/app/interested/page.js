"use client";
import { useState, useEffect } from "react";
import { Phone, MessageSquare, CheckCircle2, MapPin, Inbox, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function InterestedLeadsPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leads?status=Interested")
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setLeads(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="w-full max-w-md mx-auto px-4 mt-4 md:mt-12 mb-12 min-h-screen bg-black text-slate-100 font-sans">
      <div className="mb-6 flex items-center justify-between border-b border-emerald-500/20 pb-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase mb-1">
            <CheckCircle2 size={14} />
            <span>High-Intent Prospects</span>
          </div>
          <h1 className="text-xl font-black text-white uppercase">Interested Leads</h1>
        </div>
        <Link href="/" className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white">
          <ArrowLeft size={16} />
        </Link>
      </div>

      {loading ? (
        <p className="text-xs text-center text-emerald-400 font-mono py-12 animate-pulse">Loading Interested Clients...</p>
      ) : leads.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
          <Inbox className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <p className="text-xs font-bold text-slate-500 uppercase">Abhi koi Interested lead nahi hai!</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {leads.map((lead) => (
            <div key={lead._id} className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.03] space-y-2.5">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-bold text-white">{lead.businessName}</h3>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
                    <MapPin size={10} className="text-emerald-400" />
                    <span>{lead.city}</span>
                    <span>•</span>
                    <span>{lead.category}</span>
                  </div>
                </div>
                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  INTERESTED
                </span>
              </div>

              {lead.notes && (
                <div className="p-2.5 rounded-xl bg-black border border-emerald-500/20 text-xs text-slate-300">
                  <span className="text-[10px] font-bold text-emerald-400 block mb-1">Kya Baat Hui:</span>
                  <p className="text-[11px] italic">"{lead.notes}"</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <span className="text-xs font-mono text-emerald-400">+91 {lead.phone}</span>
                <div className="flex gap-2">
                  <a href={`tel:+91${lead.phone}`} className="p-2 rounded-xl bg-emerald-500 text-black font-bold">
                    <Phone size={14} />
                  </a>
                  <a href={`https://wa.me/91${lead.phone}`} target="_blank" className="p-2 rounded-xl bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/30">
                    <MessageSquare size={14} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}