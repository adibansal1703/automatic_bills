import { useState } from 'react'
import type { Shop } from '../types'

interface Props {
  shop: Shop
  onClose: () => void
  onSave: (shop: Shop) => void
}

export default function SettingsModal({ shop, onClose, onSave }: Props) {
  const [form, setForm] = useState<Shop>(shop)

  const set = <K extends keyof Shop>(key: K, value: Shop[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Shop details</h2>
          <button className="icon-btn" onClick={onClose}>
            Close
          </button>
        </div>
        <p className="sub">These details print on every invoice.</p>

        <div className="fields">
          <label className="field">
            <span>Shop name</span>
            <input value={form.name} onChange={(e) => set('name', e.target.value)} />
          </label>
          <label className="field">
            <span>Tagline</span>
            <input value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
          </label>
          <label className="field span-all">
            <span>Address</span>
            <input value={form.address} onChange={(e) => set('address', e.target.value)} />
          </label>
          <label className="field">
            <span>Phone</span>
            <input value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </label>
          <label className="field">
            <span>GSTIN</span>
            <input value={form.gstin} onChange={(e) => set('gstin', e.target.value)} />
          </label>
          <label className="field">
            <span>Bill prefix</span>
            <input value={form.billPrefix} onChange={(e) => set('billPrefix', e.target.value)} />
          </label>
          <label className="field">
            <span>Country code</span>
            <input
              value={form.countryCode}
              onChange={(e) => set('countryCode', e.target.value)}
              inputMode="numeric"
            />
          </label>
          <label className="field">
            <span>Default GST (%)</span>
            <input
              value={String(form.taxRate)}
              onChange={(e) => set('taxRate', Number(e.target.value) || 0)}
              inputMode="decimal"
            />
          </label>
          <label className="field">
            <span>Default gold rate (₹ / g)</span>
            <input
              value={String(form.goldRate)}
              onChange={(e) => set('goldRate', Number(e.target.value) || 0)}
              inputMode="decimal"
            />
          </label>
          <label className="field span-all">
            <span>Terms on invoice</span>
            <textarea rows={3} value={form.terms} onChange={(e) => set('terms', e.target.value)} />
          </label>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              onSave(form)
              onClose()
            }}
          >
            Save details
          </button>
        </div>
      </div>
    </div>
  )
}
