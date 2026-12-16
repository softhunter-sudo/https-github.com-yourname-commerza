import { useContext, useState } from 'react'
import Head from 'next/head'
import DashboardLayout from '../../components/DashboardLayout'
import { DataContext } from '../../store/GlobalState'
import { TEMPLATES } from '../../utils/templatesData'

function TemplatesContent({ activeStore, refreshStores }) {
  const { state, dispatch } = useContext(DataContext)
  const { auth } = state
  const [previewTpl, setPreviewTpl] = useState(null)
  const [applying, setApplying] = useState('')

  if (!activeStore) {
    return <div className="cz-card">Please create a store first to select a template.</div>
  }

  const handleApply = async (tpl) => {
    setApplying(tpl.slug)
    try {
      const res = await fetch(`/api/stores/${activeStore._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: auth.token
        },
        body: JSON.stringify({
          templateSlug: tpl.slug,
          branding: {
            primaryColor: tpl.defaultPrimary,
            secondaryColor: tpl.defaultSecondary
          }
        })
      })
      const data = await res.json()
      if (!res.ok) {
        dispatch({ type: 'NOTIFY', payload: { error: data.err || 'Failed to apply template.' } })
      } else {
        await refreshStores()
        dispatch({ type: 'NOTIFY', payload: { success: `Applied "${tpl.name}" template to ${activeStore.name}!` } })
        setPreviewTpl(null)
      }
    } catch (err) {
      dispatch({ type: 'NOTIFY', payload: { error: err.message } })
    } finally {
      setApplying('')
    }
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="font-weight-bold mb-1">Template Library</h2>
        <p className="text-muted mb-0">
          Choose a storefront design for <strong>{activeStore.name}</strong>. Currently active:{' '}
          <span className="badge badge-primary">{activeStore.templateSlug || 'minimal-modern'}</span>
        </p>
      </div>

      <div className="row">
        {TEMPLATES.map(tpl => {
          const isActive = activeStore.templateSlug === tpl.slug
          return (
            <div key={tpl.slug} className="col-md-6 col-xl-4 mb-4">
              <div className="cz-card h-100 p-0 overflow-hidden d-flex flex-column" style={{ border: isActive ? '2px solid #4f46e5' : undefined }}>
                <div style={{ height: 140, background: tpl.defaultSecondary, color: '#fff', padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="badge" style={{ background: tpl.defaultPrimary, color: '#fff' }}>{tpl.category}</span>
                    {isActive && <span className="badge badge-success">Active</span>}
                  </div>
                  <div>
                    <div style={{ fontFamily: tpl.fontFamily, fontSize: '1.35rem', fontWeight: 700 }}>{tpl.name}</div>
                    <small style={{ opacity: 0.8 }}>{tpl.heroLayout} layout · {tpl.cardStyle} cards</small>
                  </div>
                </div>
                <div className="p-3 d-flex flex-column flex-grow-1 justify-content-between">
                  <p className="text-muted small mb-3">{tpl.description}</p>
                  <div className="d-flex" style={{ gap: '0.5rem' }}>
                    <button onClick={() => setPreviewTpl(tpl)} className="btn btn-sm btn-outline-secondary flex-fill" style={{ borderRadius: 8 }}>
                      <i className="fas fa-eye mr-1" /> Preview
                    </button>
                    <button
                      onClick={() => handleApply(tpl)}
                      disabled={applying === tpl.slug || isActive}
                      className="btn btn-sm btn-primary flex-fill"
                      style={{ borderRadius: 8, background: isActive ? '#16a34a' : '#4f46e5', borderColor: 'transparent' }}
                    >
                      {applying === tpl.slug ? 'Applying...' : isActive ? 'Applied' : 'Apply Template'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Realistic Template Preview Modal */}
      {previewTpl && (
        <div className="modal d-block" style={{ background: 'rgba(15,23,42,0.7)', overflowY: 'auto' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content" style={{ borderRadius: 14, overflow: 'hidden' }}>
              <div className="modal-header">
                <h5 className="modal-title font-weight-bold">{previewTpl.name} — Live Preview</h5>
                <button type="button" className="close" onClick={() => setPreviewTpl(null)}>&times;</button>
              </div>
              <div className="modal-body p-0" style={{ background: previewTpl.accentBg, fontFamily: previewTpl.bodyFont }}>
                {/* Simulated Storefront Nav */}
                <div className="px-4 py-3 d-flex justify-content-between align-items-center" style={{ background: previewTpl.defaultSecondary, color: '#fff' }}>
                  <strong style={{ fontFamily: previewTpl.fontFamily, fontSize: '1.15rem' }}>{activeStore.name}</strong>
                  <div className="small" style={{ opacity: 0.9 }}>Home · Shop · Categories · Cart (0)</div>
                </div>
                {/* Simulated Hero */}
                <div className="p-4 text-center" style={{ background: `${previewTpl.defaultPrimary}15`, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <h3 style={{ fontFamily: previewTpl.fontFamily, color: previewTpl.defaultSecondary, fontWeight: 700 }}>
                    {activeStore.branding?.heroHeading || `Welcome to ${activeStore.name}`}
                  </h3>
                  <p className="text-muted small mb-3">{activeStore.branding?.heroDescription || previewTpl.description}</p>
                  <span className="btn btn-sm text-white" style={{ background: previewTpl.defaultPrimary, borderRadius: 8 }}>Shop Now</span>
                </div>
                {/* Simulated Product Grid */}
                <div className="p-4">
                  <div className="row">
                    {[1, 2, 3].map(n => (
                      <div key={n} className="col-4">
                        <div className="bg-white p-2 shadow-sm" style={{ borderRadius: previewTpl.cardStyle === 'rounded-soft' ? 16 : 6 }}>
                          <div style={{ height: 90, background: '#e2e8f0', borderRadius: 4, marginBottom: 8 }} />
                          <div className="font-weight-bold small">Sample Product {n}</div>
                          <div className="small" style={{ color: previewTpl.defaultPrimary, fontWeight: 600 }}>$49.00</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary btn-sm" onClick={() => setPreviewTpl(null)}>Close</button>
                <button className="cz-btn-primary btn-sm" onClick={() => handleApply(previewTpl)} disabled={applying === previewTpl.slug}>
                  {applying === previewTpl.slug ? 'Applying...' : 'Apply This Template'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function TemplatesPage() {
  return (
    <>
      <Head><title>Templates — Commerza</title></Head>
      <DashboardLayout>
        {({ activeStore, refreshStores }) => <TemplatesContent activeStore={activeStore} refreshStores={refreshStores} />}
      </DashboardLayout>
    </>
  )
}
