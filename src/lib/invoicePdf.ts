import { jsPDF } from 'jspdf'
import type { Bill, Shop } from '../types'
import { billTotals, itemAmounts } from './calc'
import { amountInWords, formatDate, plainMoney, weight } from './format'

type RGB = [number, number, number]

const INK: RGB = [42, 26, 24]
const INK_SOFT: RGB = [74, 55, 51]
const MUTED: RGB = [122, 101, 95]
const LINE: RGB = [220, 207, 192]
const CREAM: RGB = [238, 228, 218]
const WINE: RGB = [77, 14, 19]
const GOLD: RGB = [200, 164, 159]
const GOLD_SOFT: RGB = [216, 196, 172]
const PAPER: RGB = [238, 228, 218]

const PAGE_W = 595.28
const PAGE_H = 841.89
const MARGIN = 40
const RIGHT = PAGE_W - MARGIN
const BOTTOM = 760

const COLS = [
  { label: '#', w: 20, align: 'left' as const },
  { label: 'Description', w: 240, align: 'left' as const },
  { label: 'Purity', w: 40, align: 'center' as const },
  { label: 'Weight g', w: 42, align: 'right' as const },
  { label: 'Rate/g', w: 48, align: 'right' as const },
  { label: 'Making', w: 55, align: 'right' as const },
  { label: 'Amount', w: 70, align: 'right' as const },
]

function colX(index: number): number {
  let x = MARGIN
  for (let i = 0; i < index; i++) x += COLS[i].w
  return x
}

function cellText(
  doc: jsPDF,
  text: string,
  index: number,
  y: number,
  size = 8,
  bold = false,
  color: RGB = INK,
) {
  const col = COLS[index]
  doc.setFont('helvetica', bold ? 'bold' : 'normal')
  doc.setFontSize(size)
  doc.setTextColor(color[0], color[1], color[2])
  const x =
    col.align === 'right' ? colX(index) + col.w - 5 : col.align === 'center' ? colX(index) + col.w / 2 : colX(index) + 5
  doc.text(text, x, y, { align: col.align })
}

function drawTableHead(doc: jsPDF, y: number): number {
  const h = 22
  doc.setFillColor(PAPER[0], PAPER[1], PAPER[2])
  doc.rect(MARGIN, y, RIGHT - MARGIN, h, 'F')
  doc.setDrawColor(GOLD[0], GOLD[1], GOLD[2])
  doc.setLineWidth(0.8)
  doc.line(MARGIN, y + h, RIGHT, y + h)
  COLS.forEach((_, i) => cellText(doc, COLS[i].label.toUpperCase(), i, y + 14, 6.6, true, INK_SOFT))
  return y + h
}

function drawPageHeader(doc: jsPDF, y: number, label: string) {
  doc.setFont('times', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(INK[0], INK[1], INK[2])
  doc.text(label, MARGIN, y)
  doc.setDrawColor(LINE[0], LINE[1], LINE[2])
  doc.setLineWidth(0.6)
  doc.line(MARGIN, y + 8, RIGHT, y + 8)
}

export function buildBillPdf(bill: Bill, shop: Shop): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const totals = billTotals(bill)

  // ---- header band ----
  doc.setFillColor(WINE[0], WINE[1], WINE[2])
  doc.rect(0, 0, PAGE_W, 112, 'F')
  doc.setFillColor(GOLD[0], GOLD[1], GOLD[2])
  doc.rect(0, 112, PAGE_W, 2.5, 'F')

  doc.setFont('times', 'bold')
  doc.setFontSize(21)
  doc.setTextColor(CREAM[0], CREAM[1], CREAM[2])
  doc.text(shop.name || 'Jewellery', MARGIN, 46)

  if (shop.tagline) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.4)
    doc.setTextColor(GOLD_SOFT[0], GOLD_SOFT[1], GOLD_SOFT[2])
    doc.setCharSpace(1.1)
    doc.text(shop.tagline.toUpperCase(), MARGIN, 62)
    doc.setCharSpace(0)
  }

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.6)
  doc.setTextColor(206, 198, 187)
  const addrLines = doc.splitTextToSize(shop.address || '', 290) as string[]
  addrLines.slice(0, 2).forEach((line, i) => doc.text(line, MARGIN, 82 + i * 10))

  const contact = [shop.phone, shop.gstin ? `GSTIN: ${shop.gstin}` : ''].filter(Boolean).join('   |   ')
  doc.setFontSize(7.2)
  doc.text(contact, MARGIN, 104)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(GOLD[0], GOLD[1], GOLD[2])
  doc.setCharSpace(2)
  doc.text('TAX INVOICE', RIGHT - 2, 40, { align: 'right' })
  doc.setCharSpace(0)

  // ---- bill meta ----
  let y = 148
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.6)
  doc.setCharSpace(1.5)
  doc.setTextColor(GOLD[0], GOLD[1], GOLD[2])
  doc.text('BILLED TO', MARGIN, y)
  doc.text('INVOICE DETAILS', RIGHT, y, { align: 'right' })
  doc.setCharSpace(0)

  doc.setFont('times', 'bold')
  doc.setFontSize(12.5)
  doc.setTextColor(INK[0], INK[1], INK[2])
  doc.text(bill.customer.name || 'Customer', MARGIN, y + 17)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.4)
  doc.setTextColor(INK_SOFT[0], INK_SOFT[1], INK_SOFT[2])
  let leftY = y + 31
  if (bill.customer.phone) {
    doc.text(bill.customer.phone, MARGIN, leftY)
    leftY += 12
  }

  const meta: [string, string][] = [
    ['Invoice no.', bill.number],
    ['Date', formatDate(bill.date)],
    ['Payment', bill.paymentMode],
    ['Gold rate', `${plainMoney(bill.goldRate)} /g`],
  ]
  let rightY = y + 16
  meta.forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.2)
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2])
    doc.text(label.toUpperCase(), 400, rightY)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.6)
    doc.setTextColor(INK[0], INK[1], INK[2])
    doc.text(value, RIGHT, rightY, { align: 'right' })
    rightY += 14
  })

  // ---- items table ----
  y = Math.max(leftY + 10, rightY + 6, 232)
  y = drawTableHead(doc, y)

  bill.items.forEach((item, index) => {
    const a = itemAmounts(item)
    const descLines = doc.splitTextToSize(item.description || 'Item', COLS[1].w - 10) as string[]
    const showPercent = item.makingType === 'percent' && item.making > 0
    const lineCount = descLines.length + (showPercent ? 1 : 0)
    const rowH = Math.max(26, lineCount * 9.5 + 14)

    if (y + rowH > BOTTOM) {
      doc.addPage()
      drawPageHeader(doc, 60, `Invoice ${bill.number} (continued)`)
      y = drawTableHead(doc, 78)
    }

    const firstBaseline = y + 14
    cellText(doc, String(index + 1), 0, firstBaseline, 8, false, MUTED)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.4)
    doc.setTextColor(INK[0], INK[1], INK[2])
    descLines.forEach((line, i) => doc.text(line, colX(1) + 5, firstBaseline + i * 9.5))
    if (showPercent) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6.8)
      doc.setTextColor(MUTED[0], MUTED[1], MUTED[2])
      doc.text(`Making ${item.making}% of metal`, colX(1) + 5, firstBaseline + descLines.length * 9.5)
    }

    cellText(doc, item.purity || '-', 2, firstBaseline, 8, false, INK_SOFT)
    cellText(doc, weight(item.netWeight), 3, firstBaseline, 8, false, INK_SOFT)
    cellText(doc, plainMoney(item.rate), 4, firstBaseline, 8, false, INK_SOFT)
    cellText(doc, plainMoney(a.making), 5, firstBaseline, 8, false, INK_SOFT)
    cellText(doc, plainMoney(a.total), 6, firstBaseline, 8.2, true, INK)

    y += rowH
    doc.setDrawColor(LINE[0], LINE[1], LINE[2])
    doc.setLineWidth(0.5)
    doc.line(MARGIN, y, RIGHT, y)
  })

  // ---- totals ----
  if (y > 660) {
    doc.addPage()
    drawPageHeader(doc, 60, `Invoice ${bill.number} (continued)`)
    y = 80
  }

  const boxX = 330
  const boxW = RIGHT - boxX
  let ty = y + 20

  const rows: [string, string, boolean?][] = [['Metal value', plainMoney(totals.metal)]]
  rows.push(['Making charges', plainMoney(totals.making)])
  rows.push(['Subtotal', plainMoney(totals.subtotal)])
  if (totals.billDiscount > 0) rows.push(['Bill discount', `- ${plainMoney(totals.billDiscount)}`])
  rows.push(['Taxable value', plainMoney(totals.taxable)])

  rows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.2)
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2])
    doc.text(label, boxX, ty)
    doc.setTextColor(INK_SOFT[0], INK_SOFT[1], INK_SOFT[2])
    doc.text(value, RIGHT, ty, { align: 'right' })
    ty += 14
  })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.2)
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2])
  doc.text(`GST @ ${bill.taxRate}%`, boxX, ty)
  doc.setTextColor(INK_SOFT[0], INK_SOFT[1], INK_SOFT[2])
  doc.text(plainMoney(totals.tax), RIGHT, ty, { align: 'right' })
  ty += 12

  doc.setDrawColor(GOLD[0], GOLD[1], GOLD[2])
  doc.setLineWidth(0.9)
  doc.line(boxX, ty, RIGHT, ty)
  ty += 18

  doc.setFillColor(PAPER[0], PAPER[1], PAPER[2])
  doc.rect(boxX - 10, ty - 12, boxW + 10, 26, 'F')
  doc.setFont('times', 'bold')
  doc.setFontSize(12.5)
  doc.setTextColor(INK[0], INK[1], INK[2])
  doc.text('TOTAL', boxX, ty + 6)
  doc.text(`Rs. ${plainMoney(totals.total)}`, RIGHT, ty + 6, { align: 'right' })
  ty += 32

  const paidRows: [string, string][] = [
    ['Amount paid', plainMoney(bill.amountPaid)],
    ['Balance due', plainMoney(totals.balance)],
  ]
  paidRows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.2)
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2])
    doc.text(label, boxX, ty)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(INK[0], INK[1], INK[2])
    doc.text(value, RIGHT, ty, { align: 'right' })
    ty += 14
  })

  // ---- amount in words + notes ----
  const wordsX = MARGIN
  const wordsY = y + 20
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.6)
  doc.setCharSpace(1.5)
  doc.setTextColor(GOLD[0], GOLD[1], GOLD[2])
  doc.text('AMOUNT IN WORDS', wordsX, wordsY)
  doc.setCharSpace(0)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.4)
  doc.setTextColor(INK[0], INK[1], INK[2])
  const words = doc.splitTextToSize(amountInWords(totals.total), 255) as string[]
  words.slice(0, 3).forEach((line, i) => doc.text(line, wordsX, wordsY + 15 + i * 11))

  let noteY = wordsY + 15 + Math.min(words.length, 3) * 11 + 10
  if (bill.notes) {
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(8)
    doc.setTextColor(INK_SOFT[0], INK_SOFT[1], INK_SOFT[2])
    const noteLines = doc.splitTextToSize(bill.notes, 255) as string[]
    noteLines.slice(0, 3).forEach((line) => {
      doc.text(line, wordsX, noteY)
      noteY += 10
    })
  }

  // ---- footer ----
  const footerY = Math.max(ty + 24, noteY + 20, 730)
  doc.setDrawColor(LINE[0], LINE[1], LINE[2])
  doc.setLineWidth(0.6)
  doc.line(MARGIN, footerY, RIGHT, footerY)

  if (shop.terms) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(6.8)
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2])
    const terms = doc.splitTextToSize(shop.terms, RIGHT - MARGIN - 150) as string[]
    terms.slice(0, 3).forEach((line, i) => doc.text(line, MARGIN, footerY + 12 + i * 9))
  }

  doc.setFont('times', 'italic')
  doc.setFontSize(9.5)
  doc.setTextColor(WINE[0], WINE[1], WINE[2])
  doc.text('Thank you for your visit.', RIGHT, footerY + 12, { align: 'right' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6.4)
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2])
  doc.text('This is a computer generated invoice.', RIGHT, PAGE_H - 28, { align: 'right' })

  return doc
}

export function billFileName(bill: Bill, shop: Shop): string {
  const safe = (s: string) => s.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')
  const who = safe(bill.customer.name) || 'customer'
  return `${safe(shop.billPrefix || 'bill')}-${safe(bill.number)}-${who}.pdf`
}

export function downloadBillPdf(bill: Bill, shop: Shop): string {
  const name = billFileName(bill, shop)
  buildBillPdf(bill, shop).save(name)
  return name
}

export function openBillPdf(bill: Bill, shop: Shop): void {
  const url = buildBillPdf(bill, shop).output('bloburl')
  window.open(url, '_blank')
}
