import { useContext, useEffect, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import DashboardLayout from '../../components/DashboardLayout'
import { DataContext } from '../../store/GlobalState'

function OverviewContent({ activeStore }) {
  const { state } = useContext(DataContext)
  const { auth } = state
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!activeStore?._id || !auth?.token) return
    setLoading(true)
    fetch(`/api/dashboard/overview?storeId=${activeStore._id}`, {
      headers: { Authorization: auth.token }
    })
      .then(r => r.json())
      .then(data => {
        if (!data.err) setStats(data)
      })
      .finally(() => setLoading(false))
  }, [activeStore?._id, auth?.token])

  if (!activeStore) {
    return (
      <div className="cz-card text-center py-5" style={{ maxWidth: 560, margin: '3rem auto' }}>
        <div className="mb-3" style={{ fontSize: '2.5rem', color: '#4f46e5' }}><i className="fas fa-store" /></div>
        <h3 className="font-weight-bold mb-2">Welcome to Commerza!</h3>
        <p className="text-muted mb-4">You haven&apos;t created an online store yet. Launch your first store in under a minute.</p>
        <Link href="/dashboard/create-store">
          <a className="cz-btn-primary">Create Your First Store</a>
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-weight-bold mb-1">{activeStore.name} — Overview</h2>
          <p className="text-muted mb-0">
            Public URL: <a href={`/store/${activeStore.slug}`} target="_blank" rel="noreferrer" className="text-primary font-weight-medium">/store/{activeStore.slug}</a>
          </p>
        </div>
        <Link href="/dashboard/products">
          <a className="cz-btn-primary btn-sm mt-2 mt-md-0"><i className="fas fa-plus" /> Add Product</a>
        </Link>
      </div>

      {loading || !stats ? (
        <div className="text-muted py-4">Loading store analytics...</div>
      ) : (
        <>
          <div className="row mb-4">
            {[
              { label: 'Total Sales', value: `$${stats.totalSales.toFixed(2)}`, icon: 'fa-dollar-sign', color: '#16a34a' },
              { label: 'Total Orders', value: stats.totalOrders, icon: 'fa-shopping-bag', color: '#4f46e5' },
              { label: 'Total Products', value: stats.totalProducts, icon: 'fa-box-open', color: '#0284c7' },
              { label: 'Total Customers', value: stats.totalCustomers, icon: 'fa-users', color: '#9333ea' }
            ].map((card, i) => (
              <div key={i} className="col-sm-6 col-xl-3 mb-3">
                <div className="cz-card d-flex align-items-center justify-content-between">
                  <div>
                    <div className="text-muted small font-weight-medium">{card.label}</div>
                    <div className="h3 font-weight-bold mb-0 mt-1">{card.value}</div>
                  </div>
                  <div style={{ width: 46, height: 46, borderRadius: 12, background: `${card.color}18`, color: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                    <i className={`fas ${card.icon}`} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="row">
            <div className="col-lg-8 mb-4">
              <div className="cz-card h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="font-weight-bold mb-0">Recent Orders</h5>
                  <Link href="/dashboard/orders"><a className="small text-primary">View all</a></Link>
                </div>
                {stats.recentOrders.length === 0 ? (
                  <p className="text-muted small mb-0">No orders yet. Share your store link to start receiving orders.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm mb-0">
                      <thead>
                        <tr>
                          <th>Customer</th>
                          <th>Total</th>
                          <th>Payment</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentOrders.map(o => (
                          <tr key={o._id}>
                            <td>{o.customerName || 'Guest'}</td>
                            <td>${Number(o.total || 0).toFixed(2)}</td>
                            <td><span className="badge badge-light">{o.paymentMethod || o.method}</span></td>
                            <td><span className="badge badge-info">{o.orderStatus || 'Pending'}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-4 mb-4">
              <div className="cz-card h-100">
                <h5 className="font-weight-bold mb-3">Order Status Summary</h5>
                {Object.entries(stats.statusSummary).map(([status, count]) => (
                  <div key={status} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <span className="small font-weight-medium">{status}</span>
                    <span className="badge badge-secondary">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default function DashboardOverviewPage() {
  return (
    <>
      <Head><title>Dashboard Overview — Commerza</title></Head>
      <DashboardLayout>
        {({ activeStore }) => <OverviewContent activeStore={activeStore} />}
      </DashboardLayout>
    </>
  )
}
