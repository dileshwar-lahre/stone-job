import clientPromise from '@/lib/mongodb';
import { NextResponse } from 'next/server';

// 1. GET: Dedicated Meta Data Fetching by Status Filter
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status') || 'New'; // Default Home Page = 'New'

    const client = await clientPromise;
    const db = client.db('stonenox_leads_db');
    const metaCollection = db.collection('meta_leads');

    let query = {};
    if (statusFilter === 'New') {
      // Home Page Query: Only uncalled/fresh leads
      query = { 
        $or: [
          { status: 'New' }, 
          { status: { $exists: false } }, 
          { status: null }
        ] 
      };
    } else {
      // Specific Pages Query: Interested / Pending / Dropped / Closed
      query = { status: statusFilter };
    }

    const metaData = await metaCollection
      .find(query)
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

// 2. POST: Insert or Update Lead Status & Conversation Notes ("Kya Baat Hui")
export async function POST(req) {
  try {
    const client = await clientPromise;
    const db = client.db('stonenox_leads_db');
    const metaCollection = db.collection('meta_leads');
    const body = await req.json();

    if (!body.phone) {
      return NextResponse.json({ success: false, message: "Phone number required hai!" }, { status: 400 });
    }

    // Unique index check for phone numbers
    await metaCollection.createIndex({ phone: 1 }, { unique: true });

    // Fields to set in MongoDB
    const updateData = {
      phone: body.phone,
      updatedAt: new Date().toISOString()
    };

    if (body.businessName) updateData.businessName = body.businessName;
    if (body.category) updateData.category = body.category;
    if (body.city) updateData.city = body.city;
    if (body.state) updateData.state = body.state;
    if (body.source) updateData.source = body.source;

    // 🔥 MAIN FIX: Call Response & Lifecycle Fields
    if (body.status) updateData.status = body.status; // New, Interested, Pending, Dropped, Closed
    if (body.responseType) updateData.responseType = body.responseType; // Interested, Call Back, Not Interested
    if (body.notes !== undefined) updateData.notes = body.notes; // "Kya baat hui" brief note
    if (body.callbackTime !== undefined) updateData.callbackTime = body.callbackTime; // Date & Time for Call Back
    if (body.status && body.status !== 'New') updateData.lastCalledAt = new Date().toISOString();

    const result = await metaCollection.updateOne(
      { phone: body.phone },
      { $set: updateData },
      { upsert: true }
    );

    return NextResponse.json({ 
      success: true, 
      message: "Lead response updated in stonenox_leads_db!", 
      result 
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}