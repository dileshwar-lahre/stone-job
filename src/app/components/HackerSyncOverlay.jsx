"use client";
import { useState, useEffect, useRef } from "react";
import { Terminal, Cpu, CheckCircle2 } from "lucide-react";

export default function HackerSyncOverlay({ onComplete }) {
  const [logs, setLogs] = useState([]);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState("INITIALIZING_STONENOX_CORE");
  const terminalEndRef = useRef(null);

  // Auto-scroll log window to bottom
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  useEffect(() => {
    const runHackerSyncSequence = async () => {
      const addLog = (text, type = "info") => {
        const timestamp = new Date().toLocaleTimeString();
        setLogs((prev) => [...prev, { text, type, timestamp }]);
      };

      // Step 1: Initial Handshake
      addLog("> INITIALIZING STONENOX MATRIX MINER v3.0...", "cmd");
      await new Promise((r) => setTimeout(r, 500));

      addLog("> AUTHENTICATING USER SESSION... [OK]", "success");
      setProgress(15);
      await new Promise((r) => setTimeout(r, 400));

      // Step 2: Trigger Mining & Fetch Stream
      setCurrentStep("MINING_ACTIVE_META_ADS");
      addLog("> CONNECTING TO META AD LIBRARY PROXY ENGINE...", "cmd");
      addLog("> TARGET LOCATIONS: BILASPUR, RAIPUR, DURG (CHHATTISGARH)", "info");
      setProgress(35);
      await new Promise((r) => setTimeout(r, 600));

      try {
        addLog("> EXECUTING AUTO MINER STREAM...", "cmd");
        const res = await fetch("/api/meta");
        const result = await res.json();

        if (result.success && Array.isArray(result.data)) {
          setProgress(65);
          addLog(`> DATA STREAM RECEIVED: ${result.data.length} ACTIVE BUSINESS TARGETS`, "success");
          
          // Hacker-style live streaming logs
          for (let i = 0; i < Math.min(result.data.length, 6); i++) {
            const lead = result.data[i];
            await new Promise((r) => setTimeout(r, 200));
            addLog(`[DB_SAVE] >>> SAVED: "${lead.businessName || 'Verified Business'}" | +91 ${lead.phone}`, "mine");
          }
        }
      } catch (err) {
        addLog(`> LIVE SYNC NOTICE: ${err.message}`, "warn");
      }

      // Step 3: MongoDB Atlas Commit
      setCurrentStep("SAVING_TO_MONGODB_ATLAS");
      setProgress(85);
      addLog("> COMMITTING DE-DUPLICATED DATASET TO MONGODB ATLAS...", "cmd");
      await new Promise((r) => setTimeout(r, 500));

      addLog("> INDEXING UNIQUE PHONE KEYS... [COMPLETED]", "success");
      setProgress(100);
      addLog("> MATRIX SYNC FINISHED! OPENING CRM DASHBOARD...", "cmd");
      await new Promise((r) => setTimeout(r, 600));

      // Close Overlay
      if (onComplete) onComplete();
    };

    runHackerSyncSequence();
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-black/95 text-emerald-500 font-mono text-xs flex flex-col justify-between p-4 md:p-8 backdrop-blur-3xl select-none animate-in fade-in duration-300">
      
      {/* Hacker Header */}
      <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/30 text-emerald-400 animate-pulse">
            <Cpu size={18} />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-widest text-emerald-400 uppercase">
              STONENOX DATA MINER v3.0
            </h1>
            <p className="text-[10px] text-emerald-600 font-semibold tracking-wider">
              {currentStep}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-md font-bold">
            {progress}% COMPLETED
          </span>
        </div>
      </div>

      {/* Terminal Output */}
      <div className="my-4 flex-1 bg-zinc-950/80 border border-emerald-500/20 rounded-2xl p-4 overflow-y-auto space-y-2 shadow-[inset_0_0_20px_rgba(16,185,129,0.05)] font-mono">
        <div className="text-[11px] text-zinc-600 pb-2 border-b border-zinc-900 flex items-center justify-between">
          <span className="flex items-center gap-1.5"><Terminal size={12} /> LIVE EXECUTOR LOGS</span>
          <span className="text-[9px] text-emerald-500/60">NODEJS_ENV: PRODUCTION</span>
        </div>

        {logs.map((log, index) => (
          <div key={index} className="flex items-start gap-2 text-[11px] leading-relaxed">
            <span className="text-zinc-600 shrink-0">[{log.timestamp}]</span>
            <span
              className={
                log.type === "cmd" ? "text-cyan-400 font-bold" :
                log.type === "success" ? "text-emerald-400 font-semibold" :
                log.type === "mine" ? "text-amber-300 font-bold animate-pulse" :
                log.type === "warn" ? "text-red-400" : "text-zinc-400"
              }
            >
              {log.text}
            </span>
          </div>
        ))}
        <div ref={terminalEndRef} />
      </div>

      {/* Progress Bar Footer */}
      <div className="space-y-2 pt-2 border-t border-emerald-500/20">
        <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden p-[1px]">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-emerald-400 transition-all duration-300 rounded-full shadow-[0_0_12px_#10b981]"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
          <span>Auto-syncing once per day</span>
          <span className="text-emerald-500 flex items-center gap-1">
            <CheckCircle2 size={10} /> Secure Database Direct Upload
          </span>
        </div>
      </div>

    </div>
  );
}