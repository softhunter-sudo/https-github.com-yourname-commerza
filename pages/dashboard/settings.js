import { useContext, useEffect, useState } from 'react'
import Head from 'next/head'
import DashboardLayout from '../../components/DashboardLayout'
import { DataContext } from '../../store/GlobalState'

function SettingsContent({ activeStore, refreshStores }) {
  const { state, dispatch } = useContext(DataContext)
  const { auth } = state

  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!activeStore) return
    setName(activeStore.name || '')
    setCategory(activeStore.category || 'General')
    setDescription(activeStore.description || '')
    setEmail(activeStore.contact?.email || '')
    setPhone(activeStore.contact?.phone || '')
    setAddress(activeStore.contact?.address || '')
  }, [activeStore])

  if (!activeStore) return <div className="cz-card">Please create a store first.</div>

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const res = await fetch(`/api/stores/${activeStore._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: auth.token },
      body: JSON.stringify({
        name,
        category,
        description,
        contact: { email, phone, address }
      })
    })
    const data = await res.json()
    setSaving(false)
    if (res.ok) {
      await refreshStores()
      dispatch({ type: 'NOTIFY', payload: { success: 'Store settings updated!' } })
    } else {
      dispatch({ type: 'NOTIFY', payload: { error: data.err || 'Failed to update.' } })
    }
  }

  return (
    <div style={{ maxWidth: 680 }}>
      <h2 className="font-weight-bold mb-1">Store Settings</h2>
      <p className="text-muted mb-4">Manage general information and contact details for {activeStore.name}.</p>

      <form onSubmit={handleSave} className="cz-card">
        <div className="form-group">
          <label>Store Name</label>
          <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Store URL</label>
          <input type="text" className="form-control" value={`/store/${activeStore.slug}`} disabled />
        </div>
        <div className="form-group">
          <label>Category</label>
          <input type="text" className="form-control" value={category} onChange={e => setCategory(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea className="form-control" rows={3} value={description} onChange={e => setDescription(e.target.value)} />
        </div>
        <div className="row">
          <div className="col-md-6 form-group">
            <label>Contact Email</label>
            <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="col-md-6 form-group">
            <label>Contact Phone</label>
            <input type="text" className="form-control" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label>Store Address</label>
          <input type="text" className="form-control" value={address} onChange={e => setAddress(e.target.value)} />
        </div>
        <button type="submit" className="cz-btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <>
      <Head><title>Store Settings — Commerza</title></Head>
      <DashboardLayout>{({ activeStore, refreshStores }) => <SettingsContent activeStore={activeStore} refreshStores={refreshStores} />}</DashboardLayout>
    </>
  )
}
