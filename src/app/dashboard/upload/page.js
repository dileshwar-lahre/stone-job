'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function UploadAndSetupPage() {
  const [jsonText, setJsonText] = useState('');
  const [cfg, setCfg] = useState(null);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/dashboard').then((r) => r.json()).then((d) => setCfg(d.cfg));
  }, []);

  // 1. Upload Daily JSON Data in 500-item chunks (calls /api/lead)
  const uploadJSON = async () => {
    if (!jsonText.trim()) return;
    setLoading(true);
    setMsg('');
    try {
      const parsed = JSON.parse(jsonText);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      let totalInserted = 0;
      let totalSkipped = 0;

      for (let i = 0; i < arr.length; i += 500) {
        const chunk = arr.slice(i, i + 500);
        const res = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: chunk })
        });
        const d = await res.json();
        totalInserted += d.inserted || 0;
        totalSkipped += d.skippedDuplicates || 0;
      }

      setMsg(`Done! ${totalInserted} new leads added to database. (${totalSkipped} duplicate/invalid skipped)`);
      setJsonText('');
    } catch (e) {
      setMsg('Error: Invalid JSON format! Check brackets [ ] and commas.');
    } finally {
      setLoading(false);
    }
  };

  // 2. Sync all 15 Mailboxes from .env (MAIL_1_USER .. MAIL_15_USER)
  const syncEnvMailboxes = async () => {
    setLoading(true);
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync_env_mailboxes' })
    });
    const d = await res.json();
    setMsg(`Synced ${d.synced || 0} sender mailboxes from .env successfully!`);
    setLoading(false);
  };

  // 3. Save Schedule & All 10 Rotating Templates
  const saveAllSettings = async () => {
    setLoading(true);
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_settings', ...cfg })
    });
    setMsg('Schedule & all 10 templates saved!');
    setLoading(false);
  };

  const updateTpl = (idx, field, val) => {
    const copy = [...cfg.templates];
    copy[idx] = { ...copy[idx], [field]: val };
    setCfg({ ...cfg, templates: copy });
  };

  if (!cfg) {
    return <div className="min-h-[60vh] flex items-center justify-center text-slate-300">Loading Settings...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6 text-slate-100">
      {/* Sub-Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        <Link href="/dashboard" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Overview
        </Link>
        <Link href="/dashboard/upload" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold">
          Upload JSON & 10 Templates
        </Link>
        <Link href="/dashboard/sent" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Sent Mails
        </Link>
        <Link href="/dashboard/replies" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Replies
        </Link>
        <Link href="/dashboard/bounces" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium">
          Bounces & Health
        </Link>
      </div>

      {msg && (
        <div className="p-4 bg-emerald-900/50 border border-emerald-500 rounded-xl text-emerald-200 text-sm font-medium">
          {msg}
        </div>
      )}

      {/* Section 1: Daily JSON Upload */}
      <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-3">
        <h2 className="font-bold text-lg text-emerald-400">1. Paste Daily JSON Leads Data (200–400 Leads)</h2>
        <p className="text-xs text-slate-400">
          Duplicate Gmails already in database will automatically be blocked. Keys supported:{' '}
          <code>business_name, gmail, phone, category, region, country, facebook_url</code>
        </p>
        <textarea
          rows={6}
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          placeholder='[{"business_name":"Daniel Valdez","gmail":"valdezd357@gmail.com","phone":"832-858-0175","category":"Roofing & Exterior","region":"Texas","country":"US","facebook_url":"https://facebook.com..."}]'
          className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs font-mono text-slate-200"
        />
        <button
          disabled={loading}
          onClick={uploadJSON}
          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-bold text-sm disabled:opacity-50"
        >
          {loading ? 'Processing...' : 'Save JSON to Database'}
        </button>
      </div>

      {/* Section 2: One-Click Sync 15 Mailboxes from .env */}
      <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="font-bold text-lg text-blue-400">2. Sync 15 Sender Mailboxes from .env</h2>
          <p className="text-xs text-slate-400">
            Loads <code>MAIL_1_USER</code> through <code>MAIL_15_USER</code> directly into MongoDB without resetting existing stats.
          </p>
        </div>
        <button
          disabled={loading}
          onClick={syncEnvMailboxes}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-lg font-bold text-sm disabled:opacity-50"
        >
          Sync 15 Mailboxes Now
        </button>
      </div>

      {/* Section 3: Time Window & 10 Rotating Templates */}
      <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-4">
        <h2 className="font-bold text-lg text-amber-400">3. Active Timing & 10 Rotating Email Templates</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <label className="text-slate-400">Start Time (IST)</label>
            <input
              type="time"
              value={cfg.start_time}
              onChange={(e) => setCfg({ ...cfg, start_time: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded p-2.5 mt-1"
            />
          </div>
          <div>
            <label className="text-slate-400">End Time (IST)</label>
            <input
              type="time"
              value={cfg.end_time}
              onChange={(e) => setCfg({ ...cfg, end_time: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded p-2.5 mt-1"
            />
          </div>
          <div>
            <label className="text-slate-400">Daily Limit Per Mailbox</label>
            <input
              type="number"
              value={cfg.daily_limit_per_box}
              onChange={(e) => setCfg({ ...cfg, daily_limit_per_box: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded p-2.5 mt-1"
            />
          </div>
        </div>

        <div className="space-y-4 pt-3">
          {cfg.templates.map((t, i) => (
            <div key={i} className="p-4 bg-slate-950 rounded-lg border border-slate-800 space-y-2">
              <p className="text-xs font-bold text-emerald-400">
                Template #{i + 1} — Variables: <code>{'{{business_name}} {{category}} {{region}} {{sender_name}}'}</code>
              </p>
              <input
                type="text"
                value={t.subject}
                onChange={(e) => updateTpl(i, 'subject', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm"
              />
              <textarea
                rows={4}
                value={t.body}
                onChange={(e) => updateTpl(i, 'body', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm"
              />
            </div>
          ))}
        </div>

        <button
          disabled={loading}
          onClick={saveAllSettings}
          className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 rounded-lg font-bold text-sm"
        >
          Save Timing & All 10 Templates
        </button>
      </div>
    </div>
  );
}
