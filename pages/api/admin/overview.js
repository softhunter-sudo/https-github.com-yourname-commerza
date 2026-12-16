import connectDB from '../../../utils/connectDB'
import Users from '../../../models/userModel'
import Stores from '../../../models/storeModel'
import Orders from '../../../models/orderModel'
import Products from '../../../models/productModel'
import { verifyAdmin } from '../../../middleware/storeAuth'

connectDB()

export default async function handler(req, res) {
    const admin = await verifyAdmin(req, res)
    if (!admin) return

    if (req.method === 'GET') {
        try {
            const [users, stores, totalOrders, totalProducts] = await Promise.all([
                Users.find().select('-password').sort({ createdAt: -1 }),
                Stores.find().populate('ownerId', 'name email').sort({ createdAt: -1 }),
                Orders.countDocuments(),
                Products.countDocuments()
            ])

            return res.json({
                users,
                stores,
                stats: {
                    totalUsers: users.length,
                    totalStores: stores.length,
                    activeStores: stores.filter(s => s.status === 'active').length,
                    totalOrders,
                    totalProducts
                }
            })
        } catch (err) {
            return res.status(500).json({ err: err.message })
        }
    }

    if (req.method === 'PATCH') {
        try {
            const { storeId, status } = req.body
            if (!storeId || !['active', 'inactive'].includes(status)) {
                return res.status(400).json({ err: 'Invalid storeId or status.' })
            }
            const updated = await Stores.findByIdAndUpdate(storeId, { status }, { new: true })
            return res.json({ msg: `Store ${status === 'active' ? 'activated' : 'deactivated'}.`, store: updated })
        } catch (err) {
            return res.status(500).json({ err: err.message })
        }
    }

    return res.status(405).json({ err: 'Method not allowed' })
}
