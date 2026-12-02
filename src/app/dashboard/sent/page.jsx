'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function SentMailsPage() {
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/lead?status=sent')
      .then((r) => r.json())
      .then((d) => {
        setLeads(d.leads || []);
        setLoading(false);
      });
  }, []);

  const filtered = leads.filter(
    (l) =>
      (l.business_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (l.gmail || '').toLowerCase().includes(search.toLowerCase()) ||
      (l.sent_by || '').toLowerCase().includes(search.toLowerCase())
  );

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
        <Link href="/dashboard/sent" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold">
          Sent Mails ({leads.length})
        </Link>
        <Link href="/dashboard/replies" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Replies
        </Link>
        <Link href="/dashboard/bounces" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Bounces & Health
        </Link>
      </div>

      {/* Header & Search */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h1 className="text-xl font-bold text-blue-400">Sent Emails Log ({filtered.length})</h1>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search business, client gmail, or sender..."
          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm w-full md:w-80"
        />
      </div>

      {/* Sent Mails Table */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-slate-400 text-sm">Loading sent emails...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800 text-slate-300">
              <tr>
                <th className="p-3">Business Name</th>
                <th className="p-3">Category / Region</th>
                <th className="p-3">Client Gmail</th>
                <th className="p-3">Sent From</th>
                <th className="p-3">Template</th>
                <th className="p-3">Sent Time (IST)</th>
                <th className="p-3">FB Page</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((l) => (
                <tr key={l._id} className="hover:bg-slate-800/40">
                  <td className="p-3 font-medium text-white">{l.business_name || '-'}</td>
                  <td className="p-3 text-slate-400">
                    {l.category || '-'} {l.region ? `(${l.region})` : ''}
                  </td>
                  <td className="p-3 text-blue-300">{l.gmail}</td>
                  <td className="p-3 text-emerald-300 text-xs">{l.sent_by}</td>
                  <td className="p-3 text-amber-400 font-medium">#{l.template_used || 1}</td>
                  <td className="p-3 text-xs text-slate-400">{l.sent_at}</td>
                  <td className="p-3">
                    {l.facebook_url ? (
                      <a
                        href={l.facebook_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-blue-400 underline"
                      >
                        View ↗
                      </a>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-400">
                    No sent emails found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
