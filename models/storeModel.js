import mongoose from 'mongoose'

const storeSchema = new mongoose.Schema({
    ownerId: {
        type: mongoose.Types.ObjectId,
        ref: 'user',
        required: true,
        index: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true
    },
    description: {
        type: String,
        default: ''
    },
    logo: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        default: 'General'
    },
    templateSlug: {
        type: String,
        default: 'minimal-modern'
    },
    branding: {
        primaryColor: { type: String, default: '#4f46e5' },
        secondaryColor: { type: String, default: '#0f172a' },
        bannerImage: { type: String, default: '' },
        heroHeading: { type: String, default: '' },
        heroDescription: { type: String, default: '' },
        footerText: { type: String, default: '' }
    },
    contact: {
        email: { type: String, default: '' },
        phone: { type: String, default: '' },
        address: { type: String, default: '' },
        facebook: { type: String, default: '' },
        instagram: { type: String, default: '' },
        twitter: { type: String, default: '' }
    },
    paymentSettings: {
        codEnabled: { type: Boolean, default: true },
        easypaisaEnabled: { type: Boolean, default: false },
        easypaisaAccountName: { type: String, default: '' },
        easypaisaAccountNumber: { type: String, default: '' },
        easypaisaInstructions: {
            type: String,
            default: 'Send the total amount to our Easypaisa account and enter your Transaction ID (TID) below.'
        }
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    }
}, {
    timestamps: true
})

let Dataset = mongoose.models.store || mongoose.model('store', storeSchema)
export default Dataset
