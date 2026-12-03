"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Send,
  Upload,
  MessageSquareReply,
  BarChart2,
  HelpCircle,
  Skull, // Clean Glowing Khopdi
  ChevronRight,
  Bell,
  X,
  Info,
  LogOut,
  UserCheck,
  User,
} from "lucide-react";

const navMenuLinks = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Send", href: "/dashboard/send", icon: Send },
  { name: "Upload", href: "/dashboard/upload", icon: Upload },
  { name: "Reply", href: "/dashboard/reply", icon: MessageSquareReply },
  { name: "Profile", href: "/profile", icon: User },
  { name: "Analytics", href: "/analytics", icon: BarChart2 },
];

const mobileMenuVariants = {
  initial: { opacity: 0, scale: 0.98, y: 10 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.04,
    },
  },
  exit: { opacity: 0, scale: 0.98, y: 10 },
};

const itemVariants = {
  initial: { opacity: 0, x: -10 },
  animate: { opacity: 1, x: 0 },
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    fetch("/api/me")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.authenticated) {
          setIsLoggedIn(true);
        } else {
          setIsLoggedIn(false);
        }
      })
      .catch(() => setIsLoggedIn(false));
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
      setIsLoggedIn(false);
      setOpen(false);
      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("Logout error", err);
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 z-50 w-full border-b border-white/5 bg-black max-sm:px-5 max-sm:py-4 px-6 py-4 font-mono">
        <div className="relative mx-auto flex max-w-md items-center justify-between">
          {/* Logo */}
          <Link href="/" className="relative z-50 flex items-center h-10 w-32">
            <img
              src="/images/Tex.png"
              alt="Stonenox Logo"
              className="absolute left-0 w-[120px] max-w-none object-contain"
            />
          </Link>

          <div className="flex items-center gap-2.5 mt-2">
            {/* Dotless Glowing Cyan Skull */}
            <button
              onClick={() => {
                if (!isLoggedIn) {
                  router.push("/login");
                } else {
                  router.push("/profile");
                }
              }}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-transparent active:scale-90 transition-transform"
            >
              {isLoggedIn ? (
                <div className="relative flex items-center justify-center text-cyan-400">
                  <Skull
                    size={24}
                    className="animate-pulse drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                  />
                </div>
              ) : (
                <HelpCircle
                  size={22}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                />
              )}
            </button>

            {/* Bell */}
            <button
              onClick={() => {
                setNotiOpen(!notiOpen);
                setOpen(false);
              }}
              className="relative flex h-10 w-10 items-center justify-center outline-none active:scale-90 transition-transform"
            >
              <Bell
                size={22}
                className={
                  notiOpen ? (isLoggedIn ? "text-cyan-400" : "text-red-500") : "text-white"
                }
              />
              <span
                className={`absolute top-2 right-2 h-2 w-2 rounded-full ${
                  isLoggedIn
                    ? "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                    : "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]"
                }`}
              />
            </button>

            {/* Menu */}
            <button
              onClick={() => {
                setOpen(!open);
                setNotiOpen(false);
              }}
              className="relative z-50 flex h-10 w-10 flex-col items-center justify-center outline-none active:scale-90 transition-all"
            >
              <div className="flex flex-col items-end gap-[5px]">
                <span
                  className={`block h-[2px] bg-white transition-all duration-300 ease-out rounded-full ${
                    open ? "w-5 translate-y-[7px] rotate-45" : "w-5"
                  }`}
                />
                <span
                  className={`block h-[2px] transition-all duration-300 ease-out rounded-full ${
                    isLoggedIn ? "bg-cyan-400" : "bg-red-500"
                  } ${open ? "w-0 opacity-0" : "w-3.5"}`}
                />
                <span
                  className={`block h-[2px] bg-white transition-all duration-300 ease-out rounded-full ${
                    open ? "w-5 -translate-y-[7px] -rotate-45" : "w-4"
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            variants={mobileMenuVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed inset-0 z-40 bg-black pt-24 px-5 pb-6 flex flex-col justify-between font-mono overflow-y-auto"
          >
            <div className="flex flex-col gap-2.5 mt-2">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 pl-2 mb-1">
                Workspace Nav
              </div>

              {navMenuLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <motion.div variants={itemVariants} key={link.name}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between p-3.5 rounded-xl border transition-colors ${
                        isActive
                          ? isLoggedIn
                            ? "border-cyan-500/40 bg-cyan-500/10 text-white"
                            : "border-red-500/40 bg-red-500/10 text-white"
                          : "border-white/[0.04] bg-white/[0.02] text-gray-300 active:bg-white/[0.05]"
                      }`}
                    >
                      <span className="text-[14px] font-medium tracking-wide flex items-center gap-3.5">
                        <div
                          className={`p-1.5 rounded-lg bg-white/5 ${
                            isLoggedIn ? "text-cyan-400" : "text-red-500"
                          }`}
                        >
                          <link.icon size={16} />
                        </div>
                        {link.name}
                      </span>
                      <ChevronRight size={14} className="text-gray-600" />
                    </Link>
                  </motion.div>
                );
              })}

              <motion.div variants={itemVariants} className="mt-4">
                {isLoggedIn ? (
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 font-bold text-sm"
                  >
                    <LogOut size={16} />
                    <span>Logout Root Session</span>
                  </button>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl border border-red-500/50 bg-red-600 text-black font-bold text-sm shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                  >
                    <UserCheck size={16} />
                    <span>Root Login</span>
                  </Link>
                )}
              </motion.div>
            </div>

            <div className="text-center text-[10px] text-gray-600 font-mono mt-6">
              STONENOX Matrix Utilities v1.0
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notification */}
      <AnimatePresence>
        {notiOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-[72px] right-4 left-4 z-40 overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0a0a0a] p-4 shadow-2xl max-w-md mx-auto font-mono"
          >
            <div className="flex items-center justify-between border-b border-white/[0.05] pb-2.5 mb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Bell
                  size={16}
                  className={isLoggedIn ? "text-cyan-400" : "text-red-500"}
                />{" "}
                Pipeline Broadcast
              </div>
              <button
                onClick={() => setNotiOpen(false)}
                className="p-1 rounded-md bg-white/5 text-gray-400"
              >
                <X size={14} />
              </button>
            </div>

            <div
              className={`relative flex gap-3 p-3.5 rounded-xl border ${
                isLoggedIn
                  ? "bg-cyan-950/20 border-cyan-900/40"
                  : "bg-red-950/20 border-red-900/30"
              }`}
            >
              <div
                className={`absolute left-0 top-0 bottom-0 w-[3px] ${
                  isLoggedIn ? "bg-cyan-400" : "bg-red-600"
                }`}
              />
              <div
                className={`p-1.5 h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isLoggedIn
                    ? "bg-cyan-950/50 text-cyan-400"
                    : "bg-red-950/50 text-red-500"
                }`}
              >
                <Info size={14} />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-black text-white">
                    {isLoggedIn ? "Status: Root System Active" : "Status: Restricted"}
                  </span>
                  <span
                    className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-md ${
                      isLoggedIn
                        ? "text-cyan-400 bg-cyan-950/50"
                        : "text-red-500 bg-red-950/40"
                    }`}
                  >
                    {isLoggedIn ? "ACTIVE" : "LOCKED"}
                  </span>
                </div>
                <p className="text-[12px] text-gray-400 font-medium">
                  {isLoggedIn
                    ? "Welcome Root Administrator. All system metrics and calling pipelines are synced in Blue mode."
                    : "System locked. Please complete Root authentication to access workspace metrics."}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}