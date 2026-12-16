import { useEffect, useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { getTemplateBySlug } from '../../../utils/templatesData'

export default function PublicStorefront() {
  const router = useRouter()
  const { slug } = router.query

  const [store, setStore] = useState(null)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [selectedCat, setSelectedCat] = useState('all')
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)

  const [checkout, setCheckout] = useState({
    customerName: '',
    customerEmail: '',
    mobile: '',
    address: '',
    paymentMethod: 'COD',
    transactionRef: ''
  })
  const [orderMsg, setOrderMsg] = useState('')
  const [placingOrder, setPlacingOrder] = useState(false)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    fetch(`/api/stores/public/${slug}`)
      .then(r => r.json())
      .then(data => {
        if (data.err) {
          setError(data.err)
        } else {
          setStore(data.store)
          setProducts(data.products || [])
          setCategories(data.categories || [])
          const ps = data.store.paymentSettings || {}
          setCheckout(prev => ({
            ...prev,
            paymentMethod: ps.codEnabled !== false ? 'COD' : (ps.easypaisaEnabled ? 'Easypaisa' : 'COD')
          }))
          const savedCart = localStorage.getItem(`commerza_cart_${slug}`)
          if (savedCart) {
            try { setCart(JSON.parse(savedCart)) } catch (e) {}
          }
        }
      })
      .catch(() => setError('Failed to load store.'))
      .finally(() => setLoading(false))
  }, [slug])

  const saveCart = (nextCart) => {
    setCart(nextCart)
    if (slug) localStorage.setItem(`commerza_cart_${slug}`, JSON.stringify(nextCart))
  }

  const addToCart = (product) => {
    const existing = cart.find(i => i._id === product._id)
    if (existing) {
      saveCart(cart.map(i => i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i))
    } else {
      saveCart([...cart, { ...product, quantity: 1 }])
    }
    setShowCart(true)
  }

  const updateQty = (id, delta) => {
    saveCart(
      cart
        .map(i => i._id === id ? { ...i, quantity: i.quantity + delta } : i)
        .filter(i => i.quantity > 0)
    )
  }

  const cartTotal = cart.reduce((sum, i) => {
    const price = i.discountPrice > 0 && i.discountPrice < i.price ? i.discountPrice : i.price
    return sum + price * i.quantity
  }, 0)

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    if (!store || cart.length === 0) return
    setPlacingOrder(true)
    setOrderMsg('')
    try {
      const res = await fetch('/api/store-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: store._id,
          ...checkout,
          cart
        })
      })
      const data = await res.json()
      if (!res.ok) {
        setOrderMsg(`Error: ${data.err || 'Failed to place order.'}`)
      } else {
        setOrderMsg('Order placed successfully! Thank you for shopping with us.')
        saveCart([])
        setCheckout(prev => ({ ...prev, transactionRef: '' }))
      }
    } catch (err) {
      setOrderMsg('Error placing order.')
    } finally {
      setPlacingOrder(false)
    }
  }

  if (loading) return <div className="text-center py-5">Loading storefront...</div>
  if (error || !store) {
    return (
      <div className="container py-5 text-center">
        <h3>{error || 'Store not found'}</h3>
        <Link href="/"><a className="btn btn-primary mt-3">Back to Commerza</a></Link>
      </div>
    )
  }

  const tpl = getTemplateBySlug(store.templateSlug)
  const primary = store.branding?.primaryColor || tpl.defaultPrimary
  const secondary = store.branding?.secondaryColor || tpl.defaultSecondary

  const filteredProducts = products.filter(p => {
    const matchCat = selectedCat === 'all' || p.category === selectedCat
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  return (
    <div style={{ minHeight: '100vh', background: tpl.accentBg, fontFamily: tpl.bodyFont }}>
      <Head>
        <title>{store.name} — Powered by Commerza</title>
      </Head>

      {/* Storefront Header */}
      <header style={{ background: secondary, color: '#fff', padding: '1rem 0' }}>
        <div className="container d-flex flex-wrap justify-content-between align-items-center">
          <div className="d-flex align-items-center" style={{ gap: '0.75rem' }}>
            {store.logo && <img src={store.logo} alt={store.name} style={{ width: 38, height: 38, borderRadius: 8 }} />}
            <span style={{ fontFamily: tpl.fontFamily, fontSize: '1.45rem', fontWeight: 700 }}>{store.name}</span>
          </div>
          <div className="d-flex align-items-center" style={{ gap: '1rem' }}>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: 200, borderRadius: 8 }}
            />
            <button className="btn btn-sm text-white font-weight-bold" style={{ background: primary, borderRadius: 8 }} onClick={() => setShowCart(true)}>
              <i className="fas fa-shopping-cart mr-1" /> Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </button>
          </div>
        </div>
      </header>

      {/* Storefront Hero */}
      <section
        className="py-5 text-center"
        style={{
          background: store.branding?.bannerImage
            ? `linear-gradient(rgba(15,23,42,0.55), rgba(15,23,42,0.55)), url(${store.branding.bannerImage}) center/cover`
            : `${primary}14`,
          color: store.branding?.bannerImage ? '#fff' : secondary
        }}
      >
        <div className="container py-3">
          <h1 style={{ fontFamily: tpl.fontFamily, fontWeight: 700, fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)' }}>
            {store.branding?.heroHeading || `Welcome to ${store.name}`}
          </h1>
          <p className="mx-auto mb-0" style={{ maxWidth: 620, opacity: 0.9 }}>
            {store.branding?.heroDescription || store.description || 'Explore our curated products.'}
          </p>
        </div>
      </section>

      {/* Category Filter Pills */}
      <div className="container py-4">
        <div className="d-flex flex-wrap mb-4" style={{ gap: '0.5rem' }}>
          <button
            className={`btn btn-sm ${selectedCat === 'all' ? 'text-white' : 'btn-outline-secondary'}`}
            style={{ background: selectedCat === 'all' ? primary : undefined, borderRadius: 20 }}
            onClick={() => setSelectedCat('all')}
          >
            All Products
          </button>
          {categories.map(c => (
            <button
              key={c._id}
              className={`btn btn-sm ${selectedCat === c.name ? 'text-white' : 'btn-outline-secondary'}`}
              style={{ background: selectedCat === c.name ? primary : undefined, borderRadius: 20 }}
              onClick={() => setSelectedCat(c.name)}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white p-5 text-center rounded shadow-sm">
            <p className="text-muted mb-0">No products available in this store yet.</p>
          </div>
        ) : (
          <div className="row">
            {filteredProducts.map(p => {
              const displayPrice = p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price
              return (
                <div key={p._id} className="col-sm-6 col-md-4 col-lg-3 mb-4">
                  <div className="bg-white h-100 d-flex flex-column shadow-sm overflow-hidden" style={{ borderRadius: tpl.cardStyle === 'rounded-soft' ? 16 : 8 }}>
                    <img
                      src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'}
                      alt={p.title}
                      style={{ height: 200, width: '100%', objectFit: 'cover', cursor: 'pointer' }}
                      onClick={() => setSelectedProduct(p)}
                    />
                    <div className="p-3 d-flex flex-column flex-grow-1 justify-content-between">
                      <div>
                        <small className="text-muted">{p.category}</small>
                        <h6 className="font-weight-bold mt-1 mb-1" style={{ cursor: 'pointer' }} onClick={() => setSelectedProduct(p)}>{p.title}</h6>
                        <div className="font-weight-bold mb-2" style={{ color: primary }}>
                          ${displayPrice}
                          {p.discountPrice > 0 && p.discountPrice < p.price && (
                            <small className="text-muted ml-2"><del>${p.price}</del></small>
                          )}
                        </div>
                      </div>
                      <button
                        className="btn btn-sm text-white btn-block"
                        style={{ background: primary, borderRadius: 8 }}
                        disabled={p.inStock <= 0}
                        onClick={() => addToCart(p)}
                      >
                        {p.inStock > 0 ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="py-4 mt-5" style={{ background: secondary, color: '#cbd5e1' }}>
        <div className="container d-flex flex-wrap justify-content-between align-items-center small">
          <span>{store.branding?.footerText || `© ${new Date().getFullYear()} ${store.name}. Powered by Commerza.`}</span>
          <span>{store.contact?.email} {store.contact?.phone ? `· ${store.contact.phone}` : ''}</span>
        </div>
      </footer>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title font-weight-bold">{selectedProduct.title}</h5>
                <button className="close" onClick={() => setSelectedProduct(null)}>&times;</button>
              </div>
              <div className="modal-body">
                <img src={selectedProduct.images?.[0]?.url} alt={selectedProduct.title} className="img-fluid rounded mb-3" style={{ maxHeight: 260, width: '100%', objectFit: 'cover' }} />
                <p>{selectedProduct.description}</p>
                <div className="h5 font-weight-bold" style={{ color: primary }}>${selectedProduct.price}</div>
                <small className="text-muted">In stock: {selectedProduct.inStock}</small>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary btn-sm" onClick={() => setSelectedProduct(null)}>Close</button>
                <button className="btn btn-sm text-white" style={{ background: primary }} onClick={() => { addToCart(selectedProduct); setSelectedProduct(null) }}>Add to Cart</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart & Checkout Modal */}
      {showCart && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.6)', overflowY: 'auto' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title font-weight-bold">Your Cart &amp; Checkout</h5>
                <button className="close" onClick={() => setShowCart(false)}>&times;</button>
              </div>
              <div className="modal-body">
                {orderMsg && (
                  <div className={`alert ${orderMsg.startsWith('Error') ? 'alert-danger' : 'alert-success'}`}>{orderMsg}</div>
                )}

                {cart.length === 0 ? (
                  <p className="text-muted mb-0">Your cart is empty.</p>
                ) : (
                  <>
                    <div className="mb-4">
                      {cart.map(item => (
                        <div key={item._id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                          <div>
                            <div className="font-weight-bold">{item.title}</div>
                            <small className="text-muted">${item.price} each</small>
                          </div>
                          <div className="d-flex align-items-center" style={{ gap: '0.5rem' }}>
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => updateQty(item._id, -1)}>-</button>
                            <span>{item.quantity}</span>
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => updateQty(item._id, 1)}>+</button>
                          </div>
                        </div>
                      ))}
                      <div className="text-right font-weight-bold h5 mt-3">Total: ${cartTotal.toFixed(2)}</div>
                    </div>

                    <form onSubmit={handlePlaceOrder}>
                      <h6 className="font-weight-bold mb-3">Shipping &amp; Payment</h6>
                      <div className="row">
                        <div className="col-md-6 form-group">
                          <input type="text" className="form-control" placeholder="Full Name *" value={checkout.customerName} onChange={e => setCheckout({ ...checkout, customerName: e.target.value })} required />
                        </div>
                        <div className="col-md-6 form-group">
                          <input type="email" className="form-control" placeholder="Email Address *" value={checkout.customerEmail} onChange={e => setCheckout({ ...checkout, customerEmail: e.target.value })} required />
                        </div>
                        <div className="col-md-6 form-group">
                          <input type="text" className="form-control" placeholder="Phone Number *" value={checkout.mobile} onChange={e => setCheckout({ ...checkout, mobile: e.target.value })} required />
                        </div>
                        <div className="col-md-6 form-group">
                          <input type="text" className="form-control" placeholder="Shipping Address *" value={checkout.address} onChange={e => setCheckout({ ...checkout, address: e.target.value })} required />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="font-weight-medium">Payment Method</label>
                        <select className="form-control" value={checkout.paymentMethod} onChange={e => setCheckout({ ...checkout, paymentMethod: e.target.value })}>
                          {store.paymentSettings?.codEnabled !== false && <option value="COD">Cash on Delivery (COD)</option>}
                          {store.paymentSettings?.easypaisaEnabled && <option value="Easypaisa">Easypaisa (Manual Transfer)</option>}
                        </select>
                      </div>

                      {checkout.paymentMethod === 'Easypaisa' && store.paymentSettings?.easypaisaEnabled && (
                        <div className="p-3 bg-light rounded mb-3">
                          <div className="small font-weight-bold mb-1">Easypaisa Payment Instructions</div>
                          <p className="small text-muted mb-2">{store.paymentSettings.easypaisaInstructions}</p>
                          <div className="small mb-2">
                            <strong>Account:</strong> {store.paymentSettings.easypaisaAccountName} ({store.paymentSettings.easypaisaAccountNumber})
                          </div>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Enter Easypaisa Transaction ID (TID) *"
                            value={checkout.transactionRef}
                            onChange={e => setCheckout({ ...checkout, transactionRef: e.target.value })}
                            required
                          />
                        </div>
                      )}

                      <button type="submit" className="btn text-white btn-block font-weight-bold" style={{ background: primary }} disabled={placingOrder}>
                        {placingOrder ? 'Placing Order...' : `Place Order ($${cartTotal.toFixed(2)})`}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
