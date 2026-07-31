"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Skull,
  Lock,
  User,
  ArrowRight,
  ShieldAlert,
  X,
  Eye,
  EyeOff,
  AlertTriangle
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        router.push("/");
        router.refresh();
      } else {
        setShowWarningModal(true);
      }
    } catch (err) {
      setShowWarningModal(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-black text-white font-mono flex items-center justify-center p-4 relative overflow-hidden selection:bg-red-600 selection:text-white">
      {/* Background Matrix Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0d0d0d_1px,transparent_1px),linear-gradient(to_bottom,#0d0d0d_1px,transparent_1px)] bg-[size:32px_32px] opacity-80 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Login Card Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative w-full max-w-sm bg-[#050505] border border-white/10 rounded-2xl p-7 sm:p-8 shadow-[0_0_50px_rgba(0,0,0,0.9)] backdrop-blur-xl z-10"
      >
        {/* Header with Glowing Skull */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-red-950/30 border border-red-800/40 text-red-500 mb-4 shadow-[0_0_20px_rgba(239,68,68,0.3)]">
            <Skull size={32} className="animate-pulse" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-widest uppercase">
            ROOT LOGIN
          </h1>
          <p className="text-[11px] text-gray-500 mt-1 font-sans">
            Authentication terminal
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">
              Username
            </label>
            <div className="relative flex items-center">
              <User size={15} className="absolute left-3.5 text-gray-500" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter root key"
                className="w-full bg-black border border-white/10 focus:border-red-600/70 focus:ring-1 focus:ring-red-600/40 rounded-xl px-4 py-3 pl-10 text-xs text-white placeholder:text-gray-700 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">
              Passkey Secret
            </label>
            <div className="relative flex items-center">
              <Lock size={15} className="absolute left-3.5 text-gray-500" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-black border border-white/10 focus:border-red-600/70 focus:ring-1 focus:ring-red-600/40 rounded-xl px-4 py-3 pl-10 pr-10 text-xs text-white placeholder:text-gray-700 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 text-gray-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3 relative group bg-white hover:bg-gray-200 text-black font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.15)] disabled:opacity-50"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Authenticate</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-4 border-t border-white/5 text-center text-[10px] text-gray-600 uppercase tracking-wider">
          Stonenox Core Security System
        </div>
      </motion.div>

      {/* Legal Warning Modal */}
      <AnimatePresence>
        {showWarningModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowWarningModal(false)}
              className="fixed inset-0 bg-black/85 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              className="relative w-full max-w-md bg-[#0a0a0a] border border-red-600/50 rounded-2xl p-6 sm:p-7 shadow-[0_0_60px_rgba(220,38,38,0.3)] z-10"
            >
              <button
                onClick={() => setShowWarningModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white"
              >
                <X size={16} />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-red-600/20 text-red-500 border border-red-600/40">
                  <ShieldAlert size={24} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-red-500 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle size={14} /> SECURITY ALERT
                  </h3>
                  <span className="text-[10px] text-gray-400">Authentication Failed</span>
                </div>
              </div>

              <div className="bg-red-950/20 border border-red-900/40 rounded-xl p-4 mb-5">
                <p className="text-xs text-gray-300 leading-relaxed font-sans font-medium">
                  <strong className="text-red-400 uppercase tracking-wide block mb-1">
                    UNAUTHORIZED ACCESS WARNING:
                  </strong>
                  If you are not an authorized administrator or employee, do not attempt further login entries. Continued unauthorized attempts are actively logged and will result in immediate legal action under cybersecurity laws.
                </p>
              </div>

              <button
                onClick={() => setShowWarningModal(false)}
                className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-2.5 rounded-xl text-xs uppercase shadow-[0_0_15px_rgba(220,38,38,0.4)]"
              >
                I Understand & Dismiss
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}