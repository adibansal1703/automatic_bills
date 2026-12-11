import type { Bill, Shop } from '../types'
import { billStatus, billTotals } from '../lib/calc'
import { formatDate, money } from '../lib/format'
import InvoicePreview from './InvoicePreview'

interface Props {
  bill: Bill
  shop: Shop
  onBack: () => void
  onDownload: (bill: Bill) => void
  onWhatsApp: (bill: Bill) => void
  onDelete: (id: string) => void
}

export default function BillDetail({ bill, shop, onBack, onDownload, onWhatsApp, onDelete }: Props) {
  const totals = billTotals(bill)
  const status = billStatus(bill)

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <button className="link-btn back" onClick={onBack}>
            ← All bills
          </button>
          <h1>{bill.number || 'Bill'}</h1>
          <p className="sub">
            {bill.customer.name} · {formatDate(bill.date)} · {money(totals.total)}{' '}
            <span className={`pill pill-${status.toLowerCase()}`}>{status}</span>
          </p>
        </div>
        <div className="detail-actions">
          <button className="btn btn-primary" onClick={() => onWhatsApp(bill)}>
            Send on WhatsApp
          </button>
          <button className="btn btn-ghost" onClick={() => onDownload(bill)}>
            Download PDF
          </button>
          <button
            className="btn btn-danger"
            onClick={() => {
              if (
                window.confirm(
                  `Delete ${bill.number ? `bill ${bill.number}` : 'this bill'}? This cannot be undone.`,
                )
              )
                onDelete(bill.id)
            }}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="detail-sheet">
        <InvoicePreview bill={bill} shop={shop} />
      </div>
    </section>
  )
}
