import type { Bill, Shop } from '../types'
import { billTotals, itemAmounts } from '../lib/calc'
import { amountInWords, formatDate, money, plainMoney, weight } from '../lib/format'

interface Props {
  bill: Bill
  shop: Shop
}

export default function InvoicePreview({ bill, shop }: Props) {
  const totals = billTotals(bill)

  return (
    <div className="sheet">
      <div className="sheet-bg" aria-hidden="true" />
      <header className="sheet-head">
        <div className="sheet-head-left">
          <span className="logo-mark sheet-logo" aria-hidden="true" />
          <div>
            <h2 className="sheet-shop">{shop.name || 'Jewellery'}</h2>
            {shop.address && <p className="sheet-line">{shop.address}</p>}
            {(shop.phone || shop.gstin) && (
              <p className="sheet-line">
                {shop.phone}
                {shop.phone && shop.gstin ? '  ·  ' : ''}
                {shop.gstin ? `GSTIN ${shop.gstin}` : ''}
              </p>
            )}
          </div>
        </div>
        <div className="sheet-head-right">Tax invoice</div>
      </header>

      <div className="sheet-meta">
        <div className="sheet-customer">
          <span className="sheet-lbl">Billed to</span>
          <p className="sheet-name">{bill.customer.name || 'Customer name'}</p>
          {bill.customer.phone && <p className="sheet-line">{bill.customer.phone}</p>}
        </div>
        <dl className="sheet-facts">
          {bill.number && (
            <div>
              <dt>Invoice no.</dt>
              <dd>{bill.number}</dd>
            </div>
          )}
          <div>
            <dt>Date</dt>
            <dd>{formatDate(bill.date)}</dd>
          </div>
          <div>
            <dt>Payment</dt>
            <dd>{bill.paymentMode}</dd>
          </div>
          {bill.goldRate > 0 && (
            <div>
              <dt>Gold rate</dt>
              <dd>{plainMoney(bill.goldRate)} /g</dd>
            </div>
          )}
        </dl>
      </div>

      <table className="sheet-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Description</th>
            <th>Purity</th>
            <th className="num">Weight g</th>
            <th className="num">Rate/g</th>
            <th className="num">Making</th>
            <th className="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {bill.items.map((item, index) => {
            const a = itemAmounts(item)
            return (
              <tr key={index}>
                <td className="muted">{index + 1}</td>
                <td>
                  <span className="sheet-item-name">{item.description || 'Item'}</span>
                  {item.makingType === 'percent' && item.making > 0 && (
                    <span className="sheet-item-sub">Making {item.making}% of metal</span>
                  )}
                </td>
                <td>{item.purity || '—'}</td>
                <td className="num">{weight(item.netWeight)}</td>
                <td className="num">{plainMoney(item.rate)}</td>
                <td className="num">{plainMoney(a.making)}</td>
                <td className="num strong">{plainMoney(a.total)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <div className="sheet-bottom">
        <div className="sheet-words">
          <span className="sheet-lbl">Amount in words</span>
          <p>{amountInWords(totals.total)}</p>
          {bill.notes && <p className="sheet-note">{bill.notes}</p>}
        </div>

        <div className="sheet-totals">
          <div className="row">
            <span>Metal value</span>
            <span>{plainMoney(totals.metal)}</span>
          </div>
          <div className="row">
            <span>Making charges</span>
            <span>{plainMoney(totals.making)}</span>
          </div>
          <div className="row">
            <span>Subtotal</span>
            <span>{plainMoney(totals.subtotal)}</span>
          </div>
          <div className="row">
            <span>GST @ {bill.taxRate}%</span>
            <span>{plainMoney(totals.tax)}</span>
          </div>
          {totals.billDiscount > 0 && (
            <div className="row">
              <span>Bill discount</span>
              <span>− {plainMoney(totals.billDiscount)}</span>
            </div>
          )}
          <div className="row total">
            <span>Total</span>
            <span>{money(totals.total)}</span>
          </div>
          <div className="row">
            <span>Amount paid</span>
            <span>{plainMoney(bill.amountPaid)}</span>
          </div>
          <div className="row balance">
            <span>Balance due</span>
            <span>{plainMoney(totals.balance)}</span>
          </div>
        </div>
      </div>

      <footer className="sheet-foot">
        {shop.terms && <p>{shop.terms}</p>}
        <span>Thank you for your visit.</span>
      </footer>
    </div>
  )
}
