import connectDB from '../../../utils/connectDB'
import Orders from '../../../models/orderModel'
import { verifyStoreOwner } from '../../../middleware/storeAuth'

connectDB()

export default async function handler(req, res) {
    if (req.method !== 'PATCH' && req.method !== 'PUT') {
        return res.status(405).json({ err: 'Method not allowed' })
    }

    try {
        const { id } = req.query
        const order = await Orders.findById(id)
        if (!order) return res.status(404).json({ err: 'Order not found.' })

        const verified = await verifyStoreOwner(req, res, order.storeId)
        if (!verified) return

        const { orderStatus, paymentStatus } = req.body
        const updateData = {}

        if (orderStatus) {
            updateData.orderStatus = orderStatus
            if (orderStatus === 'Delivered') {
                updateData.delivered = true
            }
        }

        if (paymentStatus) {
            updateData.paymentStatus = paymentStatus
            if (paymentStatus === 'Verified' || paymentStatus === 'paid') {
                updateData.paid = true
                updateData.dateOfPayment = new Date()
            } else {
                updateData.paid = false
            }
        }

        const updated = await Orders.findByIdAndUpdate(id, updateData, { new: true })
        return res.json({ msg: 'Order updated!', order: updated })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}
