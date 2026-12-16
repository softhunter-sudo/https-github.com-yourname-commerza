import connectDB from '../../../utils/connectDB'
import Products from '../../../models/productModel'
import { verifyStoreOwner } from '../../../middleware/storeAuth'

connectDB()

export default async function handler(req, res) {
    const { id } = req.query
    switch (req.method) {
        case 'PUT':
        case 'PATCH':
            return updateProduct(req, res, id)
        case 'DELETE':
            return deleteProduct(req, res, id)
        default:
            return res.status(405).json({ err: 'Method not allowed' })
    }
}

const updateProduct = async (req, res, id) => {
    try {
        const product = await Products.findById(id)
        if (!product) return res.status(404).json({ err: 'Product not found.' })

        const verified = await verifyStoreOwner(req, res, product.storeId)
        if (!verified) return

        const { title, price, discountPrice, description, content, images, category, inStock, available } = req.body
        const updated = await Products.findByIdAndUpdate(
            id,
            {
                ...(title !== undefined && { title: title.trim() }),
                ...(price !== undefined && { price: Number(price) }),
                ...(discountPrice !== undefined && { discountPrice: Number(discountPrice) }),
                ...(description !== undefined && { description }),
                ...(content !== undefined && { content }),
                ...(images !== undefined && { images }),
                ...(category !== undefined && { category }),
                ...(inStock !== undefined && { inStock: Number(inStock) }),
                ...(available !== undefined && { available })
            },
            { new: true }
        )

        return res.json({ msg: 'Product updated!', product: updated })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}

const deleteProduct = async (req, res, id) => {
    try {
        const product = await Products.findById(id)
        if (!product) return res.status(404).json({ err: 'Product not found.' })

        const verified = await verifyStoreOwner(req, res, product.storeId)
        if (!verified) return

        await Products.findByIdAndDelete(id)
        return res.json({ msg: 'Product deleted.' })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}
