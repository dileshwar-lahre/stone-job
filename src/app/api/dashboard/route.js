import { NextResponse } from 'next/server';
import { getDB, getOrCreateSettings } from '@/lib/mailerHelper';

export async function GET() {
  const db = await getDB();

  // Reset daily counters at midnight IST
  const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  await db.collection('mailboxes').updateMany(
    { last_reset: { $ne: todayIST } },
    { $set: { sent_today: 0, last_reset: todayIST } }
  );

  const cfg = await getOrCreateSettings(db);
  const mailboxes = await db.collection('mailboxes').find().sort({ _id: 1 }).toArray();

  const [total, pending, sent, bounced, replied] = await Promise.all([
    db.collection('lead').countDocuments(),
    db.collection('lead').countDocuments({ status: 'pending' }),
    db.collection('lead').countDocuments({ status: 'sent' }),
    db.collection('lead').countDocuments({ status: 'bounced' }),
    db.collection('lead').countDocuments({ status: 'replied' })
  ]);

  const sentToday = mailboxes.reduce((sum, m) => sum + (m.sent_today || 0), 0);

  return NextResponse.json({
    cfg,
    mailboxes,
    stats: { total, pending, sent, bounced, replied, sentToday }
  });
}
