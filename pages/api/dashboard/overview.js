import connectDB from '../../../utils/connectDB'
import Products from '../../../models/productModel'
import Orders from '../../../models/orderModel'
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

        const [
            totalProducts,
            totalOrders,
            totalCustomers,
            orders,
            recentProducts
        ] = await Promise.all([
            Products.countDocuments({ storeId }),
            Orders.countDocuments({ storeId }),
            Customers.countDocuments({ storeId }),
            Orders.find({ storeId }).sort({ createdAt: -1 }),
            Products.find({ storeId }).sort({ createdAt: -1 }).limit(5)
        ])

        const totalSales = orders
            .filter(o => o.orderStatus !== 'Cancelled')
            .reduce((sum, o) => sum + (Number(o.total) || 0), 0)

        const statusSummary = {
            Pending: 0,
            Confirmed: 0,
            Processing: 0,
            Shipped: 0,
            Delivered: 0,
            Cancelled: 0
        }

        orders.forEach(o => {
            const st = o.orderStatus || 'Pending'
            if (statusSummary[st] !== undefined) statusSummary[st]++
        })

        return res.json({
            totalProducts,
            totalOrders,
            totalCustomers,
            totalSales,
            recentOrders: orders.slice(0, 5),
            recentProducts,
            statusSummary
        })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}
