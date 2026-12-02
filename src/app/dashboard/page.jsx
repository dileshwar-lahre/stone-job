'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function DashboardPage() {
  const [data, setData] = useState(null);

  const load = async () => {
    const res = await fetch('/api/dashboard');
    setData(await res.json());
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  const toggleCampaign = async () => {
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle_campaign' })
    });
    load();
  };

  if (!data) {
    return <div className="min-h-[60vh] flex items-center justify-center text-slate-300">Loading Outreach Dashboard...</div>;
  }

  const { cfg, mailboxes, stats } = data;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6 text-slate-100">
      {/* Sub-Navigation Links for /dashboard/* */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        <Link href="/dashboard" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold">
          Overview
        </Link>
        <Link href="/dashboard/upload" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Upload JSON & 10 Templates
        </Link>
        <Link href="/dashboard/sent" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Sent Mails ({stats.sent})
        </Link>
        <Link href="/dashboard/replies" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Replies ({stats.replied})
        </Link>
        <Link href="/dashboard/bounces" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Bounces & Health ({stats.bounced})
        </Link>
      </div>

      {/* Campaign Control Header */}
      <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Outreach Control Center</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Active Window: <span className="text-emerald-400 font-medium">{cfg.start_time} – {cfg.end_time} IST</span> | Daily Limit: <span className="text-amber-400 font-medium">{cfg.daily_limit_per_box}/mailbox</span>
          </p>
        </div>
        <button
          onClick={toggleCampaign}
          className={`px-6 py-2.5 rounded-lg font-bold text-white transition ${
            cfg.is_running ? 'bg-rose-600 hover:bg-rose-500' : 'bg-emerald-600 hover:bg-emerald-500'
          }`}
        >
          {cfg.is_running ? 'Pause Campaign' : 'Start Campaign'}
        </button>
      </div>

      {/* Clickable Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Link href="/dashboard/upload" className="bg-slate-900 p-4 rounded-xl border border-slate-800 hover:border-amber-500 transition">
          <p className="text-xs text-slate-400">Pending Data (Add More →)</p>
          <p className="text-2xl font-bold text-amber-400 mt-1">{stats.pending}</p>
        </Link>
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <p className="text-xs text-slate-400">Sent Today</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {stats.sentToday} / {mailboxes.length * cfg.daily_limit_per_box}
          </p>
        </div>
        <Link href="/dashboard/sent" className="bg-slate-900 p-4 rounded-xl border border-slate-800 hover:border-blue-500 transition">
          <p className="text-xs text-slate-400">Total Sent (View List →)</p>
          <p className="text-2xl font-bold text-blue-400 mt-1">{stats.sent}</p>
        </Link>
        <Link href="/dashboard/replies" className="bg-slate-900 p-4 rounded-xl border border-slate-800 hover:border-emerald-500 transition">
          <p className="text-xs text-slate-400">Replies (Open Inbox →)</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{stats.replied}</p>
        </Link>
        <Link href="/dashboard/bounces" className="bg-slate-900 p-4 rounded-xl border border-slate-800 hover:border-rose-500 transition">
          <p className="text-xs text-slate-400">Bounced (Manage →)</p>
          <p className="text-2xl font-bold text-rose-400 mt-1">{stats.bounced}</p>
        </Link>
      </div>

      {/* 15 Sender Mailboxes Live Health Table */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-x-auto">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center">
          <span className="font-semibold">15 Sender Mailboxes Live Health</span>
          <Link href="/dashboard/bounces" className="text-xs text-emerald-400 underline">
            Manage Bounces & Pause/Resume →
          </Link>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800 text-slate-300">
            <tr>
              <th className="p-3">Sender Mailbox</th>
              <th className="p-3">Sent Today</th>
              <th className="p-3">Total Sent</th>
              <th className="p-3">Bounce Rate</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {mailboxes.map((m) => {
              const rate = m.total_sent ? ((m.bounces / m.total_sent) * 100).toFixed(1) : '0.0';
              return (
                <tr key={m._id}>
                  <td className="p-3 font-medium">{m.email}</td>
                  <td className="p-3 text-emerald-400">{m.sent_today} / {cfg.daily_limit_per_box}</td>
                  <td className="p-3">{m.total_sent}</td>
                  <td className="p-3 text-rose-400">{rate}% ({m.bounces})</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${m.status === 'active' ? 'bg-emerald-900/70 text-emerald-300' : 'bg-rose-900/70 text-rose-300'}`}>
                      {m.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
