import connectDB from '../../../utils/connectDB'
import Categories from '../../../models/categoriesModel'
import { verifyStoreOwner } from '../../../middleware/storeAuth'

connectDB()

export default async function handler(req, res) {
    const { id } = req.query
    switch (req.method) {
        case 'PUT':
        case 'PATCH':
            return updateCategory(req, res, id)
        case 'DELETE':
            return deleteCategory(req, res, id)
        default:
            return res.status(405).json({ err: 'Method not allowed' })
    }
}

const updateCategory = async (req, res, id) => {
    try {
        const cat = await Categories.findById(id)
        if (!cat) return res.status(404).json({ err: 'Category not found.' })

        const verified = await verifyStoreOwner(req, res, cat.storeId)
        if (!verified) return

        const { name, description, image } = req.body
        const updated = await Categories.findByIdAndUpdate(
            id,
            {
                ...(name !== undefined && { name: name.trim() }),
                ...(description !== undefined && { description }),
                ...(image !== undefined && { image })
            },
            { new: true }
        )

        return res.json({ msg: 'Category updated!', category: updated })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}

const deleteCategory = async (req, res, id) => {
    try {
        const cat = await Categories.findById(id)
        if (!cat) return res.status(404).json({ err: 'Category not found.' })

        const verified = await verifyStoreOwner(req, res, cat.storeId)
        if (!verified) return

        await Categories.findByIdAndDelete(id)
        return res.json({ msg: 'Category deleted.' })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}
