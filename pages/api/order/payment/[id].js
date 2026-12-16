import connectDB from '../../../../utils/connectDB'
import Orders from '../../../../models/orderModel'
import auth from '../../../../middleware/auth'

connectDB()

const METHODS = ['Cash on Delivery', 'JazzCash', 'Easypaisa']

export default async (req, res) => {
    switch(req.method){
        case "PATCH":
            await paymentOrder(req, res)
            break;
        default:
            res.status(405).json({err: 'Method not allowed.'})
    }
}

const paymentOrder = async(req, res) => {
    try {
        const result = await auth(req, res)

        if(result.role !== 'user')
            return res.status(403).json({err: 'Only customers can pay for their orders.'})

        const { id } = req.query
        const { method, paymentId } = req.body

        if(!METHODS.includes(method))
            return res.status(400).json({err: 'Invalid payment method.'})

        if(method !== 'Cash on Delivery' && (!paymentId || paymentId.trim().length < 6))
            return res.status(400).json({err: 'Please enter a valid transaction ID.'})

        const order = await Orders.findById(id)
        if(!order) return res.status(404).json({err: 'Order not found.'})

        if(String(order.user) !== String(result._id || result.id))
            return res.status(403).json({err: 'This is not your order.'})

        if(order.paid || (order.paymentStatus && order.paymentStatus !== 'unpaid'))
            return res.status(400).json({err: 'Payment already submitted for this order.'})

        const paymentStatus = method === 'Cash on Delivery' ? 'cod' : 'pending'

        await Orders.findOneAndUpdate({_id: id}, {
            method,
            paymentId: method === 'Cash on Delivery' ? '' : paymentId.trim(),
            paymentStatus
        })

        res.json({
            msg: method === 'Cash on Delivery'
                ? 'Order confirmed. Pay when it is delivered.'
                : 'Payment submitted. Waiting for admin verification.',
            paymentStatus
        })

    } catch (err) {
        return res.status(500).json({err: err.message})
    }
}