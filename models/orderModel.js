import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
    storeId: {
        type: mongoose.Types.ObjectId,
        ref: 'store',
        index: true
    },
    customerId: {
        type: mongoose.Types.ObjectId,
        ref: 'customer'
    },
    user: {
        type: mongoose.Types.ObjectId,
        ref: 'user'
    },
    customerName: String,
    customerEmail: String,
    address: String,
    mobile: String,
    cart: Array,
    total: Number,
    paymentId: String,
    transactionRef: String,
    method: String,
    paymentMethod: {
        type: String,
        default: 'COD'
    },
    paymentStatus: {
        type: String,
        enum: ['unpaid', 'pending', 'cod', 'paid', 'Pending', 'Verified', 'Failed'],
        default: 'Pending'
    },
    orderStatus: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Pending'
    },
    delivered: {
        type: Boolean,
        default: false
    },
    paid: {
        type: Boolean,
        default: false
    },
    dateOfPayment: Date
}, {
    timestamps: true
})

let Dataset = mongoose.models.order || mongoose.model('order', orderSchema)
export default Dataset