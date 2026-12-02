import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDB, getOrCreateSettings } from '@/lib/mailerHelper';

export async function POST(req) {
  const db = await getDB();
  const body = await req.json();
  await getOrCreateSettings(db);

  // 1. Start / Pause Campaign
  if (body.action === 'toggle_campaign') {
    const cfg = await db.collection('settings').findOne({ _id: 'main' });
    await db.collection('settings').updateOne(
      { _id: 'main' },
      { $set: { is_running: !cfg.is_running } }
    );
    return NextResponse.json({ ok: true });
  }

  // 2. Save Active Hours (Default 17:00 to 23:00 IST, editable anytime), Daily Limit & 10 Templates
  if (body.action === 'save_settings') {
    await db.collection('settings').updateOne(
      { _id: 'main' },
      {
        $set: {
          start_time: body.start_time || '17:00',
          end_time: body.end_time || '23:00',
          daily_limit_per_box: Number(body.daily_limit_per_box) || 14,
          templates: body.templates
        }
      }
    );
    return NextResponse.json({ ok: true });
  }

  // 3. One-Click Load 15 Mailboxes from .env (MAIL_1_USER .. MAIL_15_USER)
  if (body.action === 'sync_env_mailboxes') {
    let synced = 0;
    for (let i = 1; i <= 15; i++) {
      const email = process.env[`MAIL_${i}_USER`];
      const password = process.env[`MAIL_${i}_PASS`];
      if (email && password) {
        await db.collection('mailboxes').updateOne(
          { email: email.trim().toLowerCase() },
          {
            $set: { password: password.trim(), sender_name: 'Dileshwar', status: 'active' },
            $setOnInsert: { sent_today: 0, total_sent: 0, bounces: 0, reports: 0, last_reset: '' }
          },
          { upsert: true }
        );
        synced++;
      }
    }
    return NextResponse.json({ ok: true, synced });
  }

  // 4. Pause / Resume any single sender mailbox
  if (body.action === 'toggle_mailbox') {
    const box = await db.collection('mailboxes').findOne({ _id: new ObjectId(body.id) });
    if (box) {
      await db.collection('mailboxes').updateOne(
        { _id: box._id },
        { $set: { status: box.status === 'active' ? 'paused' : 'active' } }
      );
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
