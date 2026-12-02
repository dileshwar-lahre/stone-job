import { NextResponse } from 'next/server';
import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import { getDB } from '@/lib/mailerHelper';

let offset = 0;

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get('key') !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = await getDB();
  const boxes = await db.collection('mailboxes').find().sort({ _id: 1 }).toArray();
  if (!boxes.length) return NextResponse.json({ ok: true, msg: 'No mailboxes found' });

  // Scan 3 mailboxes per cron hit so Vercel never times out
  const batch = [];
  for (let i = 0; i < Math.min(3, boxes.length); i++) {
    batch.push(boxes[(offset + i) % boxes.length]);
  }
  offset = (offset + 3) % boxes.length;

  for (const box of batch) {
    const client = new ImapFlow({
      host: '://hostinger.com',
      port: 993,
      secure: true,
      auth: { user: box.email, pass: box.password },
      logger: false
    });

    try {
      await client.connect();
      const lock = await client.getMailboxLock('INBOX');
      try {
        for await (const msg of client.fetch({ seen: false }, { source: true })) {
          const parsed = await simpleParser(msg.source);
          const from = (parsed.from?.value?.[0]?.address || '').toLowerCase();
          const subj = (parsed.subject || '').toLowerCase();
          const text = parsed.text || '';

          if (from.includes('mailer-daemon') || subj.includes('undelivered') || subj.includes('failure')) {
            await db.collection('mailboxes').updateOne({ _id: box._id }, { $inc: { bounces: 1 } });
            const emails = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
            await db.collection('lead').updateMany(
              { gmail: { $in: emails.map((e) => e.toLowerCase()) } },
              { $set: { status: 'bounced', updatedAt: new Date() } }
            );
          } else if (subj.includes('abuse') || subj.includes('spam')) {
            await db.collection('mailboxes').updateOne(
              { _id: box._id },
              { $inc: { reports: 1 }, $set: { status: 'paused' } }
            );
          } else {
            const nowIST = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
            await db.collection('lead').updateOne(
              { gmail: from },
              { $set: { status: 'replied', reply_text: text.slice(0, 1500), replied_at: nowIST, updatedAt: new Date() } }
            );
          }
        }
      } finally {
        lock.release();
      }
      await client.logout();
    } catch (e) {}
  }

  return NextResponse.json({ ok: true, scanned: batch.map((b) => b.email) });
}
