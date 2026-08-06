"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Clock, CheckCircle2, XCircle } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();

  const navItems = [
    {
      name: "New",
      href: "/",
      icon: Sparkles
    },
    {
      name: "Callback",
      href: "/pending",
      icon: Clock
    },
    {
      name: "Deals",
      href: "/interested",
      icon: CheckCircle2
    },
    {
      name: "Dropped",
      href: "/dropped",
      icon: XCircle
    }
  ];

  return (
    <div className="fixed bottom-6 left-0 right-0 z-50 px-4">
      <div className="max-w-md mx-auto bg-black/90 text-white backdrop-blur-xl border border-white/10 p-1.5 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.8)] flex justify-between items-center gap-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex-1 flex flex-col items-center justify-center py-2 rounded-xl transition-all duration-300 font-bold active:scale-95 ${
                isActive
                  ? "bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)] font-black"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon size={18} className={`mb-1 ${isActive ? "text-black" : ""}`} />
              <span className="text-[10px] tracking-wide uppercase">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}