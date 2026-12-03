import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import dns from 'dns';
import { promisify } from 'util';
import { getDB, getOrCreateSettings } from '@/lib/mailerHelper';

const resolveMx = promisify(dns.resolveMx);

const DISPOSABLE_DOMAINS = [
  'tempmail.com', '10minutemail.com', 'mailinator.com',
  'guerrillamail.com', 'trashmail.com', 'fakeinbox.com', 'test.com', 'example.com'
];

async function isEmailSafeToSend(email) {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return false;

  const domain = email.split('@')[1].toLowerCase();
  if (DISPOSABLE_DOMAINS.includes(domain)) return false;

  try {
    const mx = await resolveMx(domain);
    return Array.isArray(mx) && mx.length > 0;
  } catch {
    return false;
  }
}

function isWithinISTWindow(startStr, endStr) {
  const ist = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const cur = ist.getHours() * 60 + ist.getMinutes();
  const [sh, sm] = startStr.split(':').map(Number);
  const [eh, em] = endStr.split(':').map(Number);
  const s = sh * 60 + sm, e = eh * 60 + em;
  return s <= e ? (cur >= s && cur <= e) : (cur >= s || cur <= e);
}

function renderText(tpl, lead, senderName) {
  const out = tpl
    .replace(/\{\{business_name\}\}/gi, lead.business_name?.trim() || 'your business')
    .replace(/\{\{category\}\}/gi, lead.category?.trim() || 'local service')
    .replace(/\{\{region\}\}/gi, lead.region?.trim() || 'your area')
    .replace(/\{\{sender_name\}\}/gi, senderName || 'Dileshwar');

  return out.replace(/\{([^{}]+)\}/g, (_, choices) => {
    const arr = choices.split('|');
    return arr[Math.floor(Math.random() * arr.length)];
  });
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get('key') !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = await getDB();

  // 1. Daily Reset at Midnight IST
  const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  await db.collection('mailboxes').updateMany(
    { last_reset: { $ne: todayIST } },
    { $set: { sent_today: 0, last_reset: todayIST } }
  );

  // 2. Auto-Pause any mailbox with >= 3% bounce (after 20 sends) or spam report
  const activeBoxes = await db.collection('mailboxes').find({ status: 'active' }).toArray();
  for (const b of activeBoxes) {
    const rate = b.total_sent >= 20 ? (b.bounces / b.total_sent) * 100 : 0;
    if (rate >= 3.0 || (b.reports || 0) > 0) {
      await db.collection('mailboxes').updateOne({ _id: b._id }, { $set: { status: 'paused' } });
    }
  }

  const cfg = await getOrCreateSettings(db);
  if (!cfg.is_running) return NextResponse.json({ status: 'Campaign is paused' });
  if (!isWithinISTWindow(cfg.start_time, cfg.end_time)) {
    return NextResponse.json({ status: `Resting outside ${cfg.start_time}-${cfg.end_time} IST` });
  }

  // 3. Fair Rotation: Pick active mailbox with lowest sent_today (< daily_limit_per_box)
  const box = await db.collection('mailboxes').findOne(
    { status: 'active', sent_today: { $lt: cfg.daily_limit_per_box } },
    { sort: { sent_today: 1, _id: 1 } }
  );
  if (!box) return NextResponse.json({ status: 'All 15 mailboxes reached daily limit' });

  // 4. Pick oldest pending lead from 'lead' collection
  const lead = await db.collection('lead').findOne({ status: 'pending' }, { sort: { _id: 1 } });
  if (!lead) return NextResponse.json({ status: 'No pending leads left' });

  // 5. Zero-Bounce Guard Check before sending
  const safe = await isEmailSafeToSend(lead.gmail);
  if (!safe) {
    await db.collection('lead').updateOne(
      { _id: lead._id },
      { $set: { status: 'bounced', sent_by: 'blocked_by_mx_guard', updatedAt: new Date() } }
    );
    return NextResponse.json({ ok: false, blocked_invalid_email: lead.gmail });
  }

  // 6. Random Human Jitter (2–6 seconds)
  await new Promise((r) => setTimeout(r, (Math.floor(Math.random() * 5) + 2) * 1000));

  const templates = cfg.templates || [];
  const tplIdx = cfg.template_index % templates.length;
  const chosenTpl = templates[tplIdx];

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.hostinger.com',
      port: 465,
      secure: true,
      auth: { user: box.email, pass: box.password }
    });

    await transporter.sendMail({
      from: `"${box.sender_name}" <${box.email}>`,
      to: lead.gmail,
      subject: renderText(chosenTpl.subject, lead, box.sender_name),
      text: renderText(chosenTpl.body, lead, box.sender_name)
    });

    const nowIST = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    await db.collection('lead').updateOne(
      { _id: lead._id },
      { $set: { status: 'sent', sent_by: box.email, template_used: tplIdx + 1, sent_at: nowIST, updatedAt: new Date() } }
    );
    await db.collection('mailboxes').updateOne({ _id: box._id }, { $inc: { sent_today: 1, total_sent: 1 } });
    await db.collection('settings').updateOne({ _id: 'main' }, { $inc: { template_index: 1 } });

    return NextResponse.json({ ok: true, sent_to: lead.gmail, via: box.email, template: tplIdx + 1 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
