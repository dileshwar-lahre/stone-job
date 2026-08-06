"use client";
import { useState, useEffect, useRef } from "react";
import HackerSyncOverlay from "./components/HackerSyncOverlay";
import { 
  Phone, MessageSquare, Check, X, Calendar, 
  Clock, Inbox, RefreshCw, FileText, Send, PhoneCall
} from "lucide-react";

export default function Home() {
  const [leads, setLeads] = useState([]);
  const [showHackerOverlay, setShowHackerOverlay] = useState(true);

  // Call Tracking States
  const [pendingCallLead, setPendingCallLead] = useState(null);
  const [activeCallLead, setActiveCallLead] = useState(null);
  
  // Modal Response Form States
  const [responseType, setCallResponseType] = useState("Interested");
  const [callbackDate, setCallbackDate] = useState("");
  const [callbackTime, setCallbackTime] = useState("");
  const [conversationNotes, setConversationNotes] = useState("");
  const [savingResponse, setSavingResponse] = useState(false);

  const callStartTimeRef = useRef(null);
  const pendingLeadRef = useRef(null);
  pendingLeadRef.current = pendingCallLead;

  // Fetch Fresh Uncalled Leads
  const fetchRealLeads = async () => {
    try {
      const res = await fetch("/api/leads?status=New");
      const result = await res.json();

      if (result.success && Array.isArray(result.data)) {
        const seenPhones = new Set();
        const freshLeads = [];

        for (const item of result.data) {
          const isNewLead = !item.status || item.status === "New";
          if (item.phone && !seenPhones.has(item.phone) && isNewLead) {
            seenPhones.add(item.phone);
            freshLeads.push({
              id: item._id,
              name: item.businessName || "Verified Business",
              owner: item.ownerName || "",
              company: item.companyName || "",
              phone: item.phone,
              date: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "Today",
              status: "New",
              category: item.category || "General",
              city: item.city || "Bilaspur"
            });
          }
        }
        setLeads(freshLeads);
      }
    } catch (error) {
      console.error("Failed to fetch leads:", error);
    }
  };

  useEffect(() => {
    const lastSyncDate = localStorage.getItem("stonenox_last_sync");
    const today = new Date().toDateString();

    if (lastSyncDate === today) {
      setShowHackerOverlay(false);
      fetchRealLeads();
    }
  }, []);

  // Detect Return after Call Ends
  useEffect(() => {
    const handleAppReturn = () => {
      if (document.visibilityState === "visible" && pendingLeadRef.current && callStartTimeRef.current) {
        const duration = Date.now() - callStartTimeRef.current;

        // If call lasted 3+ seconds, trigger response modal
        if (duration >= 3000) {
          setActiveCallLead(pendingLeadRef.current);
        }
        
        setPendingCallLead(null);
        callStartTimeRef.current = null;
        setCallResponseType("Interested");
        setCallbackDate("");
        setCallbackTime("");
        setConversationNotes("");
      }
    };

    window.addEventListener("focus", handleAppReturn);
    document.addEventListener("visibilitychange", handleAppReturn);

    return () => {
      window.removeEventListener("focus", handleAppReturn);
      document.removeEventListener("visibilitychange", handleAppReturn);
    };
  }, []);

  const handleHackerSyncComplete = () => {
    localStorage.setItem("stonenox_last_sync", new Date().toDateString());
    setShowHackerOverlay(false);
    fetchRealLeads();
  };

  // Initiate Phone Call
  const handleInitiateCall = (lead) => {
    callStartTimeRef.current = Date.now();
    setPendingCallLead(lead);
    window.location.href = `tel:+91${lead.phone}`;
  };

  // Save Response & Remove Lead from Home Queue
  const handleSaveResponse = async () => {
    if (!activeCallLead) return;
    setSavingResponse(true);

    let callbackString = "";
    if (responseType === "Call Back") {
      callbackString = `${callbackDate} ${callbackTime}`.trim();
    }

    try {
      await fetch("/api/leads/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: activeCallLead.phone,
          responseType: responseType,
          notes: conversationNotes,
          callbackTime: callbackString
        })
      });

      // Remove from Home Feed immediately
      setLeads(prevLeads => prevLeads.filter(l => l.id !== activeCallLead.id));
      setActiveCallLead(null);
    } catch (err) {
      console.error("Failed to save call response:", err);
    } finally {
      setSavingResponse(false);
    }
  };

  // Quick Action: Right Check (Interested) & Cross (Dropped)
  const handleQuickStatusChange = async (lead, newStatus) => {
    // Remove immediately from UI
    setLeads(prevLeads => prevLeads.filter(l => l.id !== lead.id));

    try {
      await fetch("/api/leads/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: lead.phone,
          status: newStatus,
          responseType: newStatus
        })
      });
    } catch (err) {
      console.error("Failed to update quick status:", err);
    }
  };

  const triggerWhatsAppAPI = (phone, businessName) => {
    const cleanNumber = phone.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(`Hello ${businessName}, we saw your listing. Can we share our portfolio?`);
    window.open(`https://wa.me/91${cleanNumber}?text=${message}`, '_blank');
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 mt-4 md:mt-12 mb-12 min-h-screen bg-black text-slate-100 font-sans">
      
      {showHackerOverlay && (
        <HackerSyncOverlay onComplete={handleHackerSyncComplete} />
      )}

      {/* Header */}
      <div className="mb-6 flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h1 className="text-xl font-black tracking-wider bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent uppercase">
            STONENOX CRM
          </h1>
          <p className="text-[10px] text-cyan-400 font-bold tracking-widest uppercase">
            Uncalled Calling Queue ({leads.length} Leads)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => { setShowHackerOverlay(true); }}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 border border-white/10 active:scale-95 transition-all"
            title="Force Re-Sync"
          >
            <RefreshCw size={12} />
          </button>
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
        </div>
      </div>

      {/* Lead Cards List */}
      <div className="space-y-3.5">
        {leads.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-white/5 rounded-2xl bg-white/[0.01] flex flex-col items-center justify-center gap-3">
            <Inbox className="w-8 h-8 text-slate-600 stroke-[1.5]" />
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Home Page ke saare uncalled calls complete!
            </p>
            <span className="text-[10px] text-cyan-400 font-mono">
              Naye data ke liye scraper run karein.
            </span>
          </div>
        ) : (
          leads.map((lead) => (
            <div 
              key={lead.id}
              className="group p-4 rounded-2xl border border-white/[0.07] hover:border-cyan-500/30 transition-all duration-300 relative overflow-hidden bg-gradient-to-br from-white/[0.02] to-transparent"
            >
              <div className="flex justify-between items-start gap-3 mb-2 relative z-10">
                <div>
                  <h3 className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors tracking-wide">
                    {lead.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-500 font-medium">
                    <Calendar size={10} />
                    <span>{lead.date}</span>
                    <span>•</span>
                    <span className="text-cyan-400/80 font-semibold">{lead.city}</span>
                    <span>•</span>
                    <span className="text-slate-400">{lead.category}</span>
                  </div>
                </div>
                
                <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border bg-cyan-500/10 text-cyan-400 border-cyan-500/20">
                  NEW
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-white/5 relative z-10">
                <div className="flex gap-2">
                  <button
                    onClick={() => handleInitiateCall(lead)}
                    className="w-9 h-9 flex items-center justify-center bg-cyan-500 text-slate-950 rounded-xl hover:bg-cyan-400 active:scale-95 transition-all shadow-[0_4px_12px_rgba(6,182,212,0.15)]"
                    title="Call Lead"
                  >
                    <Phone size={14} strokeWidth={2.5} />
                  </button>

                  <button
                    onClick={() => triggerWhatsAppAPI(lead.phone, lead.name)}
                    className="w-9 h-9 flex items-center justify-center bg-[#25D366]/10 text-[#25D366] border border-[#25D366]/20 rounded-xl hover:bg-[#25D366]/20 active:scale-95 transition-all"
                    title="WhatsApp Business"
                  >
                    <MessageSquare size={14} strokeWidth={2.5} />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {/* Right Check Icon -> Interested */}
                  <button
                    onClick={() => handleQuickStatusChange(lead, "Interested")}
                    className="w-9 h-9 flex items-center justify-center bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl hover:bg-emerald-500/20 active:scale-95 transition-all"
                    title="Mark Interested"
                  >
                    <Check size={14} strokeWidth={2.5} />
                  </button>

                  {/* Cut Cross Icon -> Dropped */}
                  <button
                    onClick={() => handleQuickStatusChange(lead, "Dropped")}
                    className="w-9 h-9 flex items-center justify-center bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/20 active:scale-95 transition-all"
                    title="Drop Lead (Not Interested)"
                  >
                    <X size={14} strokeWidth={2.5} />
                  </button>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

      {/* CALL RESPONSE POPUP MODAL */}
      {activeCallLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl border border-cyan-500/30 bg-[#0a0a0a] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.9)] space-y-4">
            
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
                <PhoneCall size={14} className="animate-pulse" />
                <span>Call Response: {activeCallLead.name}</span>
              </div>
              <button onClick={() => setActiveCallLead(null)} className="text-gray-500 hover:text-white">
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="text-[11px] text-slate-400 font-mono mb-2 block">1. Kya Response Tha Unka?</label>
              <select
                value={responseType}
                onChange={(e) => setCallResponseType(e.target.value)}
                className="w-full bg-zinc-950 border border-white/10 rounded-xl p-2.5 text-xs text-cyan-400 font-bold outline-none focus:border-cyan-400 mb-3 cursor-pointer"
              >
                <option value="Interested">🟢 Interested (Client interested hai)</option>
                <option value="Call Back">🟡 Call Back (Time & Date set karo)</option>
                <option value="Not Interested">🔴 Not Interested (Mana kar diya)</option>
              </select>

              {responseType === "Call Back" && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-2 mb-3">
                  <div className="flex items-center gap-1.5 text-amber-400 text-[11px] font-bold">
                    <Clock size={12} />
                    <span>Callback Schedule Date & Time:</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={callbackDate}
                      onChange={(e) => setCallbackDate(e.target.value)}
                      className="bg-black border border-white/10 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-amber-400"
                    />
                    <input
                      type="time"
                      value={callbackTime}
                      onChange={(e) => setCallbackTime(e.target.value)}
                      className="bg-black border border-white/10 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="text-[11px] text-slate-400 font-mono mb-1.5 flex items-center gap-1">
                <FileText size={12} className="text-cyan-400" />
                <span>2. Conversation Brief ("Kya Baat Hui"):</span>
              </label>
              <textarea
                rows={3}
                value={conversationNotes}
                onChange={(e) => setConversationNotes(e.target.value)}
                placeholder="e.g. Price chart maanga hai, kal baat hogi..."
                className="w-full rounded-xl bg-zinc-950 border border-white/10 p-2.5 text-xs text-slate-100 placeholder:text-slate-600 outline-none focus:border-cyan-400 font-sans"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setActiveCallLead(null)}
                className="flex-1 py-2 rounded-xl border border-white/10 text-xs text-slate-400 hover:text-white font-mono"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={savingResponse}
                onClick={handleSaveResponse}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-cyan-400 text-black font-bold text-xs hover:bg-cyan-300 transition"
              >
                <Send size={13} />
                <span>{savingResponse ? "Saving..." : "OK / Save"}</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}