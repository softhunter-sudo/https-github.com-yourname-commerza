import { useContext, useEffect, useState, useCallback } from 'react'
import Head from 'next/head'
import DashboardLayout from '../../components/DashboardLayout'
import { DataContext } from '../../store/GlobalState'

function CategoriesContent({ activeStore }) {
  const { state, dispatch } = useContext(DataContext)
  const { auth } = state

  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState(null)

  const loadCategories = useCallback(async () => {
    if (!activeStore?._id || !auth?.token) return
    const res = await fetch(`/api/store-categories?storeId=${activeStore._id}`, {
      headers: { Authorization: auth.token }
    })
    const data = await res.json()
    if (res.ok) setCategories(data.categories || [])
  }, [activeStore?._id, auth?.token])

  useEffect(() => { loadCategories() }, [loadCategories])

  if (!activeStore) return <div className="cz-card">Please create a store first.</div>

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return

    const url = editingId ? `/api/store-categories/${editingId}` : '/api/store-categories'
    const method = editingId ? 'PUT' : 'POST'
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: auth.token },
      body: JSON.stringify({ storeId: activeStore._id, name, description })
    })
    const data = await res.json()
    if (!res.ok) {
      dispatch({ type: 'NOTIFY', payload: { error: data.err } })
    } else {
      dispatch({ type: 'NOTIFY', payload: { success: data.msg } })
      setName('')
      setDescription('')
      setEditingId(null)
      loadCategories()
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return
    const res = await fetch(`/api/store-categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: auth.token }
    })
    if (res.ok) {
      dispatch({ type: 'NOTIFY', payload: { success: 'Category deleted.' } })
      loadCategories()
    }
  }

  return (
    <div>
      <h2 className="font-weight-bold mb-1">Categories</h2>
      <p className="text-muted mb-4">Organize products for {activeStore.name}</p>

      <div className="row">
        <div className="col-md-4 mb-4">
          <form onSubmit={handleSubmit} className="cz-card">
            <h5 className="font-weight-bold mb-3">{editingId ? 'Edit Category' : 'Add Category'}</h5>
            <div className="form-group">
              <label>Category Name *</label>
              <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea className="form-control" rows={2} value={description} onChange={e => setDescription(e.target.value)} />
            </div>
            <button type="submit" className="cz-btn-primary btn-sm">{editingId ? 'Update' : 'Create Category'}</button>
          </form>
        </div>

        <div className="col-md-8">
          <div className="cz-card">
            {categories.length === 0 ? (
              <p className="text-muted mb-0">No categories yet.</p>
            ) : (
              <table className="table mb-0">
                <thead>
                  <tr><th>Name</th><th>Description</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {categories.map(c => (
                    <tr key={c._id}>
                      <td className="font-weight-medium">{c.name}</td>
                      <td className="text-muted small">{c.description || '—'}</td>
                      <td>
                        <button className="btn btn-sm btn-outline-primary mr-2" onClick={() => { setEditingId(c._id); setName(c.name); setDescription(c.description || '') }}>Edit</button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c._id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CategoriesPage() {
  return (
    <>
      <Head><title>Categories — Commerza</title></Head>
      <DashboardLayout>{({ activeStore }) => <CategoriesContent activeStore={activeStore} />}</DashboardLayout>
    </>
  )
}
