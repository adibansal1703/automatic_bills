import type { Bill, Shop } from '../types'
import { billTotals, itemAmounts } from './calc'
import { digitsOnly, formatDate, money } from './format'

export function whatsappLink(phone: string, message: string, countryCode = '91'): string {
  let digits = digitsOnly(phone)
  const cc = digitsOnly(countryCode) || '91'
  if (digits.length === 10) digits = cc + digits
  else if (digits.length === 11 && digits.startsWith('0')) digits = cc + digits.slice(1)
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export function billMessage(bill: Bill, shop: Shop): string {
  const totals = billTotals(bill)
  const name = bill.customer.name.trim() || 'there'
  const lines: string[] = [
    `Hello ${name},`,
    `Thank you for shopping at ${shop.name}.`,
    '',
    ...(bill.number ? [`*Invoice ${bill.number}*`] : []),
    `Date: ${formatDate(bill.date)}`,
    ...bill.items.map((i) => `• ${i.description || 'Item'} - ${money(itemAmounts(i).total)}`),
    '',
    `Total: *${money(totals.total)}*`,
  ]

  if (totals.balance > 0.01) {
    lines.push(`Paid: ${money(bill.amountPaid)}`)
    lines.push(`Balance due: ${money(totals.balance)}`)
  } else {
    lines.push('Payment: Paid in full. Thank you.')
  }

  lines.push('', 'Your invoice PDF is ready. Please keep it for your records.')
  if (shop.phone) lines.push('', `${shop.name} | ${shop.phone}`)
  return lines.join('\n')
}
