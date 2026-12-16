import connectDB from '../../../utils/connectDB'
import Orders from '../../../models/orderModel'
import Products from '../../../models/productModel'
import Customers from '../../../models/customerModel'
import Stores from '../../../models/storeModel'
import { verifyStoreOwner } from '../../../middleware/storeAuth'

connectDB()

export default async function handler(req, res) {
    switch (req.method) {
        case 'GET':
            return getOrders(req, res)
        case 'POST':
            return createOrder(req, res)
        default:
            return res.status(405).json({ err: 'Method not allowed' })
    }
}

const getOrders = async (req, res) => {
    try {
        const { storeId } = req.query
        const verified = await verifyStoreOwner(req, res, storeId)
        if (!verified) return

        const orders = await Orders.find({ storeId }).sort({ createdAt: -1 })
        return res.json({ orders })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}

const createOrder = async (req, res) => {
    try {
        const {
            storeId,
            customerName,
            customerEmail,
            mobile,
            address,
            cart,
            paymentMethod,
            transactionRef
        } = req.body

        if (!storeId || !customerName || !customerEmail || !mobile || !address || !Array.isArray(cart) || cart.length === 0) {
            return res.status(400).json({ err: 'Please fill in all required checkout fields.' })
        }

        const store = await Stores.findOne({ _id: storeId, status: 'active' })
        if (!store) {
            return res.status(404).json({ err: 'Store not found or inactive.' })
        }

        if (paymentMethod === 'COD' && !store.paymentSettings?.codEnabled) {
            return res.status(400).json({ err: 'Cash on Delivery is not enabled for this store.' })
        }
        if (paymentMethod === 'Easypaisa') {
            if (!store.paymentSettings?.easypaisaEnabled) {
                return res.status(400).json({ err: 'Easypaisa is not enabled for this store.' })
            }
            if (!transactionRef || !transactionRef.trim()) {
                return res.status(400).json({ err: 'Please provide your Easypaisa Transaction ID (TID).' })
            }
        }

        let calculatedTotal = 0
        const verifiedCart = []

        for (const item of cart) {
            const product = await Products.findOne({ _id: item._id, storeId })
            if (!product) {
                return res.status(400).json({ err: `Product "${item.title || item._id}" does not belong to this store.` })
            }
            const qty = Math.max(1, Number(item.quantity) || 1)
            if (product.inStock < qty) {
                return res.status(400).json({ err: `Insufficient stock for "${product.title}". Available: ${product.inStock}` })
            }
            const unitPrice = product.discountPrice > 0 && product.discountPrice < product.price
                ? product.discountPrice
                : product.price
            calculatedTotal += unitPrice * qty

            verifiedCart.push({
                _id: product._id,
                title: product.title,
                price: unitPrice,
                quantity: qty,
                images: product.images
            })
        }

        const cleanEmail = customerEmail.toLowerCase().trim()
        let customer = await Customers.findOne({ storeId, email: cleanEmail })
        if (!customer) {
            customer = new Customers({
                storeId,
                name: customerName.trim(),
                email: cleanEmail,
                phone: mobile,
                address,
                totalOrders: 1,
                totalSpent: calculatedTotal
            })
        } else {
            customer.name = customerName.trim()
            customer.phone = mobile
            customer.address = address
            customer.totalOrders += 1
            customer.totalSpent += calculatedTotal
        }
        await customer.save()

        const newOrder = new Orders({
            storeId,
            customerId: customer._id,
            customerName: customerName.trim(),
            customerEmail: cleanEmail,
            mobile,
            address,
            cart: verifiedCart,
            total: calculatedTotal,
            paymentMethod: paymentMethod || 'COD',
            method: paymentMethod || 'COD',
            transactionRef: transactionRef || '',
            paymentStatus: 'Pending',
            orderStatus: 'Pending',
            paid: false,
            delivered: false
        })

        await newOrder.save()

        await Promise.all(
            verifiedCart.map(item =>
                Products.findByIdAndUpdate(item._id, {
                    $inc: { inStock: -item.quantity, sold: item.quantity }
                })
            )
        )

        return res.status(201).json({
            msg: 'Order placed successfully!',
            order: newOrder
        })
    } catch (err) {
        return res.status(500).json({ err: err.message })
    }
}
