"use client";
import { useState, useEffect } from "react";
import { Phone, Clock, Calendar, MapPin, Inbox, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function PendingCallbacksPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leads?status=Pending")
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setLeads(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="w-full max-w-md mx-auto px-4 mt-4 md:mt-12 mb-12 min-h-screen bg-black text-slate-100 font-sans">
      <div className="mb-6 flex items-center justify-between border-b border-amber-500/20 pb-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase mb-1">
            <Clock size={14} />
            <span>Follow-up Reminders</span>
          </div>
          <h1 className="text-xl font-black text-white uppercase">Pending Callbacks</h1>
        </div>
        <Link href="/" className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white">
          <ArrowLeft size={16} />
        </Link>
      </div>

      {loading ? (
        <p className="text-xs text-center text-amber-400 font-mono py-12 animate-pulse">Loading Scheduled Callbacks...</p>
      ) : leads.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
          <Inbox className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <p className="text-xs font-bold text-slate-500 uppercase">Koi scheduled callback baki nahi hai!</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {leads.map((lead) => (
            <div key={lead._id} className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/[0.03] space-y-2.5">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-bold text-white">{lead.businessName}</h3>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
                    <MapPin size={10} className="text-amber-400" />
                    <span>{lead.city}</span>
                    <span>•</span>
                    <span>{lead.category}</span>
                  </div>
                </div>
                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse">
                  CALLBACK
                </span>
              </div>

              {lead.callbackTime && (
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-bold flex items-center gap-2">
                  <Calendar size={13} />
                  <span>Scheduled Time: {lead.callbackTime}</span>
                </div>
              )}

              {lead.notes && (
                <div className="p-2.5 rounded-xl bg-black border border-amber-500/20 text-xs text-slate-300">
                  <span className="text-[10px] font-bold text-amber-400 block mb-1">Kya Baat Hui:</span>
                  <p className="text-[11px] italic">"{lead.notes}"</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <span className="text-xs font-mono text-amber-400">+91 {lead.phone}</span>
                <a href={`tel:+91${lead.phone}`} className="p-2 rounded-xl bg-amber-400 text-black font-bold text-xs flex items-center gap-1">
                  <Phone size={13} />
                  <span>Call Now</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}