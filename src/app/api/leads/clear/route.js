import clientPromise from '@/lib/mongodb';
import { NextResponse } from 'next/server';

// DELETE: Deletes all old/test leads from 'meta_leads' collection
export async function DELETE() {
  try {
    const client = await clientPromise;
    const db = client.db('stonenox_leads_db');
    const leadsCollection = db.collection('meta_leads');

    // Purana saara test data saaf kar do
    const result = await leadsCollection.deleteMany({});

    return NextResponse.json({
      success: true,
      message: "Purana saara test data successfully delete ho gaya hai! Ab naya data fresh aayega.",
      deletedCount: result.deletedCount
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}