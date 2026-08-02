import clientPromise from '@/lib/mongodb';
import { NextResponse } from 'next/server';

// 1. GET: Dedicated Meta Data Fetching (/api/meta)
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('stonenox_leads_db');
    const metaCollection = db.collection('meta_leads');
    
    const metaData = await metaCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ 
      success: true, 
      source: "META_ADS",
      count: metaData.length, 
      data: metaData 
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 2. POST: Direct Insert to 'meta_leads' Collection
export async function POST(req) {
  try {
    const client = await clientPromise;
    const db = client.db('stonenox_leads_db');
    const metaCollection = db.collection('meta_leads');
    const body = await req.json();

    if (!body.phone) {
      return NextResponse.json({ success: false, message: "Phone number required hai!" }, { status: 400 });
    }

    // Unique index check for phone numbers in Meta Collection
    await metaCollection.createIndex({ phone: 1 }, { unique: true });

    const result = await metaCollection.updateOne(
      { phone: body.phone },
      { 
        $set: {
          businessName: body.businessName || "Meta Advertiser",
          phone: body.phone,
          category: body.category || "General",
          city: body.city || "Bilaspur",
          state: body.state || "Chhattisgarh",
          source: "META_ADS_LIBRARY",
          createdAt: body.createdAt || new Date().toISOString()
        } 
      },
      { upsert: true }
    );

    return NextResponse.json({ success: true, message: "Saved to meta_leads", result });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}