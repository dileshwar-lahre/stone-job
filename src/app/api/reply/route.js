import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import nodemailer from 'nodemailer';
import { getDB } from '@/lib/mailerHelper';

export async function POST(req) {
  const db = await getDB();
  const { lead_id, message } = await req.json();
  if (!lead_id || !message) {
    return NextResponse.json({ error: 'Missing lead_id or message' }, { status: 400 });
  }

  const lead = await db.collection('lead').findOne({ _id: new ObjectId(lead_id) });
  if (!lead) {
    return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
  }

  // Use the exact same mailbox that originally contacted this lead
  const box =
    (await db.collection('mailboxes').findOne({ email: lead.sent_by })) ||
    (await db.collection('mailboxes').findOne());

  if (!box) {
    return NextResponse.json({ error: 'No sender mailbox configured' }, { status: 400 });
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.hostinger.com',
    port: 465,
    secure: true,
    auth: { user: box.email, pass: box.password }
  });

  await transporter.sendMail({
    from: `"${box.sender_name}" <${box.email}>`,
    to: lead.gmail,
    subject: `Re: ${lead.business_name || 'Your Website Preview'}`,
    text: message
  });

  return NextResponse.json({ ok: true });
}
