import { useContext, useEffect, useState, useCallback } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { DataContext } from '../../store/GlobalState'

export default function AdminDashboard() {
  const { state, dispatch } = useContext(DataContext)
  const { auth } = state

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadAdmin = useCallback(async () => {
    if (!auth?.token) return
    setLoading(true)
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: auth.token }
    })
    const json = await res.json()
    if (res.ok) setData(json)
    setLoading(false)
  }, [auth?.token])

  useEffect(() => { loadAdmin() }, [loadAdmin])

  const toggleStoreStatus = async (storeId, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'inactive' : 'active'
    const res = await fetch('/api/admin/overview', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: auth.token },
      body: JSON.stringify({ storeId, status: nextStatus })
    })
    const json = await res.json()
    if (res.ok) {
      dispatch({ type: 'NOTIFY', payload: { success: json.msg } })
      loadAdmin()
    }
  }

  if (!auth?.user || (auth.user.role !== 'admin' && !auth.user.root)) {
    return (
      <div className="container py-5 text-center">
        <h3>Platform Admin Access Required</h3>
        <Link href="/"><a className="btn btn-primary mt-3">Back to Home</a></Link>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <Head><title>Platform Admin — Commerza</title></Head>
      <nav className="navbar navbar-dark bg-dark px-4">
        <Link href="/"><a className="navbar-brand font-weight-bold">Commerza Admin</a></Link>
        <Link href="/dashboard"><a className="btn btn-sm btn-outline-light">Store Dashboard</a></Link>
      </nav>

      <div className="container py-4">
        <h2 className="font-weight-bold mb-4">Platform Overview</h2>
        {loading || !data ? (
          <p className="text-muted">Loading platform data...</p>
        ) : (
          <>
            <div className="row mb-4">
              {[
                { label: 'Total Stores', value: data.stats.totalStores },
                { label: 'Active Stores', value: data.stats.activeStores },
                { label: 'Total Users', value: data.stats.totalUsers },
                { label: 'Total Orders', value: data.stats.totalOrders }
              ].map((s, i) => (
                <div key={i} className="col-6 col-md-3 mb-3">
                  <div className="cz-card">
                    <div className="small text-muted">{s.label}</div>
                    <div className="h3 font-weight-bold mb-0">{s.value}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="cz-card mb-4">
              <h5 className="font-weight-bold mb-3">All Stores</h5>
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead>
                    <tr><th>Store</th><th>Slug</th><th>Owner</th><th>Template</th><th>Status</th><th>Action</th></tr>
                  </thead>
                  <tbody>
                    {data.stores.map(s => (
                      <tr key={s._id}>
                        <td className="font-weight-medium">{s.name}</td>
                        <td><a href={`/store/${s.slug}`} target="_blank" rel="noreferrer">/store/{s.slug}</a></td>
                        <td>{s.ownerId?.name || '—'}</td>
                        <td><span className="badge badge-light">{s.templateSlug}</span></td>
                        <td><span className={`badge ${s.status === 'active' ? 'badge-success' : 'badge-secondary'}`}>{s.status}</span></td>
                        <td>
                          <button className="btn btn-sm btn-outline-primary" onClick={() => toggleStoreStatus(s._id, s.status)}>
                            {s.status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
