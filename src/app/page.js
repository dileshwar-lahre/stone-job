"use client";
import { useState } from "react";
import { Phone, MessageSquare, Check, X, RotateCcw, Calendar, Clock, Inbox } from "lucide-react";

// Mock Data Structure
const initialLeads = [
  { id: 1, name: "Balaji Builders Bilaspur", phone: "9827154321", date: "2026-06-10", status: "New", callbackTime: null },
  { id: 2, name: "Delta Gym Sector-2", phone: "7000213456", date: "2026-06-15", status: "New", callbackTime: null },
  { id: 3, name: "Elite Interior Design", phone: "9131456789", date: "2026-06-20", status: "Pending", callbackTime: "3:30 PM Call Back" },
  { id: 4, name: "Karan Car Care", phone: "8827345612", date: "2026-06-22", status: "Closed", callbackTime: null },
  { id: 5, name: "Sharma Electricals", phone: "7771234567", date: "2026-06-25", status: "Dropped", callbackTime: null },
];

export default function Home() {
  const [leads, setLeads] = useState(initialLeads);

  // Status badalne ka logic
  const handleStatusChange = (id, newStatus) => {
    setLeads(leads.map(lead => lead.id === id ? { ...lead, status: newStatus } : lead));
  };

  // Callback Time update karne ke liye
  const setCallbackTime = (id, timeText) => {
    setLeads(leads.map(lead => {
      if (lead.id === id) {
        return { 
          ...lead, 
          callbackTime: timeText || null,
          status: timeText.trim() !== "" ? "Pending" : "New"
        };
      }
      return lead;
    }));
  };

  const triggerWhatsAppAPI = (phone) => {
    window.open(`https://wa.me/91${phone}?text=Hello%20from%20STONENOX`, '_blank');
  };

  return (
    // Pure Black BG, Margin Top for desktop (md:mt-12) to stay clear of navbar
    <div className="w-full max-w-md mx-auto px-4 mt-4 md:mt-12 mb-12 min-h-screen bg-black text-slate-100 antialiased selection:bg-cyan-500/30">
      
      {/* 🚀 STONENOX Rocket Branding Header */}
      <div className="mb-6 flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h1 className="text-xl font-black tracking-wider bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent uppercase">
            STONENOX CRM
          </h1>
          <p className="text-[10px] text-cyan-400 font-bold tracking-widest uppercase">Lead Funnel Engine v2.0</p>
        </div>
        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
      </div>

      {/* 📦 All Leads Container - Showing all data cleanly together */}
      <div className="space-y-3.5">
        {leads.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-white/5 rounded-2xl bg-white/[0.01] flex flex-col items-center justify-center gap-3">
            <Inbox className="w-8 h-8 text-slate-600 stroke-[1.5]" />
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Bhai abhi koi data nahi hai!
            </p>
          </div>
        ) : (
          leads.map((lead) => (
            <div 
              key={lead.id}
              className={`group p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden backdrop-blur-xl bg-gradient-to-br from-white/[0.02] to-transparent ${
                lead.status === "Pending" ? "border-amber-500/20 hover:border-amber-500/40" : 
                lead.status === "Closed" ? "border-emerald-500/20 hover:border-emerald-500/40" : 
                lead.status === "Dropped" ? "border-red-500/15 hover:border-red-500/30" :
                "border-white/[0.07] hover:border-white/20"
              }`}
            >
              {/* Subtle design gradient inside cards */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-white/[0.01] to-transparent rounded-bl-full pointer-events-none" />

              {/* Card Header */}
              <div className="flex justify-between items-start gap-3 mb-3 relative z-10">
                <div>
                  <h3 className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors tracking-wide">
                    {lead.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-500 font-medium">
                    <Calendar size={10} />
                    <span>{lead.date}</span>
                  </div>
                </div>
                
                {/* Dynamic Status Badges */}
                <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                  lead.status === "New" ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" :
                  lead.status === "Pending" ? "bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse" :
                  lead.status === "Closed" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                  "bg-red-500/10 text-red-400 border-red-500/20"
                }`}>
                  {lead.status}
                </span>
              </div>

              {/* 🕒 Callback Time Logger Input */}
              {(lead.status === "New" || lead.status === "Pending") && (
                <div className="mb-4 relative z-10">
                  <div className="relative flex items-center">
                    <Clock size={12} className="absolute left-3 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Thodi der baad call? Time likho..."
                      defaultValue={lead.callbackTime || ""}
                      onBlur={(e) => setCallbackTime(lead.id, e.target.value)}
                      className="w-full bg-zinc-950 border border-white/5 focus:border-cyan-500/50 text-slate-300 placeholder-slate-600 pl-8 pr-3 py-2 rounded-xl text-xs focus:outline-none transition-all font-medium"
                    />
                  </div>
                </div>
              )}

              {/* 🛠️ Action Controls Container */}
              <div className="flex items-center justify-between pt-3 border-t border-white/5 relative z-10">
                
                {/* Communication Channels */}
                <div className="flex gap-2">
                  <a
                    href={`tel:${lead.phone}`}
                    className="w-9 h-9 flex items-center justify-center bg-cyan-500 text-slate-950 rounded-xl hover:bg-cyan-400 active:scale-95 transition-all shadow-[0_4px_12px_rgba(6,182,212,0.15)]"
                    title="Call Now"
                  >
                    <Phone size={14} strokeWidth={2.5} />
                  </a>
                  <button
                    onClick={() => triggerWhatsAppAPI(lead.phone)}
                    className="w-9 h-9 flex items-center justify-center bg-[#25D366]/10 text-[#25D366] border border-[#25D366]/20 rounded-xl hover:bg-[#25D366]/20 active:scale-95 transition-all"
                    title="WhatsApp Sync"
                  >
                    <MessageSquare size={14} strokeWidth={2.5} />
                  </button>
                </div>

                {/* Funnel Status Switch Actions */}
                <div className="flex gap-1.5">
                  {lead.status !== "Closed" && (
                    <button
                      onClick={() => handleStatusChange(lead.id, "Closed")}
                      className="w-9 h-9 flex items-center justify-center bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl hover:bg-emerald-500/20 active:scale-95 transition-all"
                      title="Mark Closed"
                    >
                      <Check size={14} strokeWidth={2.5} />
                    </button>
                  )}
                  {lead.status !== "Dropped" && (
                    <button
                      onClick={() => handleStatusChange(lead.id, "Dropped")}
                      className="w-9 h-9 flex items-center justify-center bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/20 active:scale-95 transition-all"
                      title="Drop Lead"
                    >
                      <X size={14} strokeWidth={2.5} />
                    </button>
                  )}
                  {(lead.status === "Closed" || lead.status === "Dropped") && (
                    <button
                      onClick={() => handleStatusChange(lead.id, "New")}
                      className="w-9 h-9 flex items-center justify-center bg-white/5 text-slate-400 border border-white/10 rounded-xl hover:bg-white/10 active:scale-95 transition-all"
                      title="Reset Status"
                    >
                      <RotateCcw size={14} strokeWidth={2.5} />
                    </button>
                  )}
                </div>

              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}