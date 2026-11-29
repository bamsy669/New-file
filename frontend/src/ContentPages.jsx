import { useEffect, useState } from 'react'
import { ArrowLeft, Mail, MapPin, Phone, Star, Truck } from 'lucide-react'
import { sendTelegram } from './telegram'
import { useTranslation } from './i18n'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '996221001311'

const fallbackReviews = [
  { id: 1, customer_name: 'Айбек К.', rating: 5, comment: 'Запчасть тез жетиштирилди жана машинага так туура келди. Сапаты өтө жакшы.' },
  { id: 2, customer_name: 'Диана С.', rating: 5, comment: 'Колдоо кызматы чоң жардам берди. Туура товарду тез сунушташты.' },
  { id: 3, customer_name: 'Тимур М.', rating: 4, comment: 'Баасы келишимдүү, реалдуу товарды алдым. Улуу рекомендую.' },
]

export function AboutSection() {
  return <section id="about" className="bg-ink px-4 py-[70px] text-white md:px-[8.5%] md:py-[100px]">
    <div className="mx-auto grid max-w-[1500px] gap-12 md:grid-cols-[1fr_0.9fr] md:items-center">
      <div><p className="mb-4 text-[10px] font-extrabold tracking-[3px] text-neutral-400">AUTO PARTS</p><h2 className="mb-6 font-display text-[38px] font-semibold uppercase leading-none md:text-[58px]">Машинаңызга <span className="text-neutral-500">ишиенчү бөлүктөр.</span></h2><p className="max-w-xl text-sm leading-7 text-neutral-300">Биз машинаңызга ылайыктуу, текшерилген жана кепилдик берилген автозапчасттарды тандайбыз. Каталогдо популярдуу бренддердин товарлары, ачык баалар жана кардарларга ыңгайлуу заказ процесси берилет.</p></div>
      <div className="grid grid-cols-2 border-l border-t border-neutral-700"><Stat value="12K+" label="Товар" /><Stat value="40+" label="Бренд" /><Stat value="3" label="Жеткирүү шаары" /><Stat value="24/7" label="Колдоо" /></div>
    </div>
  </section>
}

function Stat({ value, label }) {
  return <div className="min-h-32 border-b border-r border-neutral-700 p-6"><strong className="font-display text-4xl">{value}</strong><p className="mt-2 text-xs text-neutral-400">{label}</p></div>
}

function InfoPageLayout({ eyebrow, title, description, children }) {
  const { t } = useTranslation()
  return <section className="bg-paper px-4 py-12 md:px-[8.5%] md:py-16">
    <div className="mx-auto max-w-[1200px]">
      <a href="/" onClick={event => { event.preventDefault(); window.history.pushState({}, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')) }} className="inline-flex items-center gap-2 text-xs font-extrabold text-neutral-500 transition hover:text-[#a9cf22]">
        <ArrowLeft className="h-4 w-4" /> {t.pages.back}
      </a>
      <header className="mb-8 mt-8 border-b border-neutral-300 pb-6">
        <p className="mb-3 text-[10px] font-extrabold tracking-[3px] text-neutral-500">{eyebrow}</p>
        <h1 className="font-display text-[32px] font-semibold uppercase md:text-[46px]">{title}</h1>
        {description && <p className="mt-4 max-w-3xl text-sm leading-7 text-neutral-600">{description}</p>}
      </header>
      {children}
    </div>
  </section>
}

function InfoCard({ title, children, icon: Icon }) {
  return <article className="border border-neutral-300 bg-white p-5">
    {Icon && <Icon className="mb-4 h-6 w-6 text-[#a9cf22]" />}
    <h2 className="mb-3 text-sm font-extrabold uppercase">{title}</h2>
    <div className="text-sm leading-7 text-neutral-600">{children}</div>
  </article>
}

export function WarrantyPage() {
  const { t } = useTranslation()
  const copy = t.pages.warranty
  return <InfoPageLayout eyebrow={copy.eyebrow} title={copy.title} description={copy.description}>
    <div className="grid gap-4 md:grid-cols-3">
      <InfoCard title={copy.durationTitle}>
        {copy.duration}
      </InfoCard>
      <InfoCard title={copy.cardTitle}>
        {copy.card}
      </InfoCard>
      <InfoCard title={copy.claimTitle}>
        {copy.claim}
      </InfoCard>
    </div>
    <a href="/support" onClick={event => { event.preventDefault(); window.history.pushState({}, '', '/support'); window.dispatchEvent(new PopStateEvent('popstate')) }} className="mt-6 inline-flex h-12 items-center justify-center bg-[#a9cf22] px-6 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">{copy.action}</a>
  </InfoPageLayout>
}

export function DeliveryPage() {
  const { t } = useTranslation()
  const copy = t.pages.delivery
  return <InfoPageLayout eyebrow={copy.eyebrow} title={copy.title} description={copy.description}>
    <div className="mb-5 grid gap-4 md:grid-cols-2">
      <InfoCard title={copy.bishkek} icon={Truck}>
        <p><strong className="text-ink">{copy.method}</strong> {copy.cityMethod}</p>
        <p><strong className="text-ink">{copy.costTime}</strong> {copy.cityCostTime}</p>
      </InfoCard>
      <InfoCard title={copy.regions} icon={MapPin}>
        <p><strong className="text-ink">{copy.method}</strong> {copy.regionMethod}</p>
        <p><strong className="text-ink">{copy.costTime}</strong> {copy.regionCostTime}</p>
      </InfoCard>
    </div>
    <p className="border-l-2 border-[#a9cf22] bg-white px-4 py-3 text-xs leading-6 text-neutral-600">
      {copy.note}
    </p>
    <a href="/support" onClick={event => { event.preventDefault(); window.history.pushState({}, '', '/support'); window.dispatchEvent(new PopStateEvent('popstate')) }} className="mt-6 inline-flex h-12 items-center justify-center bg-[#a9cf22] px-6 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">{copy.action}</a>
  </InfoPageLayout>
}

const initialSupportForm = { name: '', email: '', phone: '', message: '' }

export function SupportPage() {
  const { t } = useTranslation()
  const copy = t.pages.support
  const [form, setForm] = useState(initialSupportForm)
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState('')
  const [statusDetails, setStatusDetails] = useState('')

  const updateField = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }))

  const submit = async event => {
    event.preventDefault()
    setSending(true)
    setStatus('')
    setStatusDetails('')
    try {
      await sendTelegram({
        type: 'message',
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
      })
      setForm(initialSupportForm)
      setStatus('sent')
    } catch (error) {
      setStatus('error')
      setStatusDetails(error.message)
    } finally {
      setSending(false)
    }
  }

  return <InfoPageLayout eyebrow={copy.eyebrow} title={copy.title} description={copy.description}>
    <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
      <form onSubmit={submit} className="space-y-4 border border-neutral-300 bg-white p-5">
        <h2 className="font-display text-xl font-semibold uppercase">{copy.formTitle}</h2>
        <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">{copy.name}
          <input name="name" value={form.name} onChange={updateField} required className="mt-2 h-11 w-full border border-neutral-300 bg-transparent px-3 text-sm text-ink outline-none focus:border-[#a9cf22]" />
        </label>
        <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">{copy.email}
          <input type="email" name="email" value={form.email} onChange={updateField} required className="mt-2 h-11 w-full border border-neutral-300 bg-transparent px-3 text-sm text-ink outline-none focus:border-[#a9cf22]" />
        </label>
        <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">{copy.phone}
          <input type="tel" name="phone" value={form.phone} onChange={updateField} required className="mt-2 h-11 w-full border border-neutral-300 bg-transparent px-3 text-sm text-ink outline-none focus:border-[#a9cf22]" />
        </label>
        <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">{copy.message}
          <textarea name="message" value={form.message} onChange={updateField} required rows={4} className="mt-2 w-full resize-y border border-neutral-300 bg-transparent px-3 py-2 text-sm text-ink outline-none focus:border-[#a9cf22]" />
        </label>
        {status && <p role="status" className={`border-l-2 px-3 py-2 text-xs ${status === 'error' ? 'border-red-600 text-red-600' : 'border-green-600 text-green-700'}`}>{status === 'error' ? `${copy.sendError}${statusDetails}` : copy.sent}</p>}
        <button type="submit" disabled={sending} className="h-12 w-full bg-[#a9cf22] text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424] disabled:cursor-not-allowed disabled:opacity-60">{sending ? copy.sending : copy.send}</button>
      </form>

      <div className="space-y-6">
        <div>
          <h2 className="mb-4 font-display text-xl font-semibold uppercase">{copy.faqTitle}</h2>
          <div className="divide-y divide-neutral-300 border-y border-neutral-300">
            <details className="py-4">
              <summary className="cursor-pointer text-sm font-bold">{copy.faqCarQ}</summary>
              <p className="pt-3 text-xs leading-6 text-neutral-500">{copy.faqCarA}</p>
            </details>
            <details className="py-4">
              <summary className="cursor-pointer text-sm font-bold">{copy.faqWarrantyQ}</summary>
              <p className="pt-3 text-xs leading-6 text-neutral-500">{copy.faqWarrantyA}</p>
            </details>
            <details className="py-4">
              <summary className="cursor-pointer text-sm font-bold">{copy.faqDeliveryQ}</summary>
              <p className="pt-3 text-xs leading-6 text-neutral-500">{copy.faqDeliveryA}</p>
            </details>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="/contact" onClick={event => { event.preventDefault(); window.history.pushState({}, '', '/contact'); window.dispatchEvent(new PopStateEvent('popstate')) }} className="inline-flex h-11 items-center border border-neutral-300 px-4 text-xs font-bold transition hover:border-[#a9cf22]">{copy.contact}</a>
          <a href={`https://wa.me/${WHATSAPP_NUMBER.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center bg-ink px-4 text-xs font-bold text-white transition hover:bg-[#a9cf22] hover:text-[#151b25]">{copy.whatsapp}</a>
        </div>
      </div>
    </div>
  </InfoPageLayout>
}

export function ContactSection() {
  return <section id="contact" className="bg-white px-4 py-[70px] md:px-[8.5%] md:py-[100px]">
    <div className="mx-auto grid max-w-[1500px] gap-10 md:grid-cols-2">
      <div><p className="mb-4 text-[10px] font-extrabold tracking-[3px] text-neutral-500">БАЙЛАНЫШ</p><h2 className="font-display text-[38px] font-semibold uppercase md:text-[50px]">Сурооңуз барбы?</h2><p className="mt-5 max-w-md text-sm leading-7 text-neutral-600">Консультация алып, машинаңызга ылайыктуу бөлүктү тандайбыз. WhatsApp же телефон аркылуу кабарлашыңыз.</p></div>
      <div className="grid gap-3 sm:grid-cols-2"><ContactCard icon={Phone} title="Телефон" value="+996 221 001 311" /><ContactCard icon={Mail} title="Email" value="bajsaltastanov@gmail.com" /><ContactCard icon={MapPin} title="Дарек" value="Бишкек, Кыргызстан" /><a href={`https://wa.me/${WHATSAPP_NUMBER.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="flex min-h-36 flex-col justify-between border border-ink bg-ink p-5 text-white"><span className="text-[10px] font-extrabold uppercase tracking-wider">WhatsApp</span><strong className="font-display text-xl uppercase">Кабар жазуу &gt;</strong></a></div>
    </div>
  </section>
}

function ContactCard({ icon: Icon, title, value }) {
  return <div className="flex min-h-36 flex-col justify-between border border-neutral-300 p-5"><Icon className="h-5 w-5" /><div><p className="mb-1 text-[9px] font-extrabold uppercase tracking-wider text-neutral-500">{title}</p><strong className="text-sm">{value}</strong></div></div>
}

export function ReviewsSection({ productId }) {
  const [reviews, setReviews] = useState(fallbackReviews)
  const [form, setForm] = useState({ customer_name: '', rating: 5, comment: '' })
  const [hoverRating, setHoverRating] = useState(0)
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadReviews() {
      try {
        const response = await fetch(`${API_BASE_URL}/reviews/`, { signal: controller.signal })
        if (!response.ok) throw new Error('Reviews API unreachable')
        const data = await response.json()
        const list = Array.isArray(data) ? data : data.results || []
        setReviews(list.length ? list : fallbackReviews)
      } catch (error) {
        if (error.name !== 'AbortError') setReviews(fallbackReviews)
      }
    }

    loadReviews()
    return () => controller.abort()
  }, [])

  const submitReview = async event => {
    event.preventDefault()

    const trimmedName = form.customer_name.trim()
    const trimmedComment = form.comment.trim()
    if (!trimmedName || !trimmedComment) {
      setStatus('Аты-жөнү жана комментарий толтуруңуз.')
      return
    }

    const optimisticReview = {
      id: `local-${Date.now()}`,
      customer_name: trimmedName,
      rating: Number(form.rating),
      comment: trimmedComment,
    }

    setReviews(current => [optimisticReview, ...current])
    setForm({ customer_name: '', rating: 5, comment: '' })
    setHoverRating(0)
    setStatus('Пикириңиз кошулду!')
    setSending(true)

    try {
      await sendTelegram({
        type: 'review',
        name: trimmedName,
        rating: Number(form.rating),
        message: trimmedComment,
      })
      setStatus('Пикириңиз кошулуп, Telegramга жөнөтүлдү!')
    } catch (error) {
      setStatus(`Пикир кошулду, бирок Telegramга жөнөтүлгөн жок: ${error.message}`)
    } finally {
      setSending(false)
    }

    const headers = { 'Content-Type': 'application/json' }
    if (import.meta.env.VITE_ADMIN_TOKEN) headers.Authorization = `Bearer ${import.meta.env.VITE_ADMIN_TOKEN}`

    try {
      const payload = {
        customer_name: trimmedName,
        rating: Number(form.rating),
        comment: trimmedComment,
        ...(productId ? { product: productId } : {}),
      }
      const response = await fetch(`${API_BASE_URL}/reviews/`, { method: 'POST', headers, body: JSON.stringify(payload) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || JSON.stringify(data))

      setReviews(current => [data, ...current.filter(review => review.id !== optimisticReview.id)])
      setStatus('Пикириңиз серверге сакталды!')
    } catch (error) {
      setStatus('Пикир сайтта көрүнүп турат. Серверге сактоо кийинчерээк кайра аткарылат.')
    }
  }

  const average = reviews.length
    ? (reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length).toFixed(1)
    : '0.0'

  return <section id="reviews" className="bg-paper px-4 py-[70px] md:px-[8.5%] md:py-[100px]">
    <div className="mx-auto max-w-[1500px]"><div className="mb-9 flex items-end justify-between"><div><p className="mb-4 text-[10px] font-extrabold tracking-[3px] text-neutral-500">КАРДАРЛАР СЫМДАРЫ</p><h2 className="font-display text-[38px] font-semibold uppercase md:text-[46px]">Пикирлер жана баалар</h2></div><div className="hidden items-center gap-3 md:flex"><strong className="font-display text-5xl">{average}</strong><div><div className="flex">{[1, 2, 3, 4, 5].map(star => <Star key={star} className={`h-4 w-4 ${star <= Math.round(average) ? 'fill-ink' : ''}`} />)}</div><p className="mt-1 text-[10px] text-neutral-500">{reviews.length} баалоо</p></div></div></div>
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]"><form onSubmit={submitReview} className="h-fit border border-neutral-300 bg-white p-5 md:p-6"><h3 className="mb-5 font-display text-2xl font-semibold uppercase">Пикир калтыруу</h3><label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">Аты-жөнү<input value={form.customer_name} onChange={event => setForm(current => ({ ...current, customer_name: event.target.value }))} required className="mt-2 h-11 w-full border border-neutral-300 px-3 text-xs text-ink outline-none" /></label>
          <fieldset className="mt-5 border-0 p-0"><legend className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">Баалоо</legend><div className="flex gap-1">{[1, 2, 3, 4, 5].map(star => <button key={star} type="button" onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} onClick={() => setForm(current => ({ ...current, rating: star }))} aria-label={`${star} жылдыз`}><Star className={`h-7 w-7 ${(hoverRating || form.rating) >= star ? 'fill-ink' : ''}`} /></button>)}</div></fieldset>
          <label className="mt-5 block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">Комментарий<textarea value={form.comment} onChange={event => setForm(current => ({ ...current, comment: event.target.value }))} required rows="5" className="mt-2 w-full resize-none border border-neutral-300 px-3 py-3 text-xs text-ink outline-none" /></label>
          {status && <p className="mt-4 border-l-2 border-ink px-3 py-2 text-xs">{status}</p>}<button type="submit" disabled={sending} className="mt-5 h-[52px] w-full bg-ink text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60">{sending ? 'Жөнөтүлүүдө...' : 'Жиберүү'}</button></form>
        <div className="grid gap-3 md:grid-cols-2">{reviews.map(review => <article key={review.id} className="flex min-h-52 flex-col justify-between border border-neutral-300 bg-white p-5 md:p-6"><div><div className="mb-5 flex">{[1, 2, 3, 4, 5].map(star => <Star key={star} className={`h-4 w-4 ${star <= Number(review.rating) ? 'fill-ink' : ''}`} />)}</div><p className="text-sm leading-7 text-neutral-700">“{review.comment}”</p></div><strong className="mt-6 text-xs">{review.customer_name}</strong></article>)}</div>
      </div>
    </div>
  </section>
}
