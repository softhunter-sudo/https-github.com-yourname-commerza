import connectDB from '../../../utils/connectDB'
import Customers from '../../../models/customerModel'
import { verifyStoreOwner } from '../../../middleware/storeAuth'

connectDB()

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ err: 'Method not allowed' })
    }

    try {
        const { storeId } = req.query
        const verified = await verifyStoreOwner(req, res, storeId)
        if (!verified) return

        const customers = await Customers.find({ storeId }).sort({ createdAt: -1 })
        return res.json({ customers })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}
