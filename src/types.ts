export type PaymentMode = 'Cash' | 'UPI' | 'Bank Transfer'
export type MakingType = 'amount' | 'percent'

export interface BillItem {
  description: string
  purity: string
  netWeight: number
  rate: number
  making: number
  makingType: MakingType
}

export interface Bill {
  id: string
  number: string
  date: string
  createdAt: string
  customer: { name: string; phone: string }
  items: BillItem[]
  billDiscount: number
  taxRate: number
  amountPaid: number
  paymentMode: PaymentMode
  goldRate: number
  notes: string
}

export interface Shop {
  name: string
  tagline: string
  address: string
  phone: string
  gstin: string
  countryCode: string
  billPrefix: string
  taxRate: number
  goldRate: number
  terms: string
}
