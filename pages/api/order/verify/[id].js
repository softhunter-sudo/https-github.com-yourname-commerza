import connectDB from '../../../../utils/connectDB'
import Orders from '../../../../models/orderModel'
import auth from '../../../../middleware/auth'

connectDB()

export default async (req, res) => {
    switch(req.method){
        case "PATCH":
            await verifyPayment(req, res)
            break;
        default:
            res.status(405).json({err: 'Method not allowed.'})
    }
}

const verifyPayment = async(req, res) => {
    try {
        const result = await auth(req, res)
        if(result.role !== 'admin')
            return res.status(403).json({err: 'Authentication is not valid.'})

        const { id } = req.query
        const order = await Orders.findById(id)
        if(!order) return res.status(404).json({err: 'Order not found.'})

        const updated = await Orders.findOneAndUpdate({_id: id}, {
            paid: true,
            dateOfPayment: new Date().toISOString(),
            paymentStatus: 'paid'
        }, { new: true })

        res.json({
            msg: 'Payment verified!',
            result: {
                paid: updated.paid,
                dateOfPayment: updated.dateOfPayment,
                paymentStatus: updated.paymentStatus
            }
        })
    } catch (err) {
        return res.status(500).json({err: err.message})
    }
}