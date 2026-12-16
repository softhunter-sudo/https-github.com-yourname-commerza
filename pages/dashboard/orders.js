import { useContext, useEffect, useState, useCallback } from 'react'
import Head from 'next/head'
import DashboardLayout from '../../components/DashboardLayout'
import { DataContext } from '../../store/GlobalState'

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']

function OrdersContent({ activeStore }) {
  const { state, dispatch } = useContext(DataContext)
  const { auth } = state
  const [orders, setOrders] = useState([])

  const loadOrders = useCallback(async () => {
    if (!activeStore?._id || !auth?.token) return
    const res = await fetch(`/api/store-orders?storeId=${activeStore._id}`, {
      headers: { Authorization: auth.token }
    })
    const data = await res.json()
    if (res.ok) setOrders(data.orders || [])
  }, [activeStore?._id, auth?.token])

  useEffect(() => { loadOrders() }, [loadOrders])

  if (!activeStore) return <div className="cz-card">Please create a store first.</div>

  const updateOrder = async (orderId, payload) => {
    const res = await fetch(`/api/store-orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: auth.token },
      body: JSON.stringify(payload)
    })
    const data = await res.json()
    if (res.ok) {
      dispatch({ type: 'NOTIFY', payload: { success: 'Order updated!' } })
      loadOrders()
    } else {
      dispatch({ type: 'NOTIFY', payload: { error: data.err || 'Update failed.' } })
    }
  }

  return (
    <div>
      <h2 className="font-weight-bold mb-1">Orders</h2>
      <p className="text-muted mb-4">Manage customer orders and verify manual Easypaisa payments.</p>

      <div className="cz-card">
        {orders.length === 0 ? (
          <p className="text-muted mb-0">No orders placed yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Payment Status</th>
                  <th>Order Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id}>
                    <td>
                      <div className="font-weight-medium">{o.customerName || 'Guest'}</div>
                      <small className="text-muted d-block">{o.customerEmail}</small>
                      <small className="text-muted">{o.mobile} · {o.address}</small>
                    </td>
                    <td>
                      {(o.cart || []).map((item, idx) => (
                        <div key={idx} className="small">{item.title} × {item.quantity}</div>
                      ))}
                    </td>
                    <td className="font-weight-bold">${Number(o.total || 0).toFixed(2)}</td>
                    <td>
                      <span className="badge badge-light">{o.paymentMethod || o.method}</span>
                      {o.transactionRef && <div className="small text-primary mt-1">TID: {o.transactionRef}</div>}
                    </td>
                    <td>
                      <select
                        className="form-control form-control-sm"
                        value={o.paymentStatus || 'Pending'}
                        onChange={e => updateOrder(o._id, { paymentStatus: e.target.value })}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Verified">Verified</option>
                        <option value="Failed">Failed</option>
                      </select>
                    </td>
                    <td>
                      <select
                        className="form-control form-control-sm"
                        value={o.orderStatus || 'Pending'}
                        onChange={e => updateOrder(o._id, { orderStatus: e.target.value })}
                      >
                        {ORDER_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default function OrdersPage() {
  return (
    <>
      <Head><title>Orders — Commerza</title></Head>
      <DashboardLayout>{({ activeStore }) => <OrdersContent activeStore={activeStore} />}</DashboardLayout>
    </>
  )
}
