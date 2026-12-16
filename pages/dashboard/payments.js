import { useContext, useEffect, useState } from 'react'
import Head from 'next/head'
import DashboardLayout from '../../components/DashboardLayout'
import { DataContext } from '../../store/GlobalState'

function PaymentsContent({ activeStore, refreshStores }) {
  const { state, dispatch } = useContext(DataContext)
  const { auth } = state

  const [codEnabled, setCodEnabled] = useState(true)
  const [easypaisaEnabled, setEasypaisaEnabled] = useState(false)
  const [easypaisaAccountName, setEasypaisaAccountName] = useState('')
  const [easypaisaAccountNumber, setEasypaisaAccountNumber] = useState('')
  const [easypaisaInstructions, setEasypaisaInstructions] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!activeStore) return
    const ps = activeStore.paymentSettings || {}
    setCodEnabled(ps.codEnabled !== false)
    setEasypaisaEnabled(Boolean(ps.easypaisaEnabled))
    setEasypaisaAccountName(ps.easypaisaAccountName || '')
    setEasypaisaAccountNumber(ps.easypaisaAccountNumber || '')
    setEasypaisaInstructions(ps.easypaisaInstructions || 'Send the total amount to our Easypaisa account and enter your Transaction ID (TID) below.')
  }, [activeStore])

  if (!activeStore) return <div className="cz-card">Please create a store first.</div>

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const res = await fetch(`/api/stores/${activeStore._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: auth.token },
      body: JSON.stringify({
        paymentSettings: {
          codEnabled,
          easypaisaEnabled,
          easypaisaAccountName,
          easypaisaAccountNumber,
          easypaisaInstructions
        }
      })
    })
    const data = await res.json()
    setSaving(false)
    if (res.ok) {
      await refreshStores()
      dispatch({ type: 'NOTIFY', payload: { success: 'Payment settings saved!' } })
    } else {
      dispatch({ type: 'NOTIFY', payload: { error: data.err || 'Failed to save.' } })
    }
  }

  return (
    <div style={{ maxWidth: 680 }}>
      <h2 className="font-weight-bold mb-1">Payment Methods</h2>
      <p className="text-muted mb-4">Configure Cash on Delivery (COD) and manual Easypaisa payments for {activeStore.name}.</p>

      <form onSubmit={handleSave} className="cz-card">
        <div className="mb-4 pb-3 border-bottom">
          <div className="custom-control custom-switch">
            <input type="checkbox" className="custom-control-input" id="codSwitch" checked={codEnabled} onChange={e => setCodEnabled(e.target.checked)} />
            <label className="custom-control-label font-weight-bold" htmlFor="codSwitch">Cash on Delivery (COD)</label>
          </div>
          <small className="text-muted d-block mt-1">Customers pay in cash when their order is delivered.</small>
        </div>

        <div className="mb-3">
          <div className="custom-control custom-switch mb-3">
            <input type="checkbox" className="custom-control-input" id="epSwitch" checked={easypaisaEnabled} onChange={e => setEasypaisaEnabled(e.target.checked)} />
            <label className="custom-control-label font-weight-bold" htmlFor="epSwitch">Easypaisa (Manual Verification)</label>
          </div>

          {easypaisaEnabled && (
            <div className="p-3 bg-light rounded">
              <div className="form-group">
                <label className="small font-weight-medium">Easypaisa Account Title</label>
                <input type="text" className="form-control" placeholder="e.g. Ali Khan" value={easypaisaAccountName} onChange={e => setEasypaisaAccountName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="small font-weight-medium">Easypaisa Account / Mobile Number</label>
                <input type="text" className="form-control" placeholder="03XX-XXXXXXX" value={easypaisaAccountNumber} onChange={e => setEasypaisaAccountNumber(e.target.value)} required />
              </div>
              <div className="form-group mb-0">
                <label className="small font-weight-medium">Customer Instructions</label>
                <textarea className="form-control" rows={2} value={easypaisaInstructions} onChange={e => setEasypaisaInstructions(e.target.value)} />
              </div>
            </div>
          )}
        </div>

        <button type="submit" className="cz-btn-primary mt-2" disabled={saving}>
          {saving ? 'Saving...' : 'Save Payment Settings'}
        </button>
      </form>
    </div>
  )
}

export default function PaymentsPage() {
  return (
    <>
      <Head><title>Payments — Commerza</title></Head>
      <DashboardLayout>{({ activeStore, refreshStores }) => <PaymentsContent activeStore={activeStore} refreshStores={refreshStores} />}</DashboardLayout>
    </>
  )
}
