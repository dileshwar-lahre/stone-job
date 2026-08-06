import clientPromise from '@/lib/mongodb';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const client = await clientPromise;
    const db = client.db('stonenox_leads_db');
    const leadsCollection = db.collection('meta_leads');
    const body = await req.json();

    if (!body.phone) {
      return NextResponse.json({ success: false, message: "Phone number required hai!" }, { status: 400 });
    }

    const cleanPhone = String(body.phone).replace(/\D/g, '').slice(-10);

    // Determine Final Status Based on Response
    let finalStatus = body.status || "Contacted";
    if (body.responseType === "Interested" || body.status === "Interested") {
      finalStatus = "Interested";
    } else if (body.responseType === "Not Interested" || body.status === "Dropped") {
      finalStatus = "Dropped";
    } else if (body.responseType === "Call Back" || body.status === "Pending") {
      finalStatus = "Pending";
    }

    const updateFields = {
      status: finalStatus,
      responseType: body.responseType || finalStatus,
      notes: body.notes || "",
      callbackTime: body.callbackTime || "",
      lastCalledAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const result = await leadsCollection.updateOne(
      { phone: cleanPhone },
      { $set: updateFields }
    );

    return NextResponse.json({ 
      success: true, 
      message: "Lead call response & status updated in MongoDB!", 
      result 
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}