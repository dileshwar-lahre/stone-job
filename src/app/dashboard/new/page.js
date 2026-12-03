import React from 'react';
import dbConnect from '@/lib/mongodb';
import GmailLead from '@/models/gmail';
import Navbar from '@/app/components/Navbar';

export const revalidate = 0;

export default async function NewLeadsPage() {
    await dbConnect();
    
    // Fetch newly added leads that have not been emailed yet
    const newLeads = await GmailLead.find({ status: 'new' }).sort({ createdAt: -1 }).limit(100).lean();

    return (
        <div className="min-h-screen bg-gray-900 text-white pb-10">
            <Navbar />
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-blue-400">📥 New Scraped Leads (/dashboard/new)</h1>
                        <p className="text-gray-400 text-sm mt-1">Pending outreach queue (showing latest 100 leads)</p>
                    </div>
                    <span className="bg-gray-800 border border-gray-700 px-4 py-2 rounded-lg text-sm text-gray-300">
                        Total New: {newLeads.length}
                    </span>
                </div>

                <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-700 text-gray-300 uppercase text-xs tracking-wider">
                                <th className="p-4">Business Name</th>
                                <th className="p-4">Email</th>
                                <th className="p-4">Phone</th>
                                <th className="p-4">City / Country</th>
                                <th className="p-4">Website Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {newLeads.length > 0 ? (
                                newLeads.map((lead) => (
                                    <tr key={lead._id.toString()} className="hover:bg-gray-750 transition text-sm">
                                        <td className="p-4 font-semibold text-white">{lead.businessName}</td>
                                        <td className="p-4 text-blue-400">{lead.email}</td>
                                        <td className="p-4 text-gray-300">{lead.phone}</td>
                                        <td className="p-4 text-gray-300">{lead.city}, {lead.country}</td>
                                        <td className="p-4">
                                            <span className="bg-red-900/50 text-red-300 border border-red-700 px-2.5 py-1 rounded text-xs">
                                                {lead.websiteStatus}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-400">
                                        No un-contacted leads available. Run the scraper script to load fresh batch!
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
