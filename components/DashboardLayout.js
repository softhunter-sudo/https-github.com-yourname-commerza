import { useContext, useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Cookie from 'js-cookie'
import { DataContext } from '../store/GlobalState'

export default function DashboardLayout({ children }) {
  const router = useRouter()
  const { state, dispatch } = useContext(DataContext)
  const { auth } = state

  const [stores, setStores] = useState([])
  const [activeStoreId, setActiveStoreId] = useState('')
  const [loadingStores, setLoadingStores] = useState(true)

  const fetchStores = useCallback(async () => {
    if (!auth?.token) {
      setLoadingStores(false)
      return
    }
    try {
      setLoadingStores(true)
      const res = await fetch('/api/stores', {
        headers: { Authorization: auth.token }
      })
      const data = await res.json()
      if (res.ok && Array.isArray(data.stores)) {
        setStores(data.stores)
        const savedId = typeof window !== 'undefined' ? localStorage.getItem('commerza_active_store_id') : ''
        const found = data.stores.find(s => s._id === savedId)
        if (found) {
          setActiveStoreId(found._id)
        } else if (data.stores.length > 0) {
          setActiveStoreId(data.stores[0]._id)
          if (typeof window !== 'undefined') localStorage.setItem('commerza_active_store_id', data.stores[0]._id)
        }
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingStores(false)
    }
  }, [auth?.token])

  useEffect(() => {
    fetchStores()
  }, [fetchStores])

  const handleSelectStore = (id) => {
    setActiveStoreId(id)
    if (typeof window !== 'undefined') localStorage.setItem('commerza_active_store_id', id)
  }

  const handleLogout = () => {
    Cookie.remove('refreshtoken', { path: 'api/auth/accessToken' })
    localStorage.removeItem('firstLogin')
    localStorage.removeItem('commerza_active_store_id')
    dispatch({ type: 'AUTH', payload: {} })
    router.push('/')
  }

  if (!auth?.token) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', background: '#f8fafc' }}>
        <div className="cz-card text-center" style={{ maxWidth: 420 }}>
          <h4 className="font-weight-bold mb-2">Sign in to Commerza</h4>
          <p className="text-muted mb-4">Please sign in to access your Store Owner Dashboard.</p>
          <Link href="/signin">
            <a className="cz-btn-primary">Go to Sign In</a>
          </Link>
        </div>
      </div>
    )
  }

  const activeStore = stores.find(s => s._id === activeStoreId) || null
  const currentPath = router.pathname

  const navItems = [
    { href: '/dashboard', label: 'Overview', icon: 'fa-chart-line' },
    { href: '/dashboard/products', label: 'Products', icon: 'fa-box-open' },
    { href: '/dashboard/categories', label: 'Categories', icon: 'fa-tags' },
    { href: '/dashboard/orders', label: 'Orders', icon: 'fa-shopping-bag' },
    { href: '/dashboard/customers', label: 'Customers', icon: 'fa-users' },
    { href: '/dashboard/design', label: 'Store Design', icon: 'fa-paint-brush' },
    { href: '/dashboard/templates', label: 'Templates', icon: 'fa-layer-group' },
    { href: '/dashboard/payments', label: 'Payments', icon: 'fa-credit-card' },
    { href: '/dashboard/settings', label: 'Store Settings', icon: 'fa-cog' }
  ]

  return (
    <div className="cz-dashboard-shell">
      <aside className="cz-sidebar">
        <div className="d-flex align-items-center justify-content-between mb-4 px-2">
          <Link href="/">
            <a className="font-weight-bold d-flex align-items-center" style={{ fontSize: '1.2rem', color: '#202223' }}>
              <span style={{ width: 30, height: 30, borderRadius: 8, background: '#0d9488', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginRight: 8 }}>
                <i className="fas fa-store text-white" style={{ fontSize: '0.8rem' }} />
              </span>
              Commerza
            </a>
          </Link>
        </div>

        {/* Store Switcher */}
        <div className="mb-4 px-1">
          <label className="small text-uppercase font-weight-bold" style={{ color: '#6d7175', fontSize: '0.7rem', letterSpacing: '0.06em' }}>Active Store</label>
          {stores.length > 0 ? (
            <select
              className="form-control form-control-sm mt-1"
              style={{ borderColor: '#e1e3e5', borderRadius: 8 }}
              value={activeStoreId}
              onChange={(e) => handleSelectStore(e.target.value)}
            >
              {stores.map(s => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>
          ) : (
            <div className="small text-muted mt-1">No store created yet</div>
          )}
          <Link href="/dashboard/create-store">
            <a className="btn btn-sm btn-outline-secondary btn-block mt-2" style={{ borderRadius: 8, fontSize: '0.8rem' }}>
              <i className="fas fa-plus mr-1" /> Create New Store
            </a>
          </Link>
        </div>

        <nav className="flex-grow-1">
          {navItems.map(item => (
            <Link key={item.href} href={item.href}>
              <a className={`cz-sidebar-link ${currentPath === item.href ? 'active' : ''}`}>
                <i className={`fas ${item.icon}`} style={{ width: 18 }} />
                <span>{item.label}</span>
              </a>
            </Link>
          ))}

          {activeStore && (
            <a
              href={`/store/${activeStore.slug}`}
              target="_blank"
              rel="noreferrer"
              className="cz-sidebar-link mt-2"
              style={{ color: '#a5b4fc' }}
            >
              <i className="fas fa-external-link-alt" style={{ width: 18 }} />
              <span>View My Store</span>
            </a>
          )}
        </nav>

        <div className="pt-3 mt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="px-2 mb-2 small text-muted">{auth.user?.name}</div>
          <button onClick={handleLogout} className="cz-sidebar-link text-danger">
            <i className="fas fa-sign-out-alt" style={{ width: 18 }} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="cz-main-content">
        {loadingStores ? (
          <div className="text-center py-5 text-muted">Loading your workspace...</div>
        ) : (
          children({ stores, activeStore, refreshStores: fetchStores })
        )}
      </main>
    </div>
  )
}
