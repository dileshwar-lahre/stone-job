"use client";
import React from "react";
import { Sparkles, Clock, CheckCircle2, XCircle } from "lucide-react";

export default function Footer() {
  return (
    <div className="fixed bottom-6 left-0 right-0 z-50 px-4">
      <div className="max-w-md mx-auto bg-black/90 text-white backdrop-blur-xl border border-white/10 p-2 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.5)] flex justify-between items-center gap-1">
        
        <button className="flex-1 flex flex-col items-center justify-center py-2.5 rounded-xl bg-white text-black font-black">
          <Sparkles size={18} className="mb-1" />
          <span className="text-[10px] font-bold tracking-wide uppercase">New</span>
        </button>

        <button className="flex-1 flex flex-col items-center justify-center py-2.5 rounded-xl text-slate-400 hover:text-white">
          <Clock size={18} className="mb-1" />
          <span className="text-[10px] font-bold tracking-wide uppercase">Callback</span>
        </button>

        <button className="flex-1 flex flex-col items-center justify-center py-2.5 rounded-xl text-slate-400 hover:text-white">
          <CheckCircle2 size={18} className="mb-1" />
          <span className="text-[10px] font-bold tracking-wide uppercase">Deals</span>
        </button>

        <button className="flex-1 flex flex-col items-center justify-center py-2.5 rounded-xl text-slate-400 hover:text-white">
          <XCircle size={18} className="mb-1" />
          <span className="text-[10px] font-bold tracking-wide uppercase">Dropped</span>
        </button>

      </div>
    </div>
  );
}