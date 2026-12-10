import { useMemo, useState } from 'react'
import type { Bill, MakingType, PaymentMode, Shop } from '../types'
import type { Draft, DraftItem } from '../lib/draft'
import { draftToBill, emptyDraft, newItem, toBillItem, validateDraft } from '../lib/draft'
import { money } from '../lib/format'
import { billTotals, itemAmounts } from '../lib/calc'
import InvoicePreview from './InvoicePreview'

interface Props {
  shop: Shop
  nextNumber: string
  onCreate: (bill: Bill, send: boolean) => void
  onDownload: (bill: Bill) => void
  onWhatsApp: (bill: Bill) => void
  onGoBills: () => void
}

const PURITIES = ['24K', '22K', '18K', '14K', 'Silver 925']

export default function BillForm({ shop, nextNumber, onCreate, onDownload, onWhatsApp, onGoBills }: Props) {
  const [draft, setDraft] = useState<Draft>(() =>
    emptyDraft(nextNumber, shop.goldRate, shop.taxRate),
  )
  const [errors, setErrors] = useState<string[]>([])
  const [result, setResult] = useState<{ bill: Bill; sent: boolean } | null>(null)

  const previewBill = useMemo(() => draftToBill(draft), [draft])

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))

  const patchItem = (id: string, patch: Partial<DraftItem>) =>
    setDraft((d) => ({
      ...d,
      items: d.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))

  const addItem = () =>
    setDraft((d) => ({ ...d, items: [...d.items, newItem(Number(d.goldRate) || 0)] }))

  const removeItem = (id: string) =>
    setDraft((d) => ({
      ...d,
      items: d.items.length > 1 ? d.items.filter((item) => item.id !== id) : d.items,
    }))

  function handleCreate(send: boolean) {
    const found = validateDraft(draft)
    if (found.length) {
      setErrors(found)
      return
    }
    setErrors([])
    const bill = draftToBill(draft)
    onCreate(bill, send)
    setResult({ bill, sent: send })
  }

  function startAnother() {
    setResult(null)
    setErrors([])
    setDraft(emptyDraft(nextNumber, shop.goldRate, shop.taxRate))
  }

  if (result) {
    const sent = result.sent && Boolean(result.bill.customer.phone)
    return (
      <section className="page">
        <div className="done-card">
          <h1>Bill {result.bill.number} created</h1>
          <p className="sub">
            {money(billTotals(result.bill).total)} · {result.bill.customer.name}
          </p>
          <ul className="done-list">
            <li>PDF saved to your downloads folder.</li>
            <li>{sent ? 'WhatsApp opened with the bill message for the customer.' : 'WhatsApp was not opened.'}</li>
            {sent && <li>Attach the downloaded PDF in WhatsApp, then press send.</li>}
          </ul>
          <div className="done-actions">
            <button className="btn btn-primary" onClick={() => onDownload(result.bill)}>
              Download PDF again
            </button>
            <button className="btn btn-ghost" onClick={() => onWhatsApp(result.bill)}>
              Open WhatsApp again
            </button>
            <button className="btn btn-ghost" onClick={startAnother}>
              New bill
            </button>
            <button className="btn btn-ghost" onClick={onGoBills}>
              All bills
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Create a bill</h1>
        </div>
        <div className="head-total">
          <span>Bill total</span>
          <strong>{money(billTotals(previewBill).total)}</strong>
        </div>
      </div>

      <div className="builder">
        <div className="builder-form">
          <fieldset className="card">
            <legend>Customer</legend>
            <div className="fields">
              <label className="field span-2">
                <span>Customer name</span>
                <input
                  value={draft.customerName}
                  onChange={(e) => set('customerName', e.target.value)}
                  placeholder="e.g. Meera Raghavan"
                />
              </label>
              <label className="field">
                <span>WhatsApp number</span>
                <input
                  value={draft.customerPhone}
                  onChange={(e) => set('customerPhone', e.target.value)}
                  placeholder="98450 12345"
                  inputMode="tel"
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="card">
            <legend>Bill details</legend>
            <div className="fields">
              <label className="field">
                <span>Bill no.</span>
                <input value={draft.number} onChange={(e) => set('number', e.target.value)} />
              </label>
              <label className="field">
                <span>Date</span>
                <input type="date" value={draft.date} onChange={(e) => set('date', e.target.value)} />
              </label>
              <label className="field">
                <span>Payment mode</span>
                <select
                  value={draft.paymentMode}
                  onChange={(e) => set('paymentMode', e.target.value as PaymentMode)}
                >
                  {['Cash', 'UPI', 'Bank Transfer'].map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Gold rate (₹ / g)</span>
                <input
                  value={draft.goldRate}
                  onChange={(e) => set('goldRate', e.target.value)}
                  inputMode="decimal"
                />
              </label>
            </div>
          </fieldset>

          <div className="items-block">
            {draft.items.map((item, index) => (
              <fieldset className="card item-card" key={item.id}>
                <div className="item-head">
                  <legend>Item {index + 1}</legend>
                  <div className="item-head-right">
                    <strong>{money(itemAmounts(toBillItem(item)).total)}</strong>
                    {draft.items.length > 1 && (
                      <button className="link-btn" onClick={() => removeItem(item.id)} type="button">
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                <div className="fields">
                  <label className="field span-all">
                    <span>Description</span>
                    <input
                      value={item.description}
                      onChange={(e) => patchItem(item.id, { description: e.target.value })}
                      placeholder="Gold necklace, 22K"
                    />
                  </label>
                  <label className="field">
                    <span>Purity</span>
                    <select
                      value={item.purity}
                      onChange={(e) => patchItem(item.id, { purity: e.target.value })}
                    >
                      {PURITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>Weight (g)</span>
                    <input
                      value={item.netWeight}
                      onChange={(e) => patchItem(item.id, { netWeight: e.target.value })}
                      inputMode="decimal"
                      placeholder="0.000"
                    />
                  </label>
                  <label className="field">
                    <span>Rate (₹ / g)</span>
                    <input
                      value={item.rate}
                      onChange={(e) => patchItem(item.id, { rate: e.target.value })}
                      inputMode="decimal"
                    />
                  </label>
                  <label className="field">
                    <span>Making type</span>
                    <select
                      value={item.makingType}
                      onChange={(e) =>
                        patchItem(item.id, { makingType: e.target.value as MakingType })
                      }
                    >
                      <option value="amount">Amount (₹)</option>
                      <option value="percent">Percent (%)</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>{item.makingType === 'percent' ? 'Making (%)' : 'Making charge (₹)'}</span>
                    <input
                      value={item.making}
                      onChange={(e) => patchItem(item.id, { making: e.target.value })}
                      inputMode="decimal"
                      placeholder={item.makingType === 'percent' ? '0' : '0.00'}
                    />
                  </label>
                </div>
              </fieldset>
            ))}
            <button className="btn btn-dashed" type="button" onClick={addItem}>
              + Add another item
            </button>
          </div>

          <fieldset className="card">
            <legend>Charges</legend>
            <div className="fields">
              <label className="field">
                <span>Bill discount (₹)</span>
                <input
                  value={draft.billDiscount}
                  onChange={(e) => set('billDiscount', e.target.value)}
                  inputMode="decimal"
                />
              </label>
              <label className="field">
                <span>GST (%)</span>
                <input
                  value={draft.taxRate}
                  onChange={(e) => set('taxRate', e.target.value)}
                  inputMode="decimal"
                />
              </label>
              <label className="field">
                <span>Amount paid (₹)</span>
                <input
                  value={draft.amountPaid}
                  onChange={(e) => set('amountPaid', e.target.value)}
                  inputMode="decimal"
                  placeholder="0.00"
                />
              </label>
              <label className="field span-all">
                <span>Note on bill (optional)</span>
                <textarea
                  rows={2}
                  value={draft.notes}
                  onChange={(e) => set('notes', e.target.value)}
                  placeholder="Hallmark certificate enclosed."
                />
              </label>
            </div>
          </fieldset>

          {errors.length > 0 && (
            <div className="alert">
              {errors.map((error) => (
                <p key={error}>{error}</p>
              ))}
            </div>
          )}

          <div className="actions">
            <button className="btn btn-primary" type="button" onClick={() => handleCreate(true)}>
              Create bill &amp; send on WhatsApp
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => handleCreate(false)}>
              Create &amp; download only
            </button>
          </div>
        </div>

        <aside className="builder-preview">
          <p className="preview-label">Preview</p>
          <InvoicePreview bill={previewBill} shop={shop} />
        </aside>
      </div>
    </section>
  )
}
