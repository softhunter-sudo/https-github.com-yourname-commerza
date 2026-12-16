import connectDB from '../../../utils/connectDB'
import Categories from '../../../models/categoriesModel'
import { verifyStoreOwner } from '../../../middleware/storeAuth'

connectDB()

export default async function handler(req, res) {
    switch (req.method) {
        case 'GET':
            return getCategories(req, res)
        case 'POST':
            return createCategory(req, res)
        default:
            return res.status(405).json({ err: 'Method not allowed' })
    }
}

const getCategories = async (req, res) => {
    try {
        const { storeId } = req.query
        const verified = await verifyStoreOwner(req, res, storeId)
        if (!verified) return

        const categories = await Categories.find({ storeId }).sort({ name: 1 })
        return res.json({ categories })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}

const createCategory = async (req, res) => {
    try {
        const { storeId, name, description, image } = req.body
        const verified = await verifyStoreOwner(req, res, storeId)
        if (!verified) return

        if (!name || !name.trim()) {
            return res.status(400).json({ err: 'Category name is required.' })
        }

        const newCategory = new Categories({
            storeId,
            name: name.trim(),
            description: description || '',
            image: image || ''
        })

        await newCategory.save()
        return res.status(201).json({ msg: 'Category created!', category: newCategory })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}
