import { useState, useContext } from 'react'
import { patchData } from '../utils/fetchData'
import { DataContext } from '../store/GlobalState'
import { updateItem } from '../store/Actions'

const ACCOUNTS = {
    JazzCash:  { number: process.env.JAZZCASH_NUMBER,  title: process.env.JAZZCASH_TITLE },
    Easypaisa: { number: process.env.EASYPAISA_NUMBER, title: process.env.EASYPAISA_TITLE }
}

const PaymentOptions = ({ order }) => {
    const { state, dispatch } = useContext(DataContext)
    const { auth, orders } = state

    const [method, setMethod] = useState('Cash on Delivery')
    const [trxId, setTrxId] = useState('')

    const isWallet = method !== 'Cash on Delivery'

    const handleSubmit = () => {
        if (isWallet && trxId.trim().length < 6)
            return dispatch({ type: 'NOTIFY', payload: { error: 'Please enter a valid transaction ID.' } })

        dispatch({ type: 'NOTIFY', payload: { loading: true } })

        patchData(`order/payment/${order._id}`, {
            method,
            paymentId: isWallet ? trxId.trim() : ''
        }, auth.token)
        .then(res => {
            if (res.err) return dispatch({ type: 'NOTIFY', payload: { error: res.err } })

            dispatch(updateItem(orders, order._id, {
                ...order,
                method,
                paymentId: isWallet ? trxId.trim() : '',
                paymentStatus: res.paymentStatus
            }, 'ADD_ORDERS'))

            return dispatch({ type: 'NOTIFY', payload: { success: res.msg } })
        })
    }

    return (
        <div style={{ maxWidth: '320px' }}>
            <h5 className="text-uppercase mb-3">Payment method</h5>

            {['Cash on Delivery', 'JazzCash', 'Easypaisa'].map(m => (
                <div className="form-check mb-2" key={m}>
                    <input className="form-check-input" type="radio" name="method"
                    id={m} checked={method === m} onChange={() => setMethod(m)} />
                    <label className="form-check-label" htmlFor={m}>{m}</label>
                </div>
            ))}

            {isWallet && (
                <div className="alert alert-info mt-3">
                    <p className="mb-1">
                        Send <strong>Rs {order.total}</strong> to this {method} account:
                    </p>
                    <p className="mb-1"><strong>{ACCOUNTS[method].number}</strong></p>
                    <p className="mb-2">Account title: {ACCOUNTS[method].title}</p>
                    <input type="text" className="form-control"
                    placeholder="Transaction ID" value={trxId}
                    onChange={e => setTrxId(e.target.value)} />
                </div>
            )}

            <button className="btn btn-dark text-uppercase mt-2" onClick={handleSubmit}>
                {isWallet ? 'Submit payment' : 'Place order (Cash on Delivery)'}
            </button>
        </div>
    )
}

export default PaymentOptions