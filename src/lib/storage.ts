import type { Bill, Shop } from '../types'

const BILLS_KEY = 'jewelflow.bills.v1'
const SHOP_KEY = 'jewelflow.shop.v3'

export const defaultShop: Shop = {
  name: 'Kamla Gold Palace',
  address: '',
  phone: '',
  gstin: '',
  stateCode: '',
  billPrefix: '',
  taxRate: 3,
  goldRate: 7250,
  terms: '',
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
