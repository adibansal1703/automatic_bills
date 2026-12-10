import { useMemo, useState } from 'react'
import type { Bill, Shop } from '../types'
import { billStatus, billTotals } from '../lib/calc'
import { formatDate, money } from '../lib/format'

interface Props {
  bills: Bill[]
  shop: Shop
  onNew: () => void
  onOpen: (id: string) => void
  onDownload: (bill: Bill) => void
  onWhatsApp: (bill: Bill) => void
}

export default function BillsPage({ bills, shop, onNew, onOpen, onDownload, onWhatsApp }: Props) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return bills
    return bills.filter((bill) =>
      [bill.number, bill.customer.name, bill.customer.phone]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [bills, query])

  const revenue = bills.reduce((sum, bill) => sum + billTotals(bill).total, 0)
  const pending = bills.reduce((sum, bill) => sum + Math.max(0, billTotals(bill).balance), 0)

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Bills</h1>
          <p className="sub">Saved on this device.</p>
        </div>
        <button className="btn btn-primary" onClick={onNew}>
          New bill
        </button>
      </div>

      <div className="stats">
        <div className="stat">
          <span>Bills</span>
          <strong>{bills.length}</strong>
        </div>
        <div className="stat">
          <span>Total billed</span>
          <strong>{money(revenue)}</strong>
        </div>
        <div className="stat">
          <span>Balance pending</span>
          <strong>{money(pending)}</strong>
        </div>
      </div>

      {bills.length > 0 && (
        <div className="toolbar">
          <input
            className="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by bill no., name or phone"
          />
        </div>
      )}

      {bills.length === 0 ? (
        <div className="empty">
          <h2>No bills yet</h2>
          <p>Your first bill will appear here.</p>
          <button className="btn btn-primary" onClick={onNew}>
            Create a bill
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <h2>No match</h2>
          <p>Try another name, phone number or bill number.</p>
        </div>
      ) : (
        <ul className="bill-list">
          {filtered.map((bill) => {
            const totals = billTotals(bill)
            const status = billStatus(bill)
            return (
              <li className="bill-row" key={bill.id}>
                <button className="bill-main" onClick={() => onOpen(bill.id)}>
                  <span className="bill-no">{bill.number}</span>
                  <span className="bill-customer">
                    {bill.customer.name}
                    <small>
                      {bill.customer.phone} · {formatDate(bill.date)}
                    </small>
                  </span>
                  <span className="bill-amount">{money(totals.total)}</span>
                  <span className={`pill pill-${status.toLowerCase()}`}>{status}</span>
                </button>
                <div className="bill-actions">
                  <button className="icon-btn" title="Download PDF" onClick={() => onDownload(bill)}>
                    PDF
                  </button>
                  <button className="icon-btn" title="Send on WhatsApp" onClick={() => onWhatsApp(bill)}>
                    WhatsApp
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
