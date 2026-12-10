const inr = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const inrWhole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const wt = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
})

export const num = (v: string | number): number => {
  const n = typeof v === 'number' ? v : parseFloat(v)
  return Number.isFinite(n) ? n : 0
}

export const money = (n: number): string => `₹${inr.format(Number.isFinite(n) ? n : 0)}`
export const plainMoney = (n: number): string => inr.format(Number.isFinite(n) ? n : 0)
export const moneyShort = (n: number): string => `₹${inrWhole.format(Number.isFinite(n) ? n : 0)}`
export const weight = (n: number): string => wt.format(Number.isFinite(n) ? n : 0)
export const digitsOnly = (s: string): string => s.replace(/\D/g, '')

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export const today = (): string => {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
]
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function two(n: number): string {
  if (n < 20) return ONES[n]
  const t = TENS[Math.floor(n / 10)]
  const o = ONES[n % 10]
  return o ? `${t} ${o}` : t
}

function three(n: number): string {
  const h = Math.floor(n / 100)
  const rest = n % 100
  if (!h) return two(rest)
  return rest ? `${ONES[h]} Hundred ${two(rest)}` : `${ONES[h]} Hundred`
}

export function amountInWords(value: number): string {
  const rupees = Math.floor(Math.abs(value))
  const paise = Math.round((Math.abs(value) - rupees) * 100)
  const parts: string[] = []

  const crore = Math.floor(rupees / 10000000)
  const lakh = Math.floor((rupees % 10000000) / 100000)
  const thousand = Math.floor((rupees % 100000) / 1000)
  const rest = rupees % 1000

  if (crore) parts.push(`${three(crore)} Crore`)
  if (lakh) parts.push(`${three(lakh)} Lakh`)
  if (thousand) parts.push(`${three(thousand)} Thousand`)
  if (rest) parts.push(three(rest))

  const rupeeWords = parts.length ? parts.join(' ') : 'Zero'
  const head = `Rupees ${rupeeWords}`
  if (paise > 0) return `${head} and Paise ${two(paise)} Only`
  return `${head} Only`
}
