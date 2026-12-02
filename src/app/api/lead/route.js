import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDB } from '@/lib/mailerHelper';

export async function GET(req) {
  const db = await getDB();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || 'sent';
  const leads = await db.collection('lead').find({ status }).sort({ updatedAt: -1 }).limit(1000).toArray();
  return NextResponse.json({ leads });
}

export async function POST(req) {
  const db = await getDB();
  const { items } = await req.json();
  if (!Array.isArray(items)) {
    return NextResponse.json({ error: 'Invalid JSON array' }, { status: 400 });
  }

  // 1. Deduplicate within the uploaded JSON batch itself
  const uniqueMap = new Map();
  for (const raw of items) {
    const gmail = (raw.gmail || raw.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gmail)) continue;
    if (!uniqueMap.has(gmail)) {
      uniqueMap.set(gmail, {
        business_name: raw.business_name || '',
        gmail,
        phone: raw.phone || '',
        category: raw.category || '',
        region: raw.region || '',
        country: raw.country || '',
        facebook_url: raw.facebook_url || '',
        status: 'pending',
        sent_by: '',
        template_used: 0,
        sent_at: '',
        reply_text: '',
        replied_at: '',
        updatedAt: new Date()
      });
    }
  }

  const candidateEmails = Array.from(uniqueMap.keys());
  if (!candidateEmails.length) {
    return NextResponse.json({ ok: true, inserted: 0, skippedDuplicates: 0 });
  }

  // 2. Skip any Gmail that already exists in MongoDB 'lead' collection
  const existingDocs = await db
    .collection('lead')
    .find({ gmail: { $in: candidateEmails } }, { projection: { gmail: 1 } })
    .toArray();

  const existingSet = new Set(existingDocs.map((d) => d.gmail));

  const freshDocs = [];
  for (const [gmail, doc] of uniqueMap.entries()) {
    if (!existingSet.has(gmail)) {
      freshDocs.push(doc);
    }
  }

  let inserted = 0;
  if (freshDocs.length) {
    const res = await db.collection('lead').insertMany(freshDocs, { ordered: false });
    inserted = res.insertedCount || 0;
  }

  const skippedDuplicates = items.length - inserted;

  return NextResponse.json({
    ok: true,
    inserted,
    skippedDuplicates
  });
}

export async function DELETE(req) {
  const db = await getDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (id) {
    await db.collection('lead').deleteOne({ _id: new ObjectId(id) });
  }
  return NextResponse.json({ ok: true });
}
