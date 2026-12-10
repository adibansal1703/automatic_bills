import type { Bill, BillItem, MakingType, PaymentMode } from '../types'
import { num, today } from './format'

export interface DraftItem {
  id: string
  description: string
  purity: string
  netWeight: string
  rate: string
  making: string
  makingType: MakingType
}

export interface Draft {
  number: string
  date: string
  customerName: string
  customerPhone: string
  items: DraftItem[]
  billDiscount: string
  taxRate: string
  amountPaid: string
  paymentMode: PaymentMode
  goldRate: string
  notes: string
}

export const newItem = (goldRate: number): DraftItem => ({
  id: Math.random().toString(36).slice(2, 10),
  description: '',
  purity: '22K',
  netWeight: '',
  rate: String(goldRate || ''),
  making: '',
  makingType: 'amount',
})

export function emptyDraft(prefix: string, goldRate: number, taxRate: number): Draft {
  return {
    number: prefix,
    date: today(),
    customerName: '',
    customerPhone: '',
    items: [newItem(goldRate)],
    billDiscount: '0',
    taxRate: String(taxRate),
    amountPaid: '',
    paymentMode: 'Cash',
    goldRate: String(goldRate),
    notes: '',
  }
}

export function toBillItem(d: DraftItem): BillItem {
  return {
    description: d.description.trim(),
    purity: d.purity,
    netWeight: num(d.netWeight),
    rate: num(d.rate),
    making: num(d.making),
    makingType: d.makingType ?? 'amount',
  }
}

export function draftToBill(draft: Draft): Bill {
  const items = draft.items.map(toBillItem).filter((i) => i.netWeight > 0 || i.rate > 0)
  const amountPaid = draft.amountPaid.trim() === '' ? 0 : num(draft.amountPaid)
  return {
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `b-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    number: draft.number.trim() || 'INV-0001',
    date: draft.date || today(),
    createdAt: new Date().toISOString(),
    customer: {
      name: draft.customerName.trim(),
      phone: draft.customerPhone.trim(),
    },
    items: items.length ? items : [toBillItem(draft.items[0] ?? newItem(0))],
    billDiscount: num(draft.billDiscount),
    taxRate: num(draft.taxRate),
    amountPaid,
    paymentMode: draft.paymentMode,
    goldRate: num(draft.goldRate),
    notes: draft.notes.trim(),
  }
}

export function validateDraft(draft: Draft): string[] {
  const errors: string[] = []
  if (!draft.customerName.trim()) errors.push('Add the customer name.')
  if (draft.customerPhone.replace(/\D/g, '').length < 10) errors.push('Add a 10-digit WhatsApp number.')
  const usable = draft.items.filter((i) => num(i.netWeight) > 0 && num(i.rate) > 0)
  if (!usable.length) errors.push('Add one item with net weight and rate.')
  return errors
}
