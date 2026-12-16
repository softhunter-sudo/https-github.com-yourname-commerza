import { useContext, useEffect, useState } from 'react'
import Head from 'next/head'
import DashboardLayout from '../../components/DashboardLayout'
import { DataContext } from '../../store/GlobalState'

function CustomersContent({ activeStore }) {
  const { state } = useContext(DataContext)
  const { auth } = state
  const [customers, setCustomers] = useState([])

  useEffect(() => {
    if (!activeStore?._id || !auth?.token) return
    fetch(`/api/store-customers?storeId=${activeStore._id}`, {
      headers: { Authorization: auth.token }
    })
      .then(r => r.json())
      .then(data => setCustomers(data.customers || []))
  }, [activeStore?._id, auth?.token])

  if (!activeStore) return <div className="cz-card">Please create a store first.</div>

  return (
    <div>
      <h2 className="font-weight-bold mb-1">Customers</h2>
      <p className="text-muted mb-4">Customers who have ordered from {activeStore.name}</p>

      <div className="cz-card">
        {customers.length === 0 ? (
          <p className="text-muted mb-0">No customers yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                </tr>
              </thead>
              <tbody>
                {customers.map(c => (
                  <tr key={c._id}>
                    <td className="font-weight-medium">{c.name}</td>
                    <td>{c.email}</td>
                    <td>{c.phone || '—'}</td>
                    <td className="small">{c.address || '—'}</td>
                    <td>{c.totalOrders}</td>
                    <td className="font-weight-bold">${Number(c.totalSpent || 0).toFixed(2)}</td>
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

export default function CustomersPage() {
  return (
    <>
      <Head><title>Customers — Commerza</title></Head>
      <DashboardLayout>{({ activeStore }) => <CustomersContent activeStore={activeStore} />}</DashboardLayout>
    </>
  )
}
