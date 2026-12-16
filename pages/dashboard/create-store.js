import { useContext, useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import DashboardLayout from '../../components/DashboardLayout'
import { DataContext } from '../../store/GlobalState'

function CreateStoreForm({ refreshStores }) {
  const router = useRouter()
  const { state, dispatch } = useContext(DataContext)
  const { auth } = state

  const [form, setForm] = useState({
    name: '',
    slug: '',
    category: 'Fashion & Apparel',
    description: '',
    logo: '',
    email: auth?.user?.email || '',
    phone: ''
  })
  const [submitting, setSubmitting] = useState(false)

  const handleNameChange = (val) => {
    const autoSlug = val.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    setForm(prev => ({ ...prev, name: val, slug: autoSlug }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return dispatch({ type: 'NOTIFY', payload: { error: 'Store name is required.' } })

    setSubmitting(true)
    try {
      const res = await fetch('/api/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: auth.token
        },
        body: JSON.stringify({
          name: form.name,
          slug: form.slug,
          category: form.category,
          description: form.description,
          logo: form.logo,
          contact: { email: form.email, phone: form.phone }
        })
      })
      const data = await res.json()
      if (!res.ok) {
        dispatch({ type: 'NOTIFY', payload: { error: data.err || 'Failed to create store.' } })
      } else {
        localStorage.setItem('commerza_active_store_id', data.store._id)
        await refreshStores()
        dispatch({ type: 'NOTIFY', payload: { success: 'Store created successfully!' } })
        router.push('/dashboard')
      }
    } catch (err) {
      dispatch({ type: 'NOTIFY', payload: { error: err.message } })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 680 }}>
      <h2 className="font-weight-bold mb-1">Create a New Store</h2>
      <p className="text-muted mb-4">Set up your independent online store on Commerza.</p>

      <form onSubmit={handleSubmit} className="cz-card">
        <div className="form-group">
          <label className="font-weight-medium">Store Name *</label>
          <input type="text" className="form-control" placeholder="e.g. Fashion Hub" value={form.name} onChange={e => handleNameChange(e.target.value)} required />
        </div>

        <div className="form-group">
          <label className="font-weight-medium">Store URL Slug *</label>
          <div className="input-group">
            <div className="input-group-prepend">
              <span className="input-group-text">/store/</span>
            </div>
            <input type="text" className="form-control" placeholder="fashion-hub" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} required />
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 form-group">
            <label className="font-weight-medium">Store Category</label>
            <select className="form-control" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              <option>Fashion & Apparel</option>
              <option>Electronics & Tech</option>
              <option>Grocery & Organic</option>
              <option>Beauty & Skincare</option>
              <option>Home & Living</option>
              <option>Footwear & Streetwear</option>
              <option>General</option>
            </select>
          </div>
          <div className="col-md-6 form-group">
            <label className="font-weight-medium">Logo URL (optional)</label>
            <input type="url" className="form-control" placeholder="https://..." value={form.logo} onChange={e => setForm({ ...form, logo: e.target.value })} />
          </div>
        </div>

        <div className="form-group">
          <label className="font-weight-medium">Store Description</label>
          <textarea className="form-control" rows={3} placeholder="Tell customers what your store offers..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>

        <div className="row">
          <div className="col-md-6 form-group">
            <label className="font-weight-medium">Contact Email</label>
            <input type="email" className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="col-md-6 form-group">
            <label className="font-weight-medium">Contact Phone</label>
            <input type="text" className="form-control" placeholder="+92 300 0000000" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>

        <button type="submit" className="cz-btn-primary mt-2" disabled={submitting}>
          {submitting ? 'Creating Store...' : 'Launch Store'}
        </button>
      </form>
    </div>
  )
}

export default function CreateStorePage() {
  return (
    <>
      <Head><title>Create Store — Commerza</title></Head>
      <DashboardLayout>
        {({ refreshStores }) => <CreateStoreForm refreshStores={refreshStores} />}
      </DashboardLayout>
    </>
  )
}
