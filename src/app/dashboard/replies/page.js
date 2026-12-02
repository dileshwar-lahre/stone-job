'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function RepliesPage() {
  const [leads, setLeads] = useState([]);
  const [replyBoxes, setReplyBoxes] = useState({});
  const [sendingId, setSendingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch('/api/lead?status=replied')
      .then((r) => r.json())
      .then((d) => {
        setLeads(d.leads || []);
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const sendReply = async (id) => {
    const message = replyBoxes[id];
    if (!message || !message.trim()) return;
    setSendingId(id);
    try {
      const res = await fetch('/api/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead_id: id, message })
      });
      if (res.ok) {
        alert('Reply sent successfully!');
        setReplyBoxes({ ...replyBoxes, [id]: '' });
      } else {
        alert('Failed to send reply.');
      }
    } finally {
      setSendingId(null);
    }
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
        <Link href="/dashboard/replies" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold">
          Replies ({leads.length})
        </Link>
        <Link href="/dashboard/bounces" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Bounces & Health
        </Link>
      </div>

      <h1 className="text-xl font-bold text-emerald-400">Client Replies Inbox ({leads.length})</h1>

      {loading ? (
        <div className="p-8 text-center text-slate-400 text-sm">Loading replies...</div>
      ) : (
        <div className="space-y-4">
          {leads.map((l) => (
            <div key={l._id} className="bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-3">
              {/* Top Bar: Business Info + FB Link + Delete Button */}
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <span className="font-bold text-lg text-emerald-400">{l.business_name || 'Unknown Business'}</span>
                  <span className="text-sm text-slate-300 ml-2">
                    ({l.gmail} {l.phone && l.phone !== 'N/A' ? `| ${l.phone}` : ''})
                  </span>
                  {l.region && <span className="ml-2 text-xs text-amber-400">[{l.region}]</span>}
                  {l.facebook_url && (
                    <a
                      href={l.facebook_url}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-3 text-xs text-blue-400 underline"
                    >
                      Open FB Page ↗
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">Via: {l.sent_by}</span>
                  <button
                    onClick={() => deleteLead(l._id)}
                    className="px-3 py-1.5 bg-rose-700 hover:bg-rose-600 rounded-lg text-xs font-bold text-white"
                  >
                    Delete Lead
                  </button>
                </div>
              </div>

              {/* Client's Reply Message */}
              <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 text-sm text-slate-200 whitespace-pre-wrap">
                {l.reply_text || '(Empty message body)'}
              </div>

              {/* Direct Reply Input & Button */}
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="text"
                  value={replyBoxes[l._id] || ''}
                  onChange={(e) => setReplyBoxes({ ...replyBoxes, [l._id]: e.target.value })}
                  placeholder="Write reply with your 2-min demo video link & portfolio links..."
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-white"
                />
                <button
                  disabled={sendingId === l._id}
                  onClick={() => sendReply(l._id)}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-bold text-sm text-white disabled:opacity-50"
                >
                  {sendingId === l._id ? 'Sending...' : 'Send Reply'}
                </button>
              </div>
            </div>
          ))}

          {!leads.length && (
            <div className="bg-slate-900 p-8 rounded-xl border border-slate-800 text-center text-slate-400 text-sm">
              No client replies yet. Once replies come in, they will appear here automatically.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
