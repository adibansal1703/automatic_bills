import { useState } from 'react'
import type { Bill, Shop } from './types'
import { loadBills, loadShop, nextBillNumber, removeBill, saveBill, saveShop } from './lib/storage'
import { downloadBillPdf } from './lib/invoicePdf'
import { billMessage, whatsappLink } from './lib/whatsapp'
import BillsPage from './components/BillsPage'
import BillForm from './components/BillForm'
import BillDetail from './components/BillDetail'
import SettingsModal from './components/SettingsModal'

type View = { name: 'bills' } | { name: 'new' } | { name: 'detail'; id: string }

export default function App() {
  const [shop, setShop] = useState<Shop>(loadShop)
  const [bills, setBills] = useState<Bill[]>(loadBills)
  const [view, setView] = useState<View>({ name: 'bills' })
  const [settingsOpen, setSettingsOpen] = useState(false)

  const activeBill = view.name === 'detail' ? bills.find((b) => b.id === view.id) : undefined

  function sendWhatsApp(bill: Bill) {
    if (!bill.customer.phone) {
      window.alert('This bill has no customer phone number.')
      return
    }
    window.open(whatsappLink(bill.customer.phone, billMessage(bill, shop), shop.countryCode), '_blank')
  }

  function download(bill: Bill) {
    downloadBillPdf(bill, shop)
  }

  function createBill(bill: Bill, send: boolean) {
    setBills(saveBill(bill))
    // Open WhatsApp first: navigating away can cancel the PDF download.
    if (send) sendWhatsApp(bill)
    downloadBillPdf(bill, shop)
  }

  function deleteBill(id: string) {
    setBills(removeBill(id))
    setView({ name: 'bills' })
  }

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => setView({ name: 'bills' })}>
          <span className="brand-text">
            <strong>{shop.name}</strong>
            <small>Billing</small>
          </span>
        </button>

        <nav className="nav">
          <button
            className={view.name === 'bills' || view.name === 'detail' ? 'nav-link active' : 'nav-link'}
            onClick={() => setView({ name: 'bills' })}
          >
            Bills
          </button>
          <button
            className={view.name === 'new' ? 'nav-link active' : 'nav-link'}
            onClick={() => setView({ name: 'new' })}
          >
            New bill
          </button>
          <button className="nav-link nav-link-ghost" onClick={() => setSettingsOpen(true)}>
            Shop details
          </button>
        </nav>
      </header>

      <main>
        {view.name === 'bills' && (
          <BillsPage
            bills={bills}
            shop={shop}
            onNew={() => setView({ name: 'new' })}
            onOpen={(id) => setView({ name: 'detail', id })}
            onDownload={download}
            onWhatsApp={sendWhatsApp}
          />
        )}

        {view.name === 'new' && (
          <BillForm
            shop={shop}
            nextNumber={nextBillNumber(bills, shop.billPrefix)}
            onCreate={createBill}
            onDownload={download}
            onWhatsApp={sendWhatsApp}
            onGoBills={() => setView({ name: 'bills' })}
          />
        )}

        {view.name === 'detail' &&
          (activeBill ? (
            <BillDetail
              bill={activeBill}
              shop={shop}
              onBack={() => setView({ name: 'bills' })}
              onDownload={download}
              onWhatsApp={sendWhatsApp}
              onDelete={deleteBill}
            />
          ) : (
            <section className="page">
              <div className="empty">
                <h2>Bill not found</h2>
                <button className="btn btn-primary" onClick={() => setView({ name: 'bills' })}>
                  Back to bills
                </button>
              </div>
            </section>
          ))}
      </main>

      <footer className="foot">
        <span>
          {shop.name} · {shop.phone}
        </span>
        <span>Bills are stored in this browser.</span>
      </footer>

      {settingsOpen && (
        <SettingsModal
          shop={shop}
          onClose={() => setSettingsOpen(false)}
          onSave={(next) => {
            saveShop(next)
            setShop(next)
          }}
        />
      )}
    </div>
  )
}
