import mongoose from 'mongoose';

const GmailLeadSchema = new mongoose.Schema({
    // Strictly Required Email Field
    email: { 
        type: String, 
        required: [true, 'Email is strictly required'], 
        unique: true, 
        lowercase: true, 
        trim: true 
    },
    // Optional fields with fallback defaults to prevent scraper crashes
    businessName: { 
        type: String, 
        default: 'Local Business' 
    },
    phone: { 
        type: String, 
        default: 'Not Available' 
    },
    city: { 
        type: String, 
        default: 'International' 
    },
    country: { 
        type: String, 
        default: 'US/UK' 
    },
    websiteStatus: { 
        type: String, 
        default: 'No Website' 
    },
    status: { 
        type: String, 
        enum: ['new', 'sent', 'replied', 'closed', 'bounced'], 
        default: 'new' 
    },
    lastContactedDate: { 
        type: Date, 
        default: null 
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
});

export default mongoose.models.GmailLead || mongoose.model('GmailLead', GmailLeadSchema);