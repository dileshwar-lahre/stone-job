import React from 'react';
import dbConnect from '@/lib/mongodb';
import GmailLead from '@/models/gmail';
import Navbar from '@/app/components/Navbar';

export const revalidate = 0;

export default async function SentLeadsPage() {
    await dbConnect();

    // Fetch sent leads with timestamp
    const sentLeads = await GmailLead.find({ status: 'sent' }).sort({ lastContactedDate: -1 }).limit(100).lean();

    return (
        <div className="min-h-screen bg-gray-900 text-white pb-10">
            <Navbar />
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-yellow-400">📤 Sent Outreach Queue (/dashboard/send)</h1>
                        <p className="text-gray-400 text-sm mt-1">Leads that have received email (1-Year cooldown active)</p>
                    </div>
                    <span className="bg-gray-800 border border-gray-700 px-4 py-2 rounded-lg text-sm text-gray-300">
                        Total Sent: {sentLeads.length}
                    </span>
                </div>

                <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-700 text-gray-300 uppercase text-xs tracking-wider">
                                <th className="p-4">Business Name</th>
                                <th className="p-4">Email</th>
                                <th className="p-4">City / Country</th>
                                <th className="p-4">Date Sent</th>
                                <th className="p-4">Cooldown Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {sentLeads.length > 0 ? (
                                sentLeads.map((lead) => (
                                    <tr key={lead._id.toString()} className="hover:bg-gray-750 transition text-sm">
                                        <td className="p-4 font-semibold text-white">{lead.businessName}</td>
                                        <td className="p-4 text-blue-400">{lead.email}</td>
                                        <td className="p-4 text-gray-300">{lead.city}, {lead.country}</td>
                                        <td className="p-4 text-gray-400">
                                            {lead.lastContactedDate ? new Date(lead.lastContactedDate).toLocaleString() : 'N/A'}
                                        </td>
                                        <td className="p-4">
                                            <span className="bg-yellow-900/50 text-yellow-300 border border-yellow-700 px-2.5 py-1 rounded text-xs">
                                                Active 1-Yr Pause
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-400">
                                        No sent history found yet. Mailer script will update this view automatically!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
