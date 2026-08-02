"use client";

import React, { useState, useEffect } from "react";
import { Terminal, Shield, Cpu, RefreshCw, PhoneCall, CheckCircle2 } from "lucide-react";

export default function LiveFeedPage() {
  const [logs, setLogs] = useState([]);
  const [activeCity, setActiveCity] = useState("BILASPUR");
  const [isMining, setIsMining] = useState(true);

  // Simulate Real-time Lead Stream
  useEffect(() => {
    const interval = setInterval(() => {
      const mockLead = {
        id: Date.now(),
        businessName: ["Apex Builders", "Royal Interior", "FitPulse Gym", "SunSolar CG"][Math.floor(Math.random() * 4)],
        phone: `9827${Math.floor(100000 + Math.random() * 900000)}`,
        category: ["Real Estate", "Interior", "Fitness", "Solar"][Math.floor(Math.random() * 4)],
        city: "Bilaspur",
        time: new Date().toLocaleTimeString(),
      };

      setLogs((prev) => [mockLead, ...prev.slice(0, 19)]);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono p-6 pt-28 selection:bg-green-500 selection:text-black relative overflow-hidden">
      {/* Background Matrix Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#001100_1px,transparent_1px),linear-gradient(to_bottom,#001100_1px,transparent_1px)] bg-[size:24px_24px] opacity-40 pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10 space-y-6">
        
        {/* Top Header Status Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between p-5 rounded-2xl bg-[#030d03] border border-green-800/50 shadow-[0_0_30px_rgba(34,197,94,0.15)]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-green-950 border border-green-600/40 text-green-400">
              <Terminal size={24} className="animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-widest text-green-400 uppercase">
                STONENOX MATRIX // LIVE MINING FEED
              </h1>
              <p className="text-xs text-green-700">
                Target Node: CHHATTISGARH_CORE [{activeCity}]
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-4 sm:mt-0">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-950/60 border border-green-800/40 text-xs text-green-400">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
              <span>MINING ENGINE ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Live Terminal Output Console */}
        <div className="bg-black border border-green-900/60 rounded-2xl p-5 shadow-2xl relative">
          <div className="flex items-center justify-between border-b border-green-900/40 pb-3 mb-4 text-xs text-green-600">
            <span className="flex items-center gap-2">
              <Cpu size={14} /> SYSTEM TERMINAL - REALTIME DATA HIT
            </span>
            <span>CAP: 50 LEADS / DAY</span>
          </div>

          <div className="space-y-2.5 max-h-[480px] overflow-y-auto font-mono text-xs scrollbar-thin scrollbar-thumb-green-900">
            {logs.length === 0 ? (
              <div className="text-center py-12 text-green-800 animate-pulse">
                INITIALIZING EXTRACTION NODES...
              </div>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-green-950/20 border border-green-900/30 hover:border-green-500/50 transition-all gap-2"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-green-600 text-[10px]">{log.time}</span>
                    <span className="px-2 py-0.5 rounded bg-green-900/40 border border-green-700/30 text-[10px] text-green-300">
                      {log.category}
                    </span>
                    <span className="font-bold text-white tracking-wide">
                      {log.businessName}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-green-400 font-bold tracking-wider">
                      +91 {log.phone}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/30 uppercase">
                      {log.city}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}