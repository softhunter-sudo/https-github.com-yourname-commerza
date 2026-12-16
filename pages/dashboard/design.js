import { useContext, useEffect, useState } from 'react'
import Head from 'next/head'
import DashboardLayout from '../../components/DashboardLayout'
import { DataContext } from '../../store/GlobalState'

function DesignContent({ activeStore, refreshStores }) {
  const { state, dispatch } = useContext(DataContext)
  const { auth } = state

  const [form, setForm] = useState({
    name: '',
    logo: '',
    description: '',
    primaryColor: '#4f46e5',
    secondaryColor: '#0f172a',
    bannerImage: '',
    heroHeading: '',
    heroDescription: '',
    footerText: '',
    email: '',
    phone: '',
    address: ''
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!activeStore) return
    setForm({
      name: activeStore.name || '',
      logo: activeStore.logo || '',
      description: activeStore.description || '',
      primaryColor: activeStore.branding?.primaryColor || '#4f46e5',
      secondaryColor: activeStore.branding?.secondaryColor || '#0f172a',
      bannerImage: activeStore.branding?.bannerImage || '',
      heroHeading: activeStore.branding?.heroHeading || '',
      heroDescription: activeStore.branding?.heroDescription || '',
      footerText: activeStore.branding?.footerText || '',
      email: activeStore.contact?.email || '',
      phone: activeStore.contact?.phone || '',
      address: activeStore.contact?.address || ''
    })
  }, [activeStore])

  if (!activeStore) return <div className="cz-card">Please create a store first.</div>

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch(`/api/stores/${activeStore._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: auth.token
        },
        body: JSON.stringify({
          name: form.name,
          logo: form.logo,
          description: form.description,
          branding: {
            primaryColor: form.primaryColor,
            secondaryColor: form.secondaryColor,
            bannerImage: form.bannerImage,
            heroHeading: form.heroHeading,
            heroDescription: form.heroDescription,
            footerText: form.footerText
          },
          contact: {
            email: form.email,
            phone: form.phone,
            address: form.address
          }
        })
      })
      const data = await res.json()
      if (!res.ok) {
        dispatch({ type: 'NOTIFY', payload: { error: data.err || 'Failed to save design.' } })
      } else {
        await refreshStores()
        dispatch({ type: 'NOTIFY', payload: { success: 'Store design updated!' } })
      }
    } catch (err) {
      dispatch({ type: 'NOTIFY', payload: { error: err.message } })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h2 className="font-weight-bold mb-1">Store Design &amp; Customization</h2>
      <p className="text-muted mb-4">Personalize your storefront branding, colors, and hero content.</p>

      <div className="row">
        <div className="col-lg-7 mb-4">
          <form onSubmit={handleSave} className="cz-card">
            <div className="form-group">
              <label className="font-weight-medium">Store Name</label>
              <input type="text" className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="font-weight-medium">Logo URL</label>
              <input type="url" className="form-control" placeholder="https://..." value={form.logo} onChange={e => setForm({ ...form, logo: e.target.value })} />
            </div>
            <div className="row">
              <div className="col-6 form-group">
                <label className="font-weight-medium">Primary Color</label>
                <input type="color" className="form-control" value={form.primaryColor} onChange={e => setForm({ ...form, primaryColor: e.target.value })} />
              </div>
              <div className="col-6 form-group">
                <label className="font-weight-medium">Secondary Color</label>
                <input type="color" className="form-control" value={form.secondaryColor} onChange={e => setForm({ ...form, secondaryColor: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="font-weight-medium">Hero Heading</label>
              <input type="text" className="form-control" value={form.heroHeading} onChange={e => setForm({ ...form, heroHeading: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="font-weight-medium">Hero Description</label>
              <textarea className="form-control" rows={2} value={form.heroDescription} onChange={e => setForm({ ...form, heroDescription: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="font-weight-medium">Homepage Banner Image URL</label>
              <input type="url" className="form-control" placeholder="https://..." value={form.bannerImage} onChange={e => setForm({ ...form, bannerImage: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="font-weight-medium">Footer Text</label>
              <input type="text" className="form-control" value={form.footerText} onChange={e => setForm({ ...form, footerText: e.target.value })} />
            </div>
            <button type="submit" className="cz-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Customization'}
            </button>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="cz-card p-0 overflow-hidden">
            <div className="px-3 py-2 bg-light border-bottom small font-weight-bold">Live Mini Preview</div>
            <div className="px-3 py-2 text-white d-flex justify-content-between align-items-center" style={{ background: form.secondaryColor }}>
              <span className="font-weight-bold">{form.name || 'Your Store'}</span>
              <span className="small">Shop · Cart</span>
            </div>
            <div className="p-4 text-center" style={{ background: `${form.primaryColor}15` }}>
              <h5 className="font-weight-bold" style={{ color: form.secondaryColor }}>{form.heroHeading || 'Welcome to our store'}</h5>
              <p className="text-muted small">{form.heroDescription || 'Discover our latest collection.'}</p>
              <span className="btn btn-sm text-white" style={{ background: form.primaryColor }}>Shop Now</span>
            </div>
            <div className="px-3 py-2 text-center small text-muted border-top">
              {form.footerText || `© ${new Date().getFullYear()} ${form.name}`}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DesignPage() {
  return (
    <>
      <Head><title>Store Design — Commerza</title></Head>
      <DashboardLayout>
        {({ activeStore, refreshStores }) => <DesignContent activeStore={activeStore} refreshStores={refreshStores} />}
      </DashboardLayout>
    </>
  )
}
