import clientPromise from '@/lib/mongodb';
import { NextResponse } from 'next/server';

// 1. GET: Fetch Leads Filtered by Status
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status') || 'New';

    const client = await clientPromise;
    const db = client.db('stonenox_leads_db');
    const leadsCollection = db.collection('meta_leads');

    let query = {};

    if (statusFilter === 'New') {
      query = { 
        $or: [
          { status: 'New' }, 
          { status: { $exists: false } }, 
          { status: null }
        ] 
      };
    } else if (statusFilter === 'ALL') {
      query = {};
    } else {
      query = { status: statusFilter };
    }

    const leads = await leadsCollection
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ 
      success: true, 
      count: leads.length, 
      data: leads 
    });
  } catch (error) {
    console.error("GET Leads Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 2. POST: Save Scraper Leads with Strict Unique 10-Digit Mobile Check
export async function POST(req) {
  try {
    const body = await req.json();

    if (!body.phone) {
      return NextResponse.json({ success: false, message: "Phone number required hai!" }, { status: 400 });
    }

    // Clean Phone: Extract last 10 digits
    const cleanPhone = String(body.phone).replace(/\D/g, '').slice(-10);

    if (cleanPhone.length !== 10) {
      return NextResponse.json({ success: false, message: "Invalid 10-digit phone number!" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db('stonenox_leads_db');
    const leadsCollection = db.collection('meta_leads');

    // Check if phone already exists before inserting
    const existingLead = await leadsCollection.findOne({ phone: cleanPhone });
    if (existingLead) {
      return NextResponse.json({ 
        success: true, 
        message: "Duplicate lead skipped. Already exists in DB.", 
        skipped: true 
      }, { status: 200 });
    }

    const newLead = {
      businessName: body.businessName || "Verified Business",
      ownerName: body.ownerName || "",
      companyName: body.companyName || "",
      phone: cleanPhone,
      category: body.category || "General",
      city: body.city || "Bilaspur",
      state: body.state || "Chhattisgarh",
      country: body.country || "India",
      source: body.source || "BNI",
      status: "New",
      notes: "",
      callbackTime: "",
      createdAt: body.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const result = await leadsCollection.insertOne(newLead);

    return NextResponse.json({ 
      success: true, 
      message: "Unique lead saved to MongoDB successfully!", 
      result 
    }, { status: 201 });

  } catch (error) {
    console.error("POST Leads Error:", error);
    // Duplicate key catch safety
    if (error.code === 11000) {
      return NextResponse.json({ success: true, message: "Duplicate number skipped.", skipped: true }, { status: 200 });
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}