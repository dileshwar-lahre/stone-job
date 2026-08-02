import clientPromise from '@/lib/mongodb';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // 🎯 Promise resolve ho kar actual MongoClient object aayega
    const client = await clientPromise;
    const db = client.db('stonenox_leads_db');
    
    // Test Ping to Mongo Atlas
    await db.command({ ping: 1 });

    return NextResponse.json({ 
      success: true, 
      message: "🚀 BINGO! MongoDB Atlas Successfully Connected to Next.js!" 
    });
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
}