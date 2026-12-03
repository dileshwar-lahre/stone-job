import React from 'react';
import dbConnect from '@/lib/mongodb';
import GmailLead from '@/models/gmail';
import Navbar from '@/app/components/Navbar';
import { FaPaperPlane, FaInbox, FaUsers, FaExclamationTriangle } from 'react-icons/fa';

export const revalidate = 0;

export default async function AnalyticsDashboard() {
    await dbConnect();

    // Counts fetch karna Database se
    const totalNew = await GmailLead.countDocuments({ status: 'new' });
    const totalSent = await GmailLead.countDocuments({ status: 'sent' });
    const totalReplied = await GmailLead.countDocuments({ status: { $in: ['replied', 'closed'] } });
    const totalBounced = await GmailLead.countDocuments({ status: 'bounced' });
    const totalLeads = await GmailLead.countDocuments({});

    return (
        <div className="min-h-screen bg-gray-900 text-white pb-10">
            <Navbar />
            <div className="max-w-7xl mx-auto px-6">
                <h1 className="text-3xl font-bold mb-6 text-green-400">📊 System Analytics & Metrics</h1>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm font-medium">New Leads (Uncontacted)</p>
                                <h3 className="text-3xl font-bold mt-2 text-blue-400">{totalNew}</h3>
                            </div>
                            <FaUsers className="text-4xl text-blue-500 opacity-80" />
                        </div>
                    </div>

                    <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm font-medium">Emails Sent</p>
                                <h3 className="text-3xl font-bold mt-2 text-yellow-400">{totalSent}</h3>
                            </div>
                            <FaPaperPlane className="text-4xl text-yellow-500 opacity-80" />
                        </div>
                    </div>

                    <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm font-medium">Replies & Deals</p>
                                <h3 className="text-3xl font-bold mt-2 text-green-400">{totalReplied}</h3>
                            </div>
                            <FaInbox className="text-4xl text-green-500 opacity-80" />
                        </div>
                    </div>

                    <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm font-medium">Filtered / Bounced</p>
                                <h3 className="text-3xl font-bold mt-2 text-red-400">{totalBounced}</h3>
                            </div>
                            <FaExclamationTriangle className="text-4xl text-red-500 opacity-80" />
                        </div>
                    </div>
                </div>

                {/* System Info Box */}
                <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl">
                    <h2 className="text-xl font-semibold mb-2 text-gray-200">Active Engine Configuration</h2>
                    <p className="text-gray-400 text-sm mb-4">
                        Outreach engine is linked to 10 rotation accounts (<code className="text-green-400">stonenox111@gmail.com</code> to <code className="text-green-400">stonenox120@gmail.com</code>).
                        Round-Robin rotation and 4-minute delay guard are operational.
                    </p>
                    <div className="flex gap-4">
                        <a href="/dashboard/new" className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-medium transition">
                            View Scraped Leads ({totalNew})
                        </a>
                        <a href="/dashboard/leads" className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded-lg text-sm font-medium transition">
                            Open Active Replies Dashboard ({totalReplied})
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
