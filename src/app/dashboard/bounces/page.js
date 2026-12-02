'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function BouncesAndHealthPage() {
  const [mailboxes, setMailboxes] = useState([]);
  const [bouncedLeads, setBouncedLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [dRes, lRes] = await Promise.all([
      fetch('/api/dashboard'),
      fetch('/api/lead?status=bounced')
    ]);
    const d = await dRes.json();
    const l = await lRes.json();
    setMailboxes(d.mailboxes || []);
    setBouncedLeads(l.leads || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleBox = async (id) => {
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle_mailbox', id })
    });
    load();
  };

  const deleteLead = async (id) => {
    await fetch(`/api/lead?id=${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6 text-slate-100">
      {/* Sub-Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        <Link href="/dashboard" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Overview
        </Link>
        <Link href="/dashboard/upload" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Upload JSON & 10 Templates
        </Link>
        <Link href="/dashboard/sent" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Sent Mails
        </Link>
        <Link href="/dashboard/replies" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Replies
        </Link>
        <Link href="/dashboard/bounces" className="px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-semibold">
          Bounces & Health ({bouncedLeads.length})
        </Link>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-400 text-sm">Loading health & bounce data...</div>
      ) : (
        <>
          {/* Section 1: 15 Sender Mailboxes Bounce Rate & Health */}
          <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-x-auto">
            <div className="p-4 border-b border-slate-800 font-bold text-amber-400">
              15 Sender Mailboxes Bounce Rate (Auto-Pauses at ≥ 3% Bounce)
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800 text-slate-300">
                <tr>
                  <th className="p-3">Sender Mailbox</th>
                  <th className="p-3">Total Sent</th>
                  <th className="p-3">Bounced</th>
                  <th className="p-3">Bounce Rate</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {mailboxes.map((m) => {
                  const rate = m.total_sent ? ((m.bounces / m.total_sent) * 100).toFixed(2) : '0.00';
                  return (
                    <tr key={m._id} className="hover:bg-slate-800/40">
                      <td className="p-3 font-medium text-white">{m.email}</td>
                      <td className="p-3">{m.total_sent}</td>
                      <td className="p-3 text-rose-400">{m.bounces}</td>
                      <td className="p-3 font-bold text-rose-400">{rate}%</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            m.status === 'active'
                              ? 'bg-emerald-900/70 text-emerald-300'
                              : 'bg-rose-900/70 text-rose-300'
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => toggleBox(m._id)}
                          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded text-xs font-medium"
                        >
                          {m.status === 'active' ? 'Pause' : 'Resume'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Section 2: Bounced Client Emails with Delete Button */}
          <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-x-auto">
            <div className="p-4 border-b border-slate-800 font-bold text-rose-400">
              Bounced Client Gmails ({bouncedLeads.length})
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800 text-slate-300">
                <tr>
                  <th className="p-3">Bounced Gmail</th>
                  <th className="p-3">Business Name</th>
                  <th className="p-3">Sent From</th>
                  <th className="p-3">Remove from DB</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {bouncedLeads.map((l) => (
                  <tr key={l._id} className="hover:bg-slate-800/40">
                    <td className="p-3 text-rose-300 font-medium">{l.gmail}</td>
                    <td className="p-3">{l.business_name || '-'}</td>
                    <td className="p-3 text-slate-400 text-xs">{l.sent_by || '-'}</td>
                    <td className="p-3">
                      <button
                        onClick={() => deleteLead(l._id)}
                        className="px-3 py-1 bg-rose-700 hover:bg-rose-600 rounded text-xs font-bold text-white"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {!bouncedLeads.length && (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-slate-400">
                      Zero bounced emails so far!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
