import React from 'react';
import dbConnect from '@/lib/mongodb';
import GmailLead from '@/models/gmail';
import Navbar from '@/app/components/Navbar';
import { FaWhatsapp } from 'react-icons/fa';

export const revalidate = 0;

export default async function ActiveLeadsPage() {
    await dbConnect();

    // Fetch leads that have replied or closed
    const activeLeads = await GmailLead.find({ status: { $in: ['replied', 'closed'] } }).sort({ updatedAt: -1 }).lean();

    return (
        <div className="min-h-screen bg-gray-900 text-white pb-10">
            <Navbar />
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-green-400">🔥 Active Replies & Deals (/dashboard/leads)</h1>
                        <p className="text-gray-400 text-sm mt-1">High-intent international prospects ready to convert ($500+)</p>
                    </div>
                    <span className="bg-gray-800 border border-gray-700 px-4 py-2 rounded-lg text-sm text-gray-300">
                        Total Active: {activeLeads.length}
                    </span>
                </div>

                <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-700 text-gray-300 uppercase text-xs tracking-wider">
                                <th className="p-4">Business Name</th>
                                <th className="p-4">City / Country</th>
                                <th className="p-4">Email Address</th>
                                <th className="p-4">Phone Number</th>
                                <th className="p-4">Direct Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {activeLeads.length > 0 ? (
                                activeLeads.map((lead) => (
                                    <tr key={lead._id.toString()} className="hover:bg-gray-750 transition text-sm">
                                        <td className="p-4 font-semibold text-white">{lead.businessName}</td>
                                        <td className="p-4 text-gray-300">{lead.city}, {lead.country}</td>
                                        <td className="p-4 text-blue-400">{lead.email}</td>
                                        <td className="p-4 text-gray-300">{lead.phone}</td>
                                        <td className="p-4">
                                            {lead.phone && lead.phone !== 'Not Available' ? (
                                                <a 
                                                    href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=Hello%2C%20I%20saw%20your%20business%20profile%20for%20${encodeURIComponent(lead.businessName)}%20and%20wanted%20to%20discuss%20your%20website.`} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="bg-green-600 hover:bg-green-500 text-white px-3.5 py-2 rounded-lg inline-flex items-center gap-2 text-xs font-semibold transition shadow-md"
                                                >
                                                    <FaWhatsapp className="text-base" /> Chat on WhatsApp
                                                </a>
                                            ) : (
                                                <span className="text-gray-500 text-xs italic">Email Reply Only</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-400">
                                        No active replies registered yet. Engine is running outreach in background! 🚀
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
