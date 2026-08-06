import clientPromise from '@/lib/mongodb';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const todayStr = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD format in local time
    const selectedDateStr = searchParams.get('date') || todayStr;

    const client = await clientPromise;
    const db = client.db('stonenox_leads_db');
    const leadsCollection = db.collection('meta_leads');

    // 1. Fetch All Processed Leads
    const allProcessedLeads = await leadsCollection
      .find({
        status: { $exists: true, $ne: 'New' }
      })
      .sort({ updatedAt: -1 })
      .toArray();

    // 2. Filter Leads for Selected Date strictly
    const dateCalls = allProcessedLeads.filter(lead => {
      const rawDate = lead.lastCalledAt || lead.updatedAt || lead.createdAt || '';
      const leadDate = rawDate.split('T')[0];
      return leadDate === selectedDateStr;
    });

    // Today / Selected Date Metrics
    const todayTotal = dateCalls.length;
    const todayInterested = dateCalls.filter(l => l.status === 'Interested').length;
    const todayPending = dateCalls.filter(l => l.status === 'Pending').length;
    const todayDropped = dateCalls.filter(l => l.status === 'Dropped').length;

    // Overall Lifetime Metrics
    const lifetimeTotal = allProcessedLeads.length;
    const lifetimeInterested = allProcessedLeads.filter(l => l.status === 'Interested').length;
    const lifetimePending = allProcessedLeads.filter(l => l.status === 'Pending').length;
    const lifetimeDropped = allProcessedLeads.filter(l => l.status === 'Dropped').length;

    // 3. Rolling 7-Day Calculation (Local Date Safe)
    const trendMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const fullDate = `${year}-${month}-${day}`;
      
      const displayDate = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      trendMap[fullDate] = { fullDate, displayDate, total: 0, interested: 0, pending: 0, dropped: 0 };
    }

    allProcessedLeads.forEach(lead => {
      const rawDate = lead.lastCalledAt || lead.updatedAt || lead.createdAt || '';
      const leadDate = rawDate.split('T')[0];
      if (trendMap[leadDate]) {
        trendMap[leadDate].total += 1;
        if (lead.status === 'Interested') trendMap[leadDate].interested += 1;
        if (lead.status === 'Pending') trendMap[leadDate].pending += 1;
        if (lead.status === 'Dropped') trendMap[leadDate].dropped += 1;
      }
    });

    const graphData = Object.values(trendMap);

    return NextResponse.json({
      success: true,
      selectedDate: selectedDateStr,
      metrics: {
        total: lifetimeTotal,
        todayTotal,
        interested: lifetimeInterested,
        todayInterested,
        pending: lifetimePending,
        todayPending,
        dropped: lifetimeDropped,
        todayDropped
      },
      graphData,
      callLogs: dateCalls
    });

  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}