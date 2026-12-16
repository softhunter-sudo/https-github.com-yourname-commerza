import connectDB from '../../../utils/connectDB'
import Products from '../../../models/productModel'
import { verifyStoreOwner } from '../../../middleware/storeAuth'

connectDB()

export default async function handler(req, res) {
    switch (req.method) {
        case 'GET':
            return getProducts(req, res)
        case 'POST':
            return createProduct(req, res)
        default:
            return res.status(405).json({ err: 'Method not allowed' })
    }
}

const getProducts = async (req, res) => {
    try {
        const { storeId, search, category } = req.query
        const verified = await verifyStoreOwner(req, res, storeId)
        if (!verified) return

        const filter = { storeId }
        if (category && category !== 'all') filter.category = category
        if (search) filter.title = { $regex: search, $options: 'i' }

        const products = await Products.find(filter).sort({ createdAt: -1 })
        return res.json({ products })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}

const createProduct = async (req, res) => {
    try {
        const { storeId, title, price, discountPrice, description, content, images, category, inStock, available } = req.body
        const verified = await verifyStoreOwner(req, res, storeId)
        if (!verified) return

        if (!title || price === undefined || !description || !category) {
            return res.status(400).json({ err: 'Please fill in all required product fields.' })
        }

        const productImages = Array.isArray(images) && images.length > 0
            ? images
            : [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80' }]

        const newProduct = new Products({
            storeId,
            title: title.trim(),
            price: Number(price),
            discountPrice: Number(discountPrice) || 0,
            description,
            content: content || description,
            images: productImages,
            category,
            inStock: Number(inStock) || 0,
            available: available !== false
        })

        await newProduct.save()
        return res.status(201).json({ msg: 'Product created successfully!', product: newProduct })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}
