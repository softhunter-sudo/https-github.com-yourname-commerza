import { useContext, useEffect, useState, useCallback } from 'react'
import Head from 'next/head'
import DashboardLayout from '../../components/DashboardLayout'
import { DataContext } from '../../store/GlobalState'

function ProductsContent({ activeStore }) {
  const { state, dispatch } = useContext(DataContext)
  const { auth } = state

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({
    title: '', price: '', discountPrice: '', category: '', inStock: '10', description: '', imageUrl: ''
  })

  const loadData = useCallback(async () => {
    if (!activeStore?._id || !auth?.token) return
    const [pRes, cRes] = await Promise.all([
      fetch(`/api/store-products?storeId=${activeStore._id}`, { headers: { Authorization: auth.token } }),
      fetch(`/api/store-categories?storeId=${activeStore._id}`, { headers: { Authorization: auth.token } })
    ])
    const pData = await pRes.json()
    const cData = await cRes.json()
    if (pRes.ok) setProducts(pData.products || [])
    if (cRes.ok) setCategories(cData.categories || [])
  }, [activeStore?._id, auth?.token])

  useEffect(() => { loadData() }, [loadData])

  if (!activeStore) return <div className="cz-card">Please create a store first.</div>

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      storeId: activeStore._id,
      title: form.title,
      price: Number(form.price),
      discountPrice: Number(form.discountPrice) || 0,
      category: form.category || 'General',
      inStock: Number(form.inStock) || 0,
      description: form.description,
      images: form.imageUrl ? [{ url: form.imageUrl }] : undefined
    }

    const url = editingId ? `/api/store-products/${editingId}` : '/api/store-products'
    const method = editingId ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: auth.token },
      body: JSON.stringify(payload)
    })
    const data = await res.json()
    if (!res.ok) {
      dispatch({ type: 'NOTIFY', payload: { error: data.err || 'Error saving product.' } })
    } else {
      dispatch({ type: 'NOTIFY', payload: { success: data.msg } })
      setShowForm(false)
      setEditingId(null)
      setForm({ title: '', price: '', discountPrice: '', category: '', inStock: '10', description: '', imageUrl: '' })
      loadData()
    }
  }

  const handleEdit = (p) => {
    setEditingId(p._id)
    setForm({
      title: p.title,
      price: String(p.price),
      discountPrice: String(p.discountPrice || ''),
      category: p.category,
      inStock: String(p.inStock),
      description: p.description,
      imageUrl: p.images?.[0]?.url || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    const res = await fetch(`/api/store-products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: auth.token }
    })
    if (res.ok) {
      dispatch({ type: 'NOTIFY', payload: { success: 'Product deleted.' } })
      loadData()
    }
  }

  const filtered = products.filter(p => p.title.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-weight-bold mb-1">Products</h2>
          <p className="text-muted mb-0">Manage products for {activeStore.name}</p>
        </div>
        <button className="cz-btn-primary btn-sm" onClick={() => { setShowForm(!showForm); setEditingId(null) }}>
          <i className="fas fa-plus" /> {showForm ? 'Close Form' : 'Add Product'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="cz-card mb-4">
          <h5 className="font-weight-bold mb-3">{editingId ? 'Edit Product' : 'New Product'}</h5>
          <div className="row">
            <div className="col-md-6 form-group">
              <label>Title *</label>
              <input type="text" className="form-control" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="col-md-3 form-group">
              <label>Price ($) *</label>
              <input type="number" step="0.01" className="form-control" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
            </div>
            <div className="col-md-3 form-group">
              <label>Discount Price ($)</label>
              <input type="number" step="0.01" className="form-control" value={form.discountPrice} onChange={e => setForm({ ...form, discountPrice: e.target.value })} />
            </div>
            <div className="col-md-4 form-group">
              <label>Category *</label>
              <input type="text" list="cat-list" className="form-control" placeholder="e.g. Shirts" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required />
              <datalist id="cat-list">
                {categories.map(c => <option key={c._id} value={c.name} />)}
              </datalist>
            </div>
            <div className="col-md-4 form-group">
              <label>Stock Quantity</label>
              <input type="number" className="form-control" value={form.inStock} onChange={e => setForm({ ...form, inStock: e.target.value })} />
            </div>
            <div className="col-md-4 form-group">
              <label>Image URL</label>
              <input type="url" className="form-control" placeholder="https://..." value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} />
            </div>
            <div className="col-12 form-group">
              <label>Description *</label>
              <textarea className="form-control" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
            </div>
          </div>
          <button type="submit" className="cz-btn-primary btn-sm">{editingId ? 'Update Product' : 'Save Product'}</button>
        </form>
      )}

      <div className="cz-card">
        <div className="mb-3">
          <input type="text" className="form-control" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
        </div>
        {filtered.length === 0 ? (
          <p className="text-muted mb-0">No products found. Click &quot;Add Product&quot; to create your first product.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p._id}>
                    <td className="font-weight-medium">{p.title}</td>
                    <td><span className="badge badge-light">{p.category}</span></td>
                    <td>${p.price}</td>
                    <td>{p.inStock}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary mr-2" onClick={() => handleEdit(p)}>Edit</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p._id)}>Delete</button>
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

export default function ProductsPage() {
  return (
    <>
      <Head><title>Products — Commerza</title></Head>
      <DashboardLayout>{({ activeStore }) => <ProductsContent activeStore={activeStore} />}</DashboardLayout>
    </>
  )
}
