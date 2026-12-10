import type { Bill, Shop } from '../types'

const BILLS_KEY = 'jewelflow.bills.v1'
const SHOP_KEY = 'jewelflow.shop.v1'

export const defaultShop: Shop = {
  name: 'Aurelia Jewels',
  tagline: 'Fine gold, diamond & silver jewellery',
  address: '12, MG Road, Bengaluru 560001',
  phone: '+91 98450 12345',
  gstin: '29ABCDE1234F1Z5',
  countryCode: '91',
  billPrefix: 'AJ',
  taxRate: 3,
  goldRate: 7250,
  terms:
    'Hallmark charges included. Goods once sold are exchanged only within 7 days with the original invoice. Making charges are not refundable.',
}

export function loadBills(): Bill[] {
  try {
    const raw = localStorage.getItem(BILLS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Bill[]) : []
  } catch {
    return []
  }
}

export function saveBill(bill: Bill): Bill[] {
  const all = loadBills().filter((b) => b.id !== bill.id)
  const next = [bill, ...all]
  localStorage.setItem(BILLS_KEY, JSON.stringify(next))
  return next
}

export function removeBill(id: string): Bill[] {
  const next = loadBills().filter((b) => b.id !== id)
  localStorage.setItem(BILLS_KEY, JSON.stringify(next))
  return next
}

export function loadShop(): Shop {
  try {
    const raw = localStorage.getItem(SHOP_KEY)
    if (!raw) return defaultShop
    return { ...defaultShop, ...(JSON.parse(raw) as Partial<Shop>) }
  } catch {
    return defaultShop
  }
}

export function saveShop(shop: Shop): void {
  localStorage.setItem(SHOP_KEY, JSON.stringify(shop))
}

export function nextBillNumber(bills: Bill[], prefix: string): string {
  const max = bills.reduce((m, b) => {
    const match = b.number.match(/(\d+)\s*$/)
    return match ? Math.max(m, parseInt(match[1], 10)) : m
  }, 0)
  return `${prefix}-${String(max + 1).padStart(4, '0')}`
}
