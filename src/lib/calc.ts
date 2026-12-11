import type { Bill, BillItem } from '../types'

export interface ItemAmounts {
  metal: number
  making: number
  total: number
}

export interface Totals {
  metal: number
  making: number
  subtotal: number
  billDiscount: number
  tax: number
  total: number
  balance: number
}

const r2 = (n: number) => Math.round(n * 100) / 100

export function itemAmounts(item: BillItem): ItemAmounts {
  const net = Number(item.netWeight) || 0
  const rate = Number(item.rate) || 0
  const metal = net * rate
  const entered = Number(item.making) || 0
  const making = item.makingType === 'percent' ? (metal * entered) / 100 : entered
  return {
    metal: r2(metal),
    making: r2(making),
    total: r2(metal + making),
  }
}

export function billTotals(
  bill: Pick<Bill, 'items' | 'billDiscount' | 'taxRate' | 'amountPaid'>,
): Totals {
  let metal = 0
  let making = 0
  let subtotal = 0

  for (const item of bill.items) {
    const a = itemAmounts(item)
    metal += a.metal
    making += a.making
    subtotal += a.total
  }

  // GST is charged on the item total, before any bill discount.
  const tax = (subtotal * (Number(bill.taxRate) || 0)) / 100
  const gross = subtotal + tax
  const paid = Number(bill.amountPaid) || 0
  const enteredDiscount = Number(bill.billDiscount) || 0

  // Any shortfall between the bill total and the amount paid becomes a discount.
  const shortfall = r2(gross - paid)
  const billDiscount = paid > 0 && shortfall > 0 ? shortfall : enteredDiscount
  const total = Math.max(0, r2(gross - billDiscount))

  return {
    metal: r2(metal),
    making: r2(making),
    subtotal: r2(subtotal),
    billDiscount: r2(billDiscount),
    tax: r2(tax),
    total,
    balance: r2(total - paid),
  }
}

export function billStatus(bill: Bill): 'Paid' | 'Partial' | 'Unpaid' {
  const t = billTotals(bill)
  if (t.balance <= 0.01) return 'Paid'
  if ((Number(bill.amountPaid) || 0) > 0) return 'Partial'
  return 'Unpaid'
}
