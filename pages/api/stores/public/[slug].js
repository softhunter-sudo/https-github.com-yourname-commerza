import connectDB from '../../../../utils/connectDB'
import Stores from '../../../../models/storeModel'
import Products from '../../../../models/productModel'
import Categories from '../../../../models/categoriesModel'

connectDB()

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ err: 'Method not allowed' })
    }

    try {
        const { slug } = req.query
        const store = await Stores.findOne({ slug: slug.toLowerCase(), status: 'active' }).select('-ownerId')

        if (!store) {
            return res.status(404).json({ err: 'Store not found or currently inactive.' })
        }

        const [products, categories] = await Promise.all([
            Products.find({ storeId: store._id, available: { $ne: false } }).sort({ createdAt: -1 }),
            Categories.find({ storeId: store._id }).sort({ name: 1 })
        ])

        return res.json({
            store,
            products,
            categories
        })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}
