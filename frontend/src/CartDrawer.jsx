import { useEffect, useState } from 'react'
import { Minus, Plus, Trash2, X } from 'lucide-react'
import { useCart } from './CartContext'
import { sendTelegram } from './telegram'

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '996221001311'

export default function CartDrawer({ open, onClose }) {
  const { items, updateQuantity, removeItem, clearCart, total } = useCart()
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' })
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [notification, setNotification] = useState('')
  const updateField = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }))
  const formatPrice = value => Number(value).toLocaleString('ky-KG')

  useEffect(() => {
    if (!open) return
    setForm(current => ({
      ...current,
      email: localStorage.getItem('auto-parts-profile-email') || '',
      phone: localStorage.getItem('auto-parts-profile-phone') || '',
    }))
  }, [open])

  const handleSubmit = async event => {
    event.preventDefault()
    if (localStorage.getItem('auto-parts-profile-registered') !== 'true') {
      window.dispatchEvent(new Event('auto-parts-checkout-auth-required'))
      return
    }

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.address.trim()) {
      setSubmitted(true)
      return
    }

    const productLines = items.map((item, index) =>
      `${index + 1}. ${item.name}${item.brand ? ` (${item.brand})` : ''} — ${item.quantity} шт. ? ${formatPrice(item.price)} сом = ${formatPrice(item.price * item.quantity)} сом`
    ).join('\n')

    const message = [
      'Новый заказ — Auto Parts',
      '',
      `Аты-жөнү: ${form.name}`,
      `Gmail: ${form.email}`,
      `Телефон: ${form.phone}`,
      `Дарек: ${form.address}`,
      '',
      'Товарлар:',
      productLines,
      '',
      `Жалпы сумма: ${formatPrice(total)} сом`,
    ].join('\n')

    const order = {
      id: `order-${Date.now()}`,
      customer_name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      items: items.map(item => ({ id: item.id, name: item.name, quantity: item.quantity, price: item.price })),
      total_amount: total,
      status: 'Жаңы',
      created_at: new Date().toISOString(),
    }

    try {
      const saved = JSON.parse(localStorage.getItem('auto-parts-orders')) || []
      localStorage.setItem('auto-parts-orders', JSON.stringify([order, ...saved]))
    } catch {}

    setSending(true)
    setNotification('')
    try {
      await sendTelegram({
        type: 'order',
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        items,
        total,
      })
      setNotification('Буйрутма Telegramга ийгиликтүү жөнөтүлдү.')
    } catch (error) {
      setNotification(`Telegramга жөнөтүү ишке ашкан жок: ${error.message}`)
    } finally {
      setSending(false)
    }

    try {
      await fetch(`${import.meta.env.VITE_API_URL || '/api'}/orders/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      })
    } catch {}

    clearCart()
    const url = `https://wa.me/${WHATSAPP_NUMBER.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (!open) return null

  return <div className="fixed inset-0 z-50">
    <button type="button" aria-label="Себетти жабуу" onClick={onClose} className="absolute inset-0 h-full w-full bg-black/45" />
    <aside className="absolute right-0 top-0 flex h-full w-full max-w-[470px] flex-col bg-white shadow-2xl">
      <div className="flex h-[72px] items-center justify-between border-b border-neutral-200 px-5">
        <div><p className="text-[10px] font-extrabold tracking-[2px] text-neutral-500">AUTO PARTS</p><h2 className="font-display text-2xl font-semibold uppercase">Себет</h2></div>
        <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center" aria-label="Жабуу"><X className="h-5 w-5" /></button>
      </div>

      {items.length === 0 ? <div className="grid flex-1 place-items-center px-6 text-center"><div><p className="text-sm font-bold">Себетиңиз бош</p><button type="button" onClick={onClose} className="mt-5 border-b border-ink pb-1 text-xs font-extrabold">Каталогго кайтуу</button></div></div> : <>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.map(item => <article key={item.id} className="flex gap-4 border-b border-neutral-200 py-4">
            {item.image ? <img src={item.image} alt={item.name} className="h-20 w-20 object-cover" /> : <div className="h-20 w-20 bg-neutral-100" />}
            <div className="min-w-0 flex-1"><p className="text-[9px] font-extrabold uppercase tracking-wider text-neutral-500">{item.brand}</p><h3 className="mt-1 text-xs font-bold leading-relaxed">{item.name}</h3><strong className="mt-1 block text-sm">{formatPrice(item.price)} сом</strong>
              <div className="mt-3 flex items-center justify-between"><div className="flex h-8 items-center border border-neutral-300"><button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} className="grid h-full w-8 place-items-center"><Minus className="h-3 w-3" /></button><span className="w-8 text-center text-xs font-bold">{item.quantity}</span><button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} className="grid h-full w-8 place-items-center"><Plus className="h-3 w-3" /></button></div><button type="button" onClick={() => removeItem(item.id)} className="grid h-8 w-8 place-items-center text-neutral-500" aria-label="Өчүрүү"><Trash2 className="h-4 w-4" /></button></div>
            </div>
          </article>)}
        </div>

        <div className="border-t border-neutral-200 p-5">
          <div className="mb-5 flex items-center justify-between"><span className="text-sm font-bold">Жалпы сумма</span><strong className="font-display text-2xl">{formatPrice(total)} сом</strong></div>
          <form noValidate={localStorage.getItem('auto-parts-profile-registered') !== 'true'} onSubmit={handleSubmit} className="space-y-3">
            <input name="name" value={form.name} onChange={updateField} placeholder="Аты-жөнү" className="h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink" required />
            <input type="email" name="email" value={form.email} onChange={updateField} placeholder="Gmail" className="h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink" required autoComplete="email" />
            <input type="tel" name="phone" value={form.phone} onChange={updateField} placeholder="Телефон номери" className="h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink" required autoComplete="tel" />
            <input name="address" value={form.address} onChange={updateField} placeholder="Жеткирүү дареги" className="h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink" required />
            {submitted && (!form.name || !form.email || !form.phone || !form.address) && <p className="text-[11px] text-red-600">Бардык маалыматты толтуруңуз.</p>}
            {notification && <p className={`border-l-2 px-3 py-2 text-xs ${notification.startsWith('Telegramга') ? 'border-red-600 text-red-600' : 'border-green-600 text-green-700'}`}>{notification}</p>}
            <button type="submit" disabled={sending} className="h-[52px] w-full bg-ink text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60">{sending ? 'Жөнөтүлүүдө...' : 'Заказ кылуу'}</button>
          </form>
        </div>
      </>}
    </aside>
  </div>
}
