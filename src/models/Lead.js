import mongoose from 'mongoose';

const LeadSchema = new mongoose.Schema(
  {
    businessName: { type: String, required: true, trim: true },
    ownerName: { type: String, default: '', trim: true },
    companyName: { type: String, default: '', trim: true },
    phone: { type: String, required: true, unique: true, index: true, trim: true },
    category: { type: String, default: 'General', index: true, trim: true },
    city: { type: String, default: 'Bilaspur', index: true, trim: true },
    state: { type: String, default: 'Chhattisgarh', trim: true },
    country: { type: String, default: 'India', trim: true },
    source: { type: String, default: 'BNI', index: true },
    
    // Status Flow: 'New' | 'Interested' | 'Pending' | 'Dropped' | 'Closed'
    status: { type: String, default: 'New', index: true },
    responseType: { type: String, default: null }, // Interested, Call Back, Not Interested
    notes: { type: String, default: '' }, // "Kya baat hui" conversation brief
    callbackTime: { type: String, default: '' }, // e.g. "2026-08-07 14:30"
    
    lastCalledAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export default mongoose.models.Lead || mongoose.model('Lead', LeadSchema);