import mongoose from 'mongoose'

const customerSchema = new mongoose.Schema({
    storeId: {
        type: mongoose.Types.ObjectId,
        ref: 'store',
        required: true,
        index: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        default: ''
    },
    address: {
        type: String,
        default: ''
    },
    totalOrders: {
        type: Number,
        default: 0
    },
    totalSpent: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
})

customerSchema.index({ storeId: 1, email: 1 }, { unique: true })

let Dataset = mongoose.models.customer || mongoose.model('customer', customerSchema)
export default Dataset
