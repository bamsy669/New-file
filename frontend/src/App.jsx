import { useEffect, useState } from 'react'
import { Battery, ChevronDown, Menu, Search, ShoppingCart, X, Cog, CircleGauge, Disc3, Filter, Lightbulb, CarFront, ArrowRight, Heart, Moon, Sun, UserRound, Store, CreditCard, CalendarDays, Truck, Percent, Settings, Eye, EyeOff, Check } from 'lucide-react'
import { LanguageProvider, useTranslation } from './i18n'
import Catalog from './Catalog'
import { CartProvider, useCart } from './CartContext'
import CartDrawer from './CartDrawer'
import { BidcarsPage } from './BidcarsPage'
import AssistantChat from './AssistantChat'
import AdminDashboard from './AdminDashboard'
import AdminLogin, { clearAdminSession } from './AdminLogin'
import { AboutSection, ContactSection, DeliveryPage, ReviewsSection, SupportPage, WarrantyPage } from './ContentPages'
import { VehicleBrandPage, VehicleBrandPicker } from './VehiclePages'
import { sendTelegram } from './telegram'

const categories = [
  { name: 'Мотор тетиктери', ru: 'Запчасти двигателя', en: 'Engine parts', count: '2 540', icon: Cog, image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=500&q=85' },
  { name: 'Тормоз системасы', ru: 'Тормозная система', en: 'Brake system', count: '1 820', icon: Disc3, image: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=500&q=85' },
  { name: 'Жүрүш бөлүгү', ru: 'Ходовая часть', en: 'Suspension', count: '2 180', icon: CircleGauge, image: 'https://images.unsplash.com/photo-1554744512-d6c603f27c54?auto=format&fit=crop&w=500&q=85' },
  { name: 'Фаралар жана жарыктар', ru: 'Фары и освещение', en: 'Lights', count: '940', icon: Lightbulb, image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=500&q=90' },
  { name: 'Фильтрлер', ru: 'Фильтры', en: 'Filters', count: '1 460', icon: Filter, image: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=500&q=85' },
  { name: 'Аккумуляторлор', ru: 'Аккумуляторы', en: 'Batteries', count: '760', icon: Battery, image: 'https://images.unsplash.com/photo-1615906655593-ad0386982a0f?auto=format&fit=crop&w=500&q=85' },
  { name: 'Башка бөлүктөр', ru: 'Другие детали', en: 'Other parts', count: '3 140', icon: CarFront, image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=500&q=85' },
]

const products = [
  { name: 'Генератор Bosch Premium', ru: 'Генератор Bosch Premium', en: 'Bosch Premium alternator', brand: 'BOSCH', price: '32 900', image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=85', badge: '-15%' },
  { name: 'Тормоз дисктеринин топтому', ru: 'Комплект тормозных дисков', en: 'Brake disc set', brand: 'BREMBO', price: '18 400', image: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=800&q=85', badge: '-20%' },
  { name: 'Мотор майы Mobil 1', ru: 'Моторное масло Mobil 1', en: 'Mobil 1 motor oil', brand: 'MOBIL 1', price: '4 250', image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=85', badge: '-10%' },
  { name: 'Шамдардын топтому', ru: 'Комплект свечей', en: 'Spark plug set', brand: 'NGK', price: '3 680', image: 'https://images.unsplash.com/photo-1554744512-d6c603f27c54?auto=format&fit=crop&w=800&q=85', badge: '-15%' },
  { name: 'LED фаралар топтому', ru: 'Комплект LED фар', en: 'LED headlight kit', brand: 'HELLA', price: '16 800', image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=90', badge: '-10%' },
  { name: 'Varta аккумулятор', ru: 'Аккумулятор Varta', en: 'Varta battery', brand: 'VARTA', price: '12 500', image: 'https://images.unsplash.com/photo-1615906655593-ad0386982a0f?auto=format&fit=crop&w=800&q=85', badge: '-10%' },
]

function navigateToRoute(path) {
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

const profileFeatureIds = ['catalog', 'order', 'payment', 'booking', 'status', 'promotions', 'settings']
const SAVED_ACCOUNTS_KEY = 'auto-parts-saved-accounts'

function getSavedAccounts() {
  try {
    const accounts = JSON.parse(localStorage.getItem(SAVED_ACCOUNTS_KEY) || '[]')
    return Array.isArray(accounts) ? accounts.filter(account => account && typeof account.email === 'string') : []
  } catch {
    return []
  }
}

function rememberAccount(account) {
  const email = String(account.email || '').trim()
  if (!email) return

  const savedAccounts = getSavedAccounts()
  const existingAccount = savedAccounts.find(item => item.email.toLowerCase() === email.toLowerCase())
  const nextAccount = {
    email,
    phone: account.phone || existingAccount?.phone || '',
    avatar: account.avatar || existingAccount?.avatar || '',
  }
  const updatedAccounts = [nextAccount, ...savedAccounts.filter(item => item.email.toLowerCase() !== email.toLowerCase())]
  localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updatedAccounts))
}

function Navbar({ cartCount, onOpenCart, isDark, onToggleTheme, favoriteCount, onOpenFavorites, onOpenProfile, profileRegistered, profileAvatar }) {
  const { language, setLanguage, t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [headerSearch, setHeaderSearch] = useState('')
  const languages = [{ code: 'ky', label: 'Кыргызча' }, { code: 'ru', label: 'Русский' }, { code: 'en', label: 'English' }]

  const navigate = (event, href) => {
    event.preventDefault()
    window.history.pushState({}, '', href)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return <header className="store-header relative z-30 bg-[#151b25] px-4 text-white md:px-[2.5%]">
    <div className="store-header-top mx-auto flex h-[60px] max-w-[1600px] items-center justify-between md:h-[72px]">

      {/* Логотип */}
      <a href="#" onClick={e => { e.preventDefault(); navigate(e, '/') }} className="flex shrink-0 items-center gap-2 font-display text-[15px] font-semibold md:text-[21px]">
        <img src="/auto-parts-logo.webp" alt="Auto Parts logo" className="h-8 w-8 rounded-full border border-white/20 object-cover md:h-[43px] md:w-[43px]" />
        <span className="hidden xs:inline sm:inline">AUTO <b>PARTS</b></span>
        <span className="inline sm:hidden font-bold text-[13px]">AUTO<b className="text-[#a9cf22]"> P</b></span>
      </a>

      {/* Desktop nav */}
      <nav className="hidden items-center gap-6 md:flex">
        {[['home', '/'], ['catalog', '/catalog'], ['about', '/about'], ['reviews', '/reviews'], ['contact', '/contact']].map(([key, href]) => (
          <a key={key} href={href} onClick={event => { navigate(event, href); setMenuOpen(false) }} className="py-3 text-[13px] font-bold hover:opacity-60 md:py-7">{t[key]}</a>
        ))}
        <a href="/bidcars" onClick={event => { navigate(event, '/bidcars'); setMenuOpen(false) }} className="py-3 text-[13px] font-bold text-[#a9cf22] hover:opacity-80 md:py-7">BIDCARS</a>
      </nav>

      {/* Издөө — desktop */}
      <form onSubmit={event => { event.preventDefault(); window.dispatchEvent(new CustomEvent('auto-parts-search', { detail: headerSearch })); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }} className="reference-search hidden h-[38px] w-[220px] items-center gap-2 border border-neutral-700 bg-[#10151f] px-3 md:flex xl:w-[280px]">
        <Search className="h-4 w-4 shrink-0 text-neutral-400" />
        <input value={headerSearch} onChange={event => { const value = event.target.value; setHeaderSearch(value); window.dispatchEvent(new CustomEvent('auto-parts-search', { detail: value })) }} className="w-full bg-transparent text-xs text-white outline-none placeholder:text-neutral-400" placeholder="Запчастынын аталышы" />
        <button type="submit" className="hidden" aria-label="Издөө" />
      </form>

      {/* Оң жактагы иконкалар */}
      <div className="flex items-center gap-0.5 md:gap-2">
        {/* Тема — desktop гана */}
        <button type="button" onClick={onToggleTheme} className="hidden h-9 w-9 place-items-center border border-neutral-200 md:grid" aria-label={isDark ? 'Күн режими' : 'Түн режими'}>{isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>

        {/* Жактыруулар */}
        <button type="button" onClick={() => { window.history.pushState({}, '', '/favorites'); window.dispatchEvent(new PopStateEvent('popstate')) }} className="relative grid h-9 w-9 place-items-center" aria-label="Избранное">
          <Heart className="h-[18px] w-[18px]" />
          {favoriteCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-0.5 text-[9px] font-bold text-white">{favoriteCount}</span>}
        </button>

        {/* Тил */}
        <div className="relative z-[60]">
          <button type="button" onClick={() => setLanguageOpen(!languageOpen)} className="flex h-9 items-center gap-0.5 px-1 text-[11px] font-extrabold" aria-label="Language">
            {language.toUpperCase()}<ChevronDown className="hidden h-3 w-3 md:block" />
          </button>
          {languageOpen && <div role="menu" className="absolute right-0 top-11 z-[100] w-36 rounded-sm border border-neutral-700 bg-[#171717] p-2 text-white shadow-2xl">
            {[{ code: 'ky', label: 'Кыргызча' }, { code: 'ru', label: 'Русский' }, { code: 'en', label: 'English' }].map(item => <button key={item.code} type="button" role="menuitemradio" aria-checked={language === item.code} onClick={() => { setLanguage(item.code); setLanguageOpen(false) }} className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-xs transition ${language === item.code ? 'bg-[#a9cf22] font-extrabold text-[#151b25]' : 'text-neutral-200 hover:bg-[#1d2635] hover:text-white'}`}>
              <span>{item.label}</span>
              {language === item.code && <Check className="h-4 w-4 shrink-0" />}
            </button>)}
          </div>}
        </div>

        {/* Себет */}
        <button type="button" onClick={onOpenCart} className="flex h-9 items-center gap-1 text-sm font-bold">
          <ShoppingCart className="h-[18px] w-[18px]" />
          <span className="hidden md:inline">{t.cart}</span>
          <span className="grid h-4 w-4 place-items-center rounded-full bg-ink text-[9px] text-white">{cartCount}</span>
        </button>

        {/* Профиль */}
        <button type="button" onClick={onOpenProfile} className="flex flex-col items-center justify-center gap-0" aria-label={t.profileTitle}>
          {profileRegistered
            ? <img src={profileAvatar} alt="" className="profile-avatar-img h-7 w-7 rounded-full object-cover" />
            : <UserRound className="h-[18px] w-[18px]" />}
          <span className="hidden text-[7px] font-bold leading-none md:block">{t.profileTitle}</span>
        </button>

        {/* Гамбургер — mobile */}
        <button type="button" onClick={() => setMenuOpen(!menuOpen)} className="ml-1 grid h-9 w-9 place-items-center md:hidden" aria-label="Menu">
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
    </div>

    {/* Mobile menu */}
    <nav className={`${menuOpen ? 'flex' : 'hidden'} store-nav-mobile absolute left-0 right-0 top-[60px] z-50 flex-col border-b border-neutral-800 bg-[#151b25] px-4 py-3 md:hidden`}>
      {[['home', '/'], ['catalog', '/catalog'], ['about', '/about'], ['reviews', '/reviews'], ['contact', '/contact']].map(([key, href]) => (
        <a key={key} href={href} onClick={event => { navigate(event, href); setMenuOpen(false) }} className="border-b border-neutral-800 py-3 text-[13px] font-bold hover:opacity-60">{t[key]}</a>
      ))}
      <a href="/bidcars" onClick={event => { navigate(event, '/bidcars'); setMenuOpen(false) }} className="py-3 text-[13px] font-bold text-[#a9cf22]">BIDCARS</a>
      {/* Mobile издөө */}
      <form onSubmit={event => { event.preventDefault(); window.dispatchEvent(new CustomEvent('auto-parts-search', { detail: headerSearch })); setMenuOpen(false) }} className="mt-2 flex h-10 items-center gap-2 border border-neutral-700 bg-[#10151f] px-3">
        <Search className="h-4 w-4 text-neutral-400" />
        <input value={headerSearch} onChange={event => setHeaderSearch(event.target.value)} className="w-full bg-transparent text-xs text-white outline-none placeholder:text-neutral-400" placeholder="Запчастынын аталышы" />
      </form>
      {/* Mobile тема */}
      <button type="button" onClick={() => { onToggleTheme(); setMenuOpen(false) }} className="mt-2 flex items-center gap-2 py-3 text-[13px] font-bold">
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        <span>{isDark ? 'Күн режими' : 'Түн режими'}</span>
      </button>
    </nav>

    {/* Subnav — desktop */}
    <div className="store-subnav relative mx-auto hidden h-[44px] max-w-[1600px] items-center gap-8 md:flex">
      <div className="relative">
        <button type="button" onClick={() => setCatalogOpen(current => !current)} className="catalog-menu-btn flex h-[36px] items-center gap-2 bg-[#a9cf22] px-4 text-[#111]"><Menu className="h-4 w-4" /><b className="text-[11px]">Каталог</b></button>
        {catalogOpen && <div className="absolute left-0 top-[44px] z-50 w-[210px] border-r border-[#263043] border-t border-[#263043] bg-[#151b25] shadow-xl">
          {categories.map(item => { const Icon = item.icon
            return <button key={item.name} type="button" onClick={() => { selectCategory(item); setCatalogOpen(false) }} className="flex h-[52px] w-full items-center gap-3 border-b border-[#263043] px-4 text-left text-xs font-bold text-white hover:bg-[#1d2635]"><Icon className="h-4 w-4 text-neutral-300" /><span>{item.name}</span></button>
          })}
        </div>}
      </div>
      <nav className="mx-auto flex items-center justify-center gap-6">
        {[['Башкы бет', '/'], ['Каталог', '/catalog'], ['Бренддер', '/brands'], ['Биз жөнүндө', '/about'], ['Пикирлер', '/reviews'], ['Байланыш', '/contact']].map(([label, href]) => <a key={href} href={href} onClick={event => navigate(event, href)} className="whitespace-nowrap text-xs font-bold text-neutral-300">{label}</a>)}
      </nav>
      <a href="tel:+996221001311" className="ml-auto whitespace-nowrap text-xs font-extrabold text-white">+996 221 001 311</a>
    </div>
  </header>
}

function selectCategory(item) {
  window.dispatchEvent(new CustomEvent('auto-parts-category', { detail: item }))
  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function Hero() {
  const { t } = useTranslation()
  return <>
    <div className="reference-hero-wrap relative">
    <section className="reference-hero relative h-[620px] overflow-hidden bg-[#0a1020] md:h-[560px]">
      <img className="absolute inset-0 h-full w-full object-cover object-center" src="https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1800&q=90" alt="Premium luxury car" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#080f1e] via-[#080f1ec9] to-transparent" />
      <div className="absolute left-6 top-[50%] z-10 w-[calc(100%-48px)] -translate-y-1/2 text-white md:left-[12%] md:w-[520px]">
        <p className="mb-4 text-[10px] font-extrabold tracking-[3px] md:text-[11px]">{t.eyebrow}</p>
        <h1 className="max-w-[560px] font-display text-[40px] font-semibold uppercase leading-[0.96] md:text-[52px]"><span className="block">{t.hero}</span><span className="mt-[15px] block text-[#9dca20]">{t.heroAccent}</span></h1>
        {t.heroCopy && <p className="mb-8 mt-5 max-w-[460px] text-xs leading-6 text-neutral-200 md:text-[13px]">{t.heroCopy}</p>}
        <a href="#catalog" onClick={event => { event.preventDefault(); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }} className="mt-[15px] flex h-[52px] w-[210px] items-center justify-center gap-3 bg-[#91bc20] px-6 text-[13px] font-extrabold text-[#111] transition hover:bg-[#b1e424]"><span>{t.cta}</span><ArrowRight className="h-5 w-5" /></a>
      </div>
    </section>
    </div>
    <div className="reference-benefits relative z-10 grid grid-cols-2 bg-[#111827] px-4 py-3 text-white md:h-[92px] md:grid-cols-4 md:py-0">
      {[
        [t.benefits.warranty, '/warranty'],
        [t.benefits.delivery, '/delivery'],
        [t.benefits.support, '/support'],
        [t.benefits.offers, '/offers'],
      ].map(([label, href], index) => <a
        key={href}
        href={href}
        onClick={event => { event.preventDefault(); navigateToRoute(href) }}
        className={`flex min-h-[58px] items-center justify-center gap-2 px-2 text-center text-[10px] font-bold text-neutral-300 transition hover:bg-[#1d2635] hover:text-[#a9cf22] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a9cf22] md:h-[52px] md:min-h-0 md:text-xs ${index % 2 === 0 ? 'border-r border-[#263043]' : ''} ${index < 2 ? 'border-b border-[#263043] md:border-b-0' : ''} ${index < 3 ? 'md:border-r md:border-[#263043]' : 'md:border-r-0'}`}
      >
        {label}<ArrowRight className="h-4 w-4 shrink-0" />
      </a>)}
    </div>
  </>
}

function Categories() {
  const { language, t } = useTranslation()
  return <section id="category-grid" className="reference-categories px-4 py-8 md:px-[2.5%] md:py-7">
    <div className="mb-4 flex items-end justify-between"><h2 className="font-display text-[22px] font-semibold uppercase md:text-[24px]">Популярдуу категориялар</h2><a href="#catalog" className="text-xs font-extrabold text-[#9dca20]">Бардык категориялар &gt;</a></div>
    <div className="category-strip grid grid-cols-2 border-l border-t border-neutral-300 md:grid-cols-4 xl:grid-cols-7">
      {categories.map((item, index) => { const Icon = item.icon; const name = language === 'ru' ? item.ru : language === 'en' ? item.en : item.name
        return <button key={item.name} type="button" onClick={() => selectCategory(item)} className="reference-category-card relative flex h-[145px] flex-col items-center justify-center border-b border-r border-neutral-300 p-3 text-center transition hover:-translate-y-1 hover:bg-white hover:shadow-xl md:h-[155px]">
          <span className="absolute right-3 top-3 z-10 hidden text-[9px] text-neutral-400 md:block">{String(index + 1).padStart(2, '0')}</span><img src={item.image} alt={name} className="category-card-image mb-2 h-[72px] w-full object-cover" /><strong className="text-[11px] leading-snug md:text-[12px]">{name}</strong><span className="mt-1 text-[8px] text-neutral-500">{item.count}</span>
        </button>
      })}
    </div>
  </section>
}

function Products({ title }) {
  const { language, t } = useTranslation()
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('auto-parts-favorites')) || [] } catch { return [] }
  })
  const { addItem } = useCart()
  const toggleFavorite = product => setFavorites(current => {
    const name = product.name
    const updated = current.some(item => item.name === name) ? current.filter(item => item.name !== name) : [...current, { name, image: product.image, price: product.price, brand: product.brand }]
    localStorage.setItem('auto-parts-favorites', JSON.stringify(updated))
    window.dispatchEvent(new CustomEvent('auto-parts-favorites'))
    return updated
  })
  return <section id="products" className="reference-products bg-[#151b25] px-4 py-10 text-white md:px-[2.5%] md:py-10">
    <div className="mb-5 flex items-end justify-between"><h2 className="font-display text-[25px] font-semibold uppercase md:text-[28px]">{title || t.popular}</h2><div className="hidden gap-4 text-xs md:flex"><button>{t.productControls.all}</button><button className="text-neutral-400">{t.productControls.popular}</button><button className="text-neutral-400">{t.productControls.newest}</button></div></div>
    <div className="reference-product-grid grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6 md:gap-[12px]">
      {products.map(product => { const name = language === 'ru' ? product.ru : language === 'en' ? product.en : product.name; const favorited = favorites.some(item => item.name === product.name)
        return <article key={product.name} className="min-w-0"><div className="relative h-[190px] overflow-hidden bg-neutral-200 sm:h-[260px] md:h-[300px]"><img className="h-full w-full object-cover saturate-[.75] transition duration-500 hover:scale-[1.03]" src={product.image} alt={name} />{product.badge && <span className="absolute left-3 top-3 bg-ink px-2.5 py-1.5 text-[9px] font-extrabold uppercase text-white">{product.badge}</span>}<button type="button" onClick={() => toggleFavorite(product)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center"><Heart className={`h-5 w-5 text-white ${favorited ? 'fill-white' : ''}`} /></button></div>
          <div className="pt-4"><p className="mb-2 text-[9px] font-extrabold tracking-wider text-neutral-500">{product.brand}</p><h3 className="min-h-[44px] text-[13px] leading-relaxed md:text-[15px]">{name}</h3><div className="flex h-[52px] items-end justify-between"><strong className="font-display text-[20px] md:text-[22px]">{product.price} <small className="text-[10px]">{t.productControls.currency}</small></strong><button type="button" onClick={() => window.dispatchEvent(new CustomEvent('auto-parts-add-to-cart-request', { detail: { id: product.name, name, price: Number(product.price.replace(/\s/g, '')), image: product.image, brand: product.brand } }))} className="grid h-[42px] w-[42px] place-items-center border border-ink text-xl transition hover:bg-ink hover:text-white" aria-label={t.productControls.addToCart}>+</button></div></div>
        </article>
      })}
    </div>
  </section>
}

function OffersPage() {
  const { t } = useTranslation()
  const copy = t.pages.offers
  return <>
    <section className="bg-paper px-4 py-12 md:px-[8.5%] md:py-16">
      <div className="mx-auto max-w-[1500px]">
        <a href="/" onClick={event => { event.preventDefault(); navigateToRoute('/') }} className="inline-flex items-center gap-2 text-xs font-extrabold text-neutral-500 transition hover:text-[#a9cf22]">&larr; {t.pages.back}</a>
        <p className="mb-3 mt-8 text-[10px] font-extrabold tracking-[3px] text-neutral-500">{copy.eyebrow}</p>
        <h1 className="font-display text-[32px] font-semibold uppercase md:text-[46px]">{copy.title}</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-neutral-600">{copy.description}</p>
      </div>
    </section>
    <Products title={copy.productsTitle} />
  </>
}

function AppContent() {
  const [cartOpen, setCartOpen] = useState(false)
  const [profileRegistered, setProfileRegistered] = useState(() => localStorage.getItem('auto-parts-profile-registered') === 'true')
  const [profileAvatar, setProfileAvatar] = useState(() => localStorage.getItem('auto-parts-profile-avatar') || '/avatar.jpg')
  const [cartAuthOpen, setCartAuthOpen] = useState(false)
  const [pendingCartProduct, setPendingCartProduct] = useState(null)
  const [cartAuthForm, setCartAuthForm] = useState({
    email: '',
    password: '',
    phone: '',
  })
  const [adminAuthenticated, setAdminAuthenticated] = useState(false)
  const [isDark, setIsDark] = useState(() => localStorage.getItem('auto-parts-theme') ? localStorage.getItem('auto-parts-theme') === 'dark' : true)
  const [pageRoute, setPageRoute] = useState(window.location.pathname.replace(/\/+$/, '') || '/')
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('auto-parts-favorites')) || [] } catch { return [] }
  })
  const { itemCount, addItem } = useCart()
  const { t } = useTranslation()

  useEffect(() => {
    const syncPageRoute = () => setPageRoute(window.location.pathname.replace(/\/+$/, '') || '/')
    const syncFavorites = () => {
      try { setFavorites(JSON.parse(localStorage.getItem('auto-parts-favorites')) || []) } catch { setFavorites([]) }
    }
    window.addEventListener('popstate', syncPageRoute)
    window.addEventListener('hashchange', syncPageRoute)
    window.addEventListener('auto-parts-favorites', syncFavorites)
    return () => {
      window.removeEventListener('popstate', syncPageRoute)
      window.removeEventListener('hashchange', syncPageRoute)
      window.removeEventListener('auto-parts-favorites', syncFavorites)
    }
  }, [])

  useEffect(() => {
    const openAdminOnSlash = event => {
      if (event.key !== '/') return
      const target = event.target
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target.isContentEditable) return
      event.preventDefault()
      window.open(`${window.location.pathname}?admin=1`, '_blank', 'noopener,noreferrer')
    }

    window.addEventListener('keydown', openAdminOnSlash)
    return () => window.removeEventListener('keydown', openAdminOnSlash)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark-theme', isDark)
    document.body.classList.toggle('dark-theme', isDark)
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light'
    localStorage.setItem('auto-parts-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  useEffect(() => {
    const syncProfile = () => {
      const registered = localStorage.getItem('auto-parts-profile-registered') === 'true'
      const avatar = localStorage.getItem('auto-parts-profile-avatar') || '/avatar.jpg'
      setProfileRegistered(registered)
      setProfileAvatar(avatar)
      rememberAccount({
        email: localStorage.getItem('auto-parts-profile-email') || localStorage.getItem('auto-parts-registration-email'),
        phone: localStorage.getItem('auto-parts-profile-phone') || localStorage.getItem('auto-parts-registration-phone'),
        avatar,
      })
    }
    syncProfile()
    window.addEventListener('auto-parts-profile-updated', syncProfile)
    return () => window.removeEventListener('auto-parts-profile-updated', syncProfile)
  }, [])

  useEffect(() => {
    const openCart = () => setCartOpen(true)
    window.addEventListener('auto-parts-open-cart', openCart)
    return () => window.removeEventListener('auto-parts-open-cart', openCart)
  }, [])

  useEffect(() => {
    const requestCart = event => {
      if (localStorage.getItem('auto-parts-profile-registered') === 'true') {
        addItem(event.detail)
        setCartOpen(true)
        return
      }
      setPendingCartProduct(event.detail)
      setCartAuthOpen(true)
    }
    window.addEventListener('auto-parts-add-to-cart-request', requestCart)
    return () => window.removeEventListener('auto-parts-add-to-cart-request', requestCart)
  }, [])

  useEffect(() => {
    const requireCheckoutLogin = () => {
      setCartOpen(false)
      setPendingCartProduct(null)
      setCartAuthOpen(true)
    }
    window.addEventListener('auto-parts-checkout-auth-required', requireCheckoutLogin)
    return () => window.removeEventListener('auto-parts-checkout-auth-required', requireCheckoutLogin)
  }, [])

  const toggleTheme = () => setIsDark(current => !current)
  const params = new URLSearchParams(window.location.search)
  const adminPath = window.location.pathname.replace(/\/+$/, '')
  const adminRoute = window.location.hash === '#admin' || params.has('admin') || adminPath === '/admin' || adminPath === '/admin/admin=1'
  const profileRouteParts = pageRoute.split('/').filter(Boolean)
  const profileFeatureId = profileRouteParts[0] === 'profile' ? profileRouteParts[1] : null
  const profileCardNumber = profileRouteParts[2]
  const isProfileFeatureRoute = profileRouteParts[0] === 'profile' &&
    profileFeatureIds.includes(profileFeatureId) &&
    (profileRouteParts.length === 2 || (profileRouteParts.length === 3 && /^\d+$/.test(profileCardNumber)))
  const isVehicleBrandRoute = pageRoute.startsWith('/brands/')

  // BIDCARS route — туура башка дизайн
  if (pageRoute === '/bidcars') {
    return <BidcarsPage />
  }

  if (adminRoute) {
    if (!adminAuthenticated) {
      return <AdminLogin onSuccess={() => setAdminAuthenticated(true)} />
    }
    return <AdminDashboard open={true} onClose={() => { clearAdminSession(); window.location.href = window.location.pathname }} />
  }

  const submitCartAuth = event => {
    event.preventDefault()
    localStorage.setItem('auto-parts-profile-email', cartAuthForm.email.trim())
    localStorage.setItem('auto-parts-registration-email', cartAuthForm.email.trim())
    localStorage.setItem('auto-parts-profile-password', cartAuthForm.password)
    localStorage.setItem('auto-parts-profile-phone', cartAuthForm.phone.trim())
    localStorage.setItem('auto-parts-registration-phone', cartAuthForm.phone.trim())
    localStorage.setItem('auto-parts-profile-registered', 'true')
    rememberAccount({ email: cartAuthForm.email, phone: cartAuthForm.phone })
    window.dispatchEvent(new CustomEvent('auto-parts-profile-updated'))
    if (pendingCartProduct) addItem(pendingCartProduct)
    setCartAuthOpen(false)
    setPendingCartProduct(null)
    setCartOpen(true)
  }

  const selectSavedAccount = account => {
    const currentEmail = localStorage.getItem('auto-parts-profile-email') || ''
    if (currentEmail.toLowerCase() !== account.email.toLowerCase()) {
      localStorage.removeItem('auto-parts-profile-password')
    }
    localStorage.setItem('auto-parts-profile-email', account.email)
    localStorage.setItem('auto-parts-registration-email', account.email)
    localStorage.setItem('auto-parts-profile-phone', account.phone || '')
    localStorage.setItem('auto-parts-registration-phone', account.phone || '')
    if (account.avatar) localStorage.setItem('auto-parts-profile-avatar', account.avatar)
    else localStorage.removeItem('auto-parts-profile-avatar')
    localStorage.setItem('auto-parts-profile-registered', 'true')
    window.dispatchEvent(new CustomEvent('auto-parts-profile-updated'))
    if (pendingCartProduct) addItem(pendingCartProduct)
    setCartAuthOpen(false)
    setPendingCartProduct(null)
    setCartOpen(true)
  }

  if (['/brands', '/catalog', '/about', '/reviews', '/contact', '/favorites', '/profile', '/warranty', '/delivery', '/support', '/offers'].includes(pageRoute) || isProfileFeatureRoute || isVehicleBrandRoute) {
    return <><div className={`app-shell ${isDark ? 'dark-theme' : ''}`}>
      <Navbar cartCount={itemCount} favoriteCount={favorites.length} profileRegistered={profileRegistered} profileAvatar={profileAvatar} onOpenCart={() => setCartOpen(true)} onOpenFavorites={() => { window.history.pushState({}, '', '/favorites'); window.dispatchEvent(new PopStateEvent('popstate')) }} onOpenProfile={() => { window.history.pushState({}, '', '/profile'); window.dispatchEvent(new PopStateEvent('popstate')) }} isDark={isDark} onToggleTheme={toggleTheme} />
      <main>
        {pageRoute === '/catalog' && <Catalog />}
        {pageRoute === '/brands' && <><VehicleBrandPicker /><Catalog /></>}
        {pageRoute === '/about' && <AboutSection />}
        {pageRoute === '/reviews' && <ReviewsSection />}
        {pageRoute === '/contact' && <ContactSection />}
        {pageRoute === '/warranty' && <WarrantyPage />}
        {pageRoute === '/delivery' && <DeliveryPage />}
        {pageRoute === '/support' && <SupportPage />}
        {pageRoute === '/offers' && <OffersPage />}
        {isVehicleBrandRoute && <VehicleBrandPage slug={pageRoute.slice('/brands/'.length)} />}
        {pageRoute === '/favorites' && <FavoritesView favorites={favorites} />}
        {pageRoute === '/profile' && <ProfileView profileAvatar={profileAvatar} />}
        {isProfileFeatureRoute && <ProfileFeaturePage featureId={profileFeatureId} cardIndex={profileCardNumber ? Number(profileCardNumber) - 1 : null} profileAvatar={profileAvatar} />}
      </main>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <AssistantChat isDark={isDark} />
      <footer className="flex min-h-[150px] flex-col justify-between bg-ink px-6 py-8 text-white md:flex-row md:items-center md:px-[8.5%]"><a href="/" className="flex items-center gap-2.5 font-display text-xl"><span className="grid h-10 w-10 place-items-center bg-white text-sm font-bold text-ink">AP</span>AUTO <b>PARTS</b></a><p className="max-w-[390px] text-xs leading-6 text-neutral-400 md:text-right">{languageFooter(t)}</p></footer>
    </div><CartAuthModal open={cartAuthOpen} form={cartAuthForm} setForm={setCartAuthForm} onSubmit={submitCartAuth} onSelectAccount={selectSavedAccount} onClose={() => { setCartAuthOpen(false); setPendingCartProduct(null) }} /></>
  }

  return <><div className={`app-shell ${isDark ? 'dark-theme' : ''}`}>
    <Navbar cartCount={itemCount} favoriteCount={favorites.length} profileRegistered={profileRegistered} profileAvatar={profileAvatar} onOpenCart={() => setCartOpen(true)} onOpenFavorites={() => { window.history.pushState({}, '', '/favorites'); window.dispatchEvent(new PopStateEvent('popstate')) }} onOpenProfile={() => { window.history.pushState({}, '', '/profile'); window.dispatchEvent(new PopStateEvent('popstate')) }} isDark={isDark} onToggleTheme={toggleTheme} /><main><Hero /><Categories /><VehicleBrandPicker /><Products /><AboutSection /><ReviewsSection /><ContactSection /></main>
    <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    <AssistantChat isDark={isDark} />
    <footer className="flex min-h-[150px] flex-col justify-between bg-ink px-6 py-8 text-white md:flex-row md:items-center md:px-[8.5%]"><a href="#" className="flex items-center gap-2.5 font-display text-xl"><span className="grid h-10 w-10 place-items-center bg-white text-sm font-bold text-ink">AP</span>AUTO <b>PARTS</b></a><p className="max-w-[390px] text-xs leading-6 text-neutral-400 md:text-right">{languageFooter(t)}</p></footer>
  </div><CartAuthModal open={cartAuthOpen} form={cartAuthForm} setForm={setCartAuthForm} onSubmit={submitCartAuth} onSelectAccount={selectSavedAccount} onClose={() => { setCartAuthOpen(false); setPendingCartProduct(null) }} /></>
}

function languageFooter(t) { return t.home === 'Главная' ? 'Качественные автозапчасти — лучшее решение для вашего автомобиля.' : t.home === 'Home' ? 'Quality auto parts — the right choice for your vehicle.' : 'Сапаттуу автозапчастар — өзүңүздүн машинаңыз үчүн эң жакшы чечим.' }

function CartAuthModal({ open, form, setForm, onSubmit, onSelectAccount, onClose }) {
  const { t } = useTranslation()
  const p = t.profile
  const [accounts, setAccounts] = useState([])
  const [showAccounts, setShowAccounts] = useState(false)

  useEffect(() => {
    if (open) {
      setAccounts(getSavedAccounts())
      setShowAccounts(false)
    }
  }, [open])

  if (!open) return null

  return <div className="fixed inset-0 z-[100] grid place-items-center bg-black/65 px-4">
    <button type="button" aria-label={p.close} onClick={onClose} className="absolute inset-0 h-full w-full" />
    <div className="relative z-10 w-full max-w-[420px] border border-neutral-700 bg-[#171717] p-6 text-white shadow-2xl">
      <p className="mb-5 text-[10px] font-extrabold uppercase tracking-[3px] text-neutral-400">{p.loginTitle}</p>
      <form onSubmit={onSubmit}>
        <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">{p.email}
          <input type="email" value={form.email} onChange={event => setForm(current => ({ ...current, email: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-700 bg-[#111111] px-3 text-sm text-white outline-none" required autoComplete="email" />
        </label>
        <label className="mt-4 block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">{p.password}
          <input type="password" value={form.password} onChange={event => setForm(current => ({ ...current, password: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-700 bg-[#111111] px-3 text-sm text-white outline-none" required autoComplete="current-password" />
        </label>
        <label className="mt-4 block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">{p.phone}
          <input type="tel" value={form.phone} onChange={event => setForm(current => ({ ...current, phone: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-700 bg-[#111111] px-3 text-sm text-white outline-none" required autoComplete="tel" />
        </label>
        <button type="submit" className="mt-5 h-[52px] w-full bg-white text-sm font-extrabold text-ink transition hover:bg-neutral-100" aria-label={p.loginAction}>
          {p.loginAction} &gt;
        </button>
      </form>
      <button type="button" onClick={() => setShowAccounts(current => !current)} aria-expanded={showAccounts} className="mt-4 min-h-11 w-full border border-neutral-700 px-3 text-xs font-bold transition hover:border-neutral-500">
        {p.existingAccount}
      </button>
      {showAccounts && <div className="mt-3 space-y-2" aria-label={p.savedAccounts}>
        {accounts.length ? accounts.map(account => <button key={account.email} type="button" onClick={() => onSelectAccount(account)} className="flex min-h-12 w-full items-center justify-between gap-3 border border-neutral-700 px-3 py-2 text-left transition hover:bg-[#222222]">
          <span className="min-w-0"><span className="block truncate text-xs font-bold">{account.email}</span>{account.phone && <span className="mt-1 block text-[10px] text-neutral-400">{account.phone}</span>}</span>
          <span className="shrink-0 text-[10px] font-bold text-neutral-300">{p.loginAction}</span>
        </button>) : <p className="border border-neutral-700 px-3 py-3 text-xs text-neutral-400">{p.noSavedAccounts}</p>}
      </div>}
    </div>
  </div>
}

function FavoritesView({ favorites }) {
  return <section className="bg-paper px-4 py-16 md:px-[8.5%] md:py-24">
    <div className="mx-auto max-w-[1600px]">
      <p className="mb-3 text-[10px] font-extrabold tracking-[3px] text-neutral-500">САКТАЛГАН ТОВАРЛАР</p>
      <h1 className="mb-8 font-display text-[34px] font-semibold uppercase md:text-[46px]">Избранное</h1>
      {favorites.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {favorites.map(item => <article key={item.name} className="bg-white"><div className="h-[260px] overflow-hidden bg-neutral-200">{item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" />}</div><div className="p-5"><p className="mb-2 text-[9px] font-bold text-neutral-500">{item.brand || 'Auto Parts'}</p><h2 className="min-h-[44px] text-sm font-bold">{item.name}</h2><strong className="mt-4 block text-xl">{item.price ? `${item.price} сом` : '-'}</strong></div></article>)}
      </div> : <div className="border border-neutral-300 bg-white py-20 text-center text-sm text-neutral-500">Избранное бош.</div>}
    </div>
  </section>
}

function ProfileView({ profileAvatar }) {
  const { language, t } = useTranslation()
  const p = t.profile
  const [registered, setRegistered] = useState(() => localStorage.getItem('auto-parts-profile-registered') === 'true')
  const [selectedFeature, setSelectedFeature] = useState(null)
  const [orders] = useState(() => {
    try {
      const savedOrders = JSON.parse(localStorage.getItem('auto-parts-orders'))
      return Array.isArray(savedOrders) ? savedOrders : []
    } catch { return [] }
  })
  const [settingsEmail, setSettingsEmail] = useState(() => localStorage.getItem('auto-parts-profile-email') || localStorage.getItem('auto-parts-registration-email') || '')
  const [settingsPhone, setSettingsPhone] = useState(() => localStorage.getItem('auto-parts-profile-phone') || localStorage.getItem('auto-parts-registration-phone') || '')
  const [settingsPassword, setSettingsPassword] = useState('')
  const [settingsPasswordConfirm, setSettingsPasswordConfirm] = useState('')
  const [showSettingsPassword, setShowSettingsPassword] = useState(false)
  const [settingsStatus, setSettingsStatus] = useState('')
  const [settingsStatusType, setSettingsStatusType] = useState('')
  const [form, setForm] = useState({
    email: '',
    password: '',
    phone: '',
  })
  const [status, setStatus] = useState('')

  const notifySettings = (message, type = 'success') => {
    setSettingsStatus(message)
    setSettingsStatusType(message ? type : '')
  }

  const submit = event => {
    event.preventDefault()
    if (!form.email.trim() || !form.password.trim() || !form.phone.trim()) {
      setStatus(p.requiredFields)
      return
    }

    localStorage.setItem('auto-parts-profile-email', form.email.trim())
    localStorage.setItem('auto-parts-profile-password', form.password)
    localStorage.setItem('auto-parts-profile-phone', form.phone.trim())
    localStorage.setItem('auto-parts-registration-email', form.email.trim())
    localStorage.setItem('auto-parts-registration-phone', form.phone.trim())
    localStorage.setItem('auto-parts-profile-registered', 'true')
    window.dispatchEvent(new CustomEvent('auto-parts-profile-updated'))
    setStatus(p.registrationSaved)
    window.history.pushState({}, '', '/')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const logout = () => {
    localStorage.removeItem('auto-parts-profile-registered')
    setRegistered(false)
    window.dispatchEvent(new CustomEvent('auto-parts-profile-updated'))
  }

  if (registered) {
    const featureIcons = { catalog: Store, order: ShoppingCart, payment: CreditCard, booking: CalendarDays, status: Truck, promotions: Percent, settings: Settings }
    const profileFeatures = p.features.map(feature => ({ ...feature, icon: featureIcons[feature.id] }))

    const openContact = () => {
      setSelectedFeature(null)
      window.history.pushState({}, '', '/contact')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }

    const openCatalog = () => {
      setSelectedFeature(null)
      window.history.pushState({}, '', '/brands')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }

    const openCart = () => {
      setSelectedFeature(null)
      window.dispatchEvent(new CustomEvent('auto-parts-open-cart'))
    }

    const saveSettings = () => {
      const email = settingsEmail.trim()
      const phone = settingsPhone.trim()
      const phoneDigits = phone.replace(/\D/g, '')
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        notifySettings('invalidEmail', 'error')
        return
      }
      if (!/^[+()\d\s-]+$/.test(phone) || phoneDigits.length < 9 || phoneDigits.length > 15) {
        notifySettings('invalidPhone', 'error')
        return
      }

      const passwordIsBeingChanged = Boolean(settingsPassword || settingsPasswordConfirm)
      if (passwordIsBeingChanged && settingsPassword.length < 8) {
        notifySettings('shortPassword', 'error')
        return
      }
      if (passwordIsBeingChanged && settingsPassword !== settingsPasswordConfirm) {
        notifySettings('passwordMismatch', 'error')
        return
      }

      localStorage.setItem('auto-parts-profile-email', email)
      localStorage.setItem('auto-parts-registration-email', email)
      localStorage.setItem('auto-parts-profile-phone', phone)
      localStorage.setItem('auto-parts-registration-phone', phone)
      if (passwordIsBeingChanged) {
        localStorage.setItem('auto-parts-profile-password', settingsPassword)
        setSettingsPassword('')
        setSettingsPasswordConfirm('')
      }
      setSettingsEmail(email)
      setSettingsPhone(phone)
      notifySettings('saved')
      window.dispatchEvent(new CustomEvent('auto-parts-profile-updated'))
    }

    const updateAvatar = event => {
      const file = event.currentTarget.files?.[0]
      event.currentTarget.value = ''
      if (!file) return
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        notifySettings('invalidFormat', 'error')
        return
      }
      if (file.size > 2 * 1024 * 1024) {
        notifySettings('fileTooLarge', 'error')
        return
      }

      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result !== 'string') {
          notifySettings('unreadable', 'error')
          return
        }
        try {
          localStorage.setItem('auto-parts-profile-avatar', reader.result)
        } catch {
          notifySettings('storageFailed', 'error')
          return
        }
        window.dispatchEvent(new CustomEvent('auto-parts-profile-updated'))
        notifySettings('avatarUpdated')
      }
      reader.onerror = () => notifySettings('unreadable', 'error')
      reader.readAsDataURL(file)
    }

    const useDefaultAvatar = () => {
      localStorage.removeItem('auto-parts-profile-avatar')
      window.dispatchEvent(new CustomEvent('auto-parts-profile-updated'))
      notifySettings('defaultAvatar')
    }

    return <section className="bg-paper px-4 py-12 md:px-[8.5%] md:py-16">
      <div className="mx-auto max-w-[960px] space-y-6">
        <div className="flex flex-col items-center gap-5 border border-[#263043] bg-[#151b25] p-5 text-white shadow-sm sm:flex-row">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border border-[#263043] bg-[#111]">
            <img src={profileAvatar} alt={p.avatarAlt} className="profile-avatar-img h-full w-full rounded-full object-cover" />
          </div>
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[3px] text-[#a9cf22]">{p.registrationTitle}</p>
            <p className="break-all text-sm text-neutral-300">{localStorage.getItem('auto-parts-profile-email') || localStorage.getItem('auto-parts-registration-email')}</p>
          </div>
          <button type="button" onClick={logout} className="h-11 w-full shrink-0 bg-[#a9cf22] px-5 text-xs font-extrabold uppercase tracking-wider text-[#151b25] sm:w-auto">{p.logout}</button>
        </div>

        <div className="overflow-hidden border border-[#263043] bg-[#151b25] text-white">
          {profileFeatures.map(({ id, icon: Icon, title, subtitle }, index) => <button
            key={id}
            type="button"
            onClick={() => { window.history.pushState({}, '', `/profile/${id}`); window.dispatchEvent(new PopStateEvent('popstate')) }}
            className={`group flex w-full items-center gap-4 px-4 py-4 text-left transition duration-200 hover:bg-[#1d2635] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a9cf22] sm:gap-6 sm:px-6 ${index < profileFeatures.length - 1 ? 'border-b border-[#263043]' : ''}`}
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center border border-[#263043] bg-[#111] transition group-hover:border-[#a9cf22]">
              <Icon className="h-7 w-7 text-[#a9cf22] transition group-hover:text-[#b1e424]" strokeWidth={1.7} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold text-white sm:text-lg">{title}</span>
              <span className="mt-1 block text-xs leading-relaxed text-[#aab5c8] sm:text-sm">{subtitle}</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0 text-neutral-500 transition group-hover:translate-x-1 group-hover:text-[#a9cf22]" />
          </button>)}
        </div>
      </div>

      {selectedFeature && <div className="fixed inset-0 z-[25] grid place-items-center bg-black/65 px-4 py-6" onClick={() => setSelectedFeature(null)}>
        <section role="dialog" aria-modal="true" aria-labelledby="profile-feature-title" className="w-full max-w-[520px] border border-neutral-700 bg-[#171717] p-6 text-white shadow-2xl" onClick={event => event.stopPropagation()}>
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[3px] text-[#a9cf22]">{p.modalLabel}</p>
              <h2 id="profile-feature-title" className="text-xl font-bold">{profileFeatures.find(feature => feature.id === selectedFeature)?.title}</h2>
            </div>
            <button type="button" onClick={() => setSelectedFeature(null)} className="grid h-9 w-9 shrink-0 place-items-center border border-neutral-700 text-neutral-400 hover:border-[#a9cf22] hover:text-white" aria-label={p.close}><X className="h-5 w-5" /></button>
          </div>
          {selectedFeature === 'settings' ? <div>
            <p className="mb-4 border border-neutral-700 bg-[#111] p-4 text-sm leading-relaxed text-[#c2ccda]">{p.settingsNotice}</p>
            <label className="mb-4 block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">{p.email}
              <input type="email" value={settingsEmail} onChange={event => { setSettingsEmail(event.target.value); notifySettings('') }} className="mt-2 h-11 w-full border border-neutral-700 bg-[#111] px-3 text-sm text-white outline-none focus:border-[#a9cf22]" />
            </label>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">{p.phone}
              <input type="tel" value={settingsPhone} onChange={event => { setSettingsPhone(event.target.value); notifySettings('') }} className="mt-2 h-11 w-full border border-neutral-700 bg-[#111] px-3 text-sm text-white outline-none focus:border-[#a9cf22]" />
            </label>
            <label className="mt-4 block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">{p.newPassword}
              <div className="relative mt-2">
                <input type={showSettingsPassword ? 'text' : 'password'} value={settingsPassword} onChange={event => { setSettingsPassword(event.target.value); notifySettings('') }} minLength={8} autoComplete="new-password" placeholder={p.passwordPlaceholder} className="h-11 w-full border border-neutral-700 bg-[#111] px-3 pr-12 text-sm text-white outline-none placeholder:text-neutral-600 focus:border-[#a9cf22]" />
                <button type="button" onClick={() => setShowSettingsPassword(value => !value)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-neutral-400 hover:text-white" aria-label={showSettingsPassword ? p.hidePassword : p.showPassword}>{showSettingsPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
            </label>
            <label className="mt-4 block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">{p.confirmPassword}
              <div className="relative mt-2">
                <input type={showSettingsPassword ? 'text' : 'password'} value={settingsPasswordConfirm} onChange={event => { setSettingsPasswordConfirm(event.target.value); notifySettings('') }} minLength={8} autoComplete="new-password" className="h-11 w-full border border-neutral-700 bg-[#111] px-3 pr-12 text-sm text-white outline-none focus:border-[#a9cf22]" />
                <button type="button" onClick={() => setShowSettingsPassword(value => !value)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-neutral-400 hover:text-white" aria-label={showSettingsPassword ? p.hidePassword : p.showPassword}>{showSettingsPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
            </label>
            <label className="mt-4 block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">{p.profilePhoto}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={updateAvatar} className="mt-2 block w-full text-xs text-neutral-300 file:mr-3 file:border-0 file:bg-[#a9cf22] file:px-3 file:py-2 file:text-xs file:font-bold file:text-[#151b25]" />
            </label>
            {profileAvatar !== '/avatar.jpg' && <button type="button" onClick={useDefaultAvatar} className="mt-3 text-xs font-bold text-[#a9cf22] hover:text-[#b1e424]">{p.useDefaultAvatar}</button>}
            {settingsStatus && <p className={`mt-3 text-xs ${settingsStatusType === 'error' ? 'text-red-400' : 'text-[#a9cf22]'}`} role="status">{p.statuses[settingsStatus] || settingsStatus}</p>}
            <button type="button" onClick={openContact} className="mt-4 text-xs font-bold text-[#a9cf22] hover:text-[#b1e424]">{p.contactBot} &gt;</button>
          </div> : selectedFeature === 'status' ? <div className="max-h-64 space-y-3 overflow-y-auto">
            {orders.length ? orders.map((order, index) => <article key={order.id || index} className="border border-neutral-700 bg-[#111] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-sm">{order.id || `${p.orderPrefix} #${orders.length - index}`}</strong>
                <span className="text-xs font-bold text-[#a9cf22]">{order.status || p.newStatus}</span>
              </div>
              <p className="mt-2 text-xs text-[#aab5c8]">{order.created_at ? new Date(order.created_at).toLocaleDateString(language === 'en' ? 'en-US' : language === 'ru' ? 'ru-RU' : 'ky-KG') : p.dateUnknown} · {Number(order.total_amount || order.total || 0).toLocaleString(language === 'en' ? 'en-US' : language === 'ru' ? 'ru-RU' : 'ky-KG')} {t.productControls.currency}</p>
            </article>) : <p className="border border-neutral-700 bg-[#111] p-4 text-sm text-[#aab5c8]">{p.noOrders}</p>}
          </div> : <p className="border border-neutral-700 bg-[#111] p-4 text-sm leading-relaxed text-[#c2ccda]">
            {selectedFeature === 'catalog' && p.catalogText}
            {selectedFeature === 'order' && p.orderText}
            {selectedFeature === 'payment' && p.paymentText}
            {selectedFeature === 'booking' && p.bookingText}
            {selectedFeature === 'promotions' && p.promotionsText}
          </p>}
          <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setSelectedFeature(null)} className="h-11 border border-neutral-700 px-5 text-xs font-bold text-neutral-300 hover:border-[#a9cf22]">{p.close}</button>
            <button
              type="button"
              onClick={selectedFeature === 'catalog' ? openCatalog : selectedFeature === 'order' || selectedFeature === 'status' ? openCart : selectedFeature === 'settings' ? saveSettings : openContact}
              className="h-11 bg-[#a9cf22] px-5 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]"
            >
              {selectedFeature === 'catalog' ? p.catalogAction : selectedFeature === 'order' ? p.cartAction : selectedFeature === 'status' ? p.placeOrder : selectedFeature === 'settings' ? p.save : p.contactAction}
            </button>
          </div>
        </section>
      </div>}
    </section>
  }

  return <section className="grid min-h-[520px] place-items-center bg-paper px-4 py-16 md:px-[8.5%]">
    <form onSubmit={submit} className="w-full max-w-[420px] border border-neutral-300 bg-white p-6 shadow-sm">
      <p className="mb-5 text-[10px] font-extrabold uppercase tracking-[3px] text-neutral-500">{p.registrationTitle}</p>
      <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">{p.email}
        <input type="email" value={form.email} onChange={event => setForm(current => ({ ...current, email: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm text-ink outline-none" required />
      </label>
      <label className="mt-4 block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">{p.password}
        <input type="password" value={form.password} onChange={event => setForm(current => ({ ...current, password: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm text-ink outline-none" required autoComplete="new-password" />
      </label>
      <label className="mt-4 block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">{p.phone}
        <input type="tel" value={form.phone} onChange={event => setForm(current => ({ ...current, phone: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm text-ink outline-none" required />
      </label>
      {status && <p className="mt-4 border-l-2 border-ink px-3 py-2 text-xs">{status}</p>}
      <button type="submit" className="mt-5 h-[52px] w-full bg-ink text-xs font-extrabold text-white">{p.loginRegister}</button>
    </form>
  </section>
}

function PaymentCards({ cards, featureId, openCard, cardIconSets }) {
  const { t } = useTranslation()
  const [qrOpen, setQrOpen]       = useState(false)
  const [reportOpen, setReportOpen] = useState(true)   // отчет демейки ачык
  const [sending, setSending]     = useState(false)
  const [sent, setSent]           = useState(false)
  const [sendErr, setSendErr]     = useState('')

  const icons = [CreditCard, CreditCard, CreditCard]

  const monthNames = ['Январь','Февраль','Март','Апрель','Май','Июнь',
                      'Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']
  const now        = new Date()
  const monthLabel = monthNames[now.getMonth()]
  const year       = now.getFullYear()

  // Демо маалымат — реалдуу долбоордо backend'ден алынат
  const totalPeople = 48
  const totalSum    = 184500

  const handleSendReport = async () => {
    setSending(true); setSent(false); setSendErr('')
    try {
      await sendTelegram({
        type: 'report',
        month: `${monthLabel} ${year}`,
        people: totalPeople,
        total: totalSum,
      })
      setSent(true)
    } catch (e) {
      setSendErr(e.message)
    } finally {
      setSending(false)
    }
  }

  return <>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card, index) => {
        const CardIcon = icons[index] || CreditCard
        const isQR     = index === 0   // QR төлөм
        const isReport = index === 2   // Төлөм отчеттору

        return (
          <button
            key={card.title}
            type="button"
            onClick={() => {
              if (isQR)     { setQrOpen(true); setReportOpen(false) }
              else if (isReport) { setReportOpen(o => !o); setQrOpen(false) }
              else openCard({ preventDefault: () => {} }, index)
            }}
            className={`group block w-full cursor-pointer border p-5 text-left transition
              hover:-translate-y-0.5 hover:shadow-md focus-visible:outline
              focus-visible:outline-2 focus-visible:outline-[#a9cf22]
              ${isQR     ? 'border-[#a9cf22] bg-[#f7fce8]' : ''}
              ${isReport ? 'border-[#a9cf22] bg-[#f7fce8]' : ''}
              ${!isQR && !isReport ? 'border-neutral-300 bg-white hover:border-[#a9cf22]' : ''}
            `}
          >
            <CardIcon
              className={`mb-4 h-6 w-6 transition
                ${isQR || isReport ? 'text-[#a9cf22]' : 'text-[#151b25] group-hover:text-[#a9cf22]'}`}
              strokeWidth={1.7}
            />
            <h2 className="text-sm font-extrabold uppercase">{card.title}</h2>
            <p className="mt-2 min-h-[48px] text-xs leading-6 text-neutral-600">{card.subtitle}</p>
            {(isQR || isReport) &&
              <span className="mt-3 inline-block text-[10px] font-bold text-[#a9cf22]">? Активдүү</span>}
          </button>
        )
      })}
    </div>

    {/* Айлык отчет блогу */}
    {reportOpen && (
      <div className="mt-6 border border-[#a9cf22] bg-white p-6 shadow-sm">
        {/* Аталыш */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[3px] text-neutral-500">АЙЛЫК ОТЧЕТ</p>
            <h3 className="mt-1 font-display text-xl font-bold uppercase">
              {monthLabel} <span className="text-[#a9cf22]">{year}</span>
            </h3>
          </div>
          <span className="rounded-sm bg-[#f7fce8] px-3 py-1.5 text-[11px] font-extrabold text-[#7a9900]">
            {monthLabel} {year}
          </span>
        </div>

        {/* Көрсөткүчтөр */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          {/* Адамдар */}
          <div className="flex items-center gap-4 border border-neutral-200 bg-neutral-50 px-5 py-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center bg-[#a9cf22]">
              <UserRound className="h-6 w-6 text-[#151b25]" />
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">
                Төлөгөн адамдар
              </p>
              <p className="mt-1 font-display text-[28px] font-bold leading-none text-[#151b25]">
                {totalPeople} <span className="text-sm font-semibold text-neutral-500">адам</span>
              </p>
            </div>
          </div>

          {/* Сумма */}
          <div className="flex items-center gap-4 border border-neutral-200 bg-neutral-50 px-5 py-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center bg-[#a9cf22]">
              <CreditCard className="h-6 w-6 text-[#151b25]" />
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">
                Жалпы сумма
              </p>
              <p className="mt-1 font-display text-[28px] font-bold leading-none text-[#151b25]">
                {totalSum.toLocaleString()} <span className="text-sm font-semibold text-neutral-500">сом</span>
              </p>
            </div>
          </div>
        </div>

        {/* Жиберүү баскычы */}
        <div className="border-t border-neutral-200 pt-5">
          <p className="mb-3 text-xs text-neutral-500">
            Айлык эсеп Telegram ботко жөнөтүлөт — кошумча иштетүү талап кылынбайт.
          </p>
          <button
            onClick={handleSendReport}
            disabled={sending}
            className={`flex h-12 items-center gap-3 px-6 text-sm font-extrabold uppercase transition
              ${sending ? 'cursor-not-allowed bg-neutral-300 text-neutral-500'
                        : 'bg-[#a9cf22] text-[#151b25] hover:bg-[#b1e424]'}`}
          >
            {sending ? (
              <>? Жөнөтүлүүдө...</>
            ) : (
              <><ArrowRight className="h-4 w-4" /> Telegram ботко жөнөтүү</>
            )}
          </button>
          {sent    && <p className="mt-3 text-xs font-bold text-[#7a9900]">? Отчет ийгиликтүү жөнөтүлдү!</p>}
          {sendErr && <p className="mt-3 text-xs text-red-500">Ката: {sendErr}</p>}
        </div>
      </div>
    )}
  

    {/* QR Modal */}
    {qrOpen && (
      <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 px-4" onClick={() => setQrOpen(false)}>
        <div className="relative w-full max-w-[320px] rounded-sm bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
          {/* Жабуу баскычы */}
          <button onClick={() => setQrOpen(false)} className="absolute right-3 top-3 grid h-8 w-8 place-items-center text-neutral-400 hover:text-neutral-800" aria-label="Жабуу">?</button>

          {/* Жогору: Аты жана телефон */}
          <div className="mb-4 text-center">
            <p className="text-[13px] font-extrabold uppercase tracking-wide text-[#151b25]">{t.pages.payment.qrLabel}</p>
          </div>

          {/* Логотип */}
          <div className="mb-4 flex justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#151b25]">
              <span className="text-[10px] font-extrabold text-white">AP</span>
            </div>
          </div>

          {/* QR код */}
          <div className="flex justify-center">
            <img src="/QR.jpeg" alt="QR код" width="180" height="180" className="object-contain" />
          </div>

          {/* ELQR */}
          <div className="mt-4 text-center">
            <p className="text-[15px] font-extrabold tracking-[4px] text-[#151b25]">ELQR</p>
          </div>
        </div>
      </div>
    )}
  </>
}

function BookingWidget() {
  const today = new Date()
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth())
  const [selectedYear, setSelectedYear] = useState(today.getFullYear())
  const [selectedDay, setSelectedDay] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [confirmed, setConfirmed] = useState(false)

  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  const monthNames = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']
  const dayNames = ['Дш','Шш','Шр','Бш','Жм','Шб','Жк']
  const slots = ['09:00','10:30','12:00','13:30','15:00','16:30','18:00']
  const busySlots = ['10:30','13:30']

  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate()
  const getFirstDayOfMonth = (month, year) => {
    const day = new Date(year, month, 1).getDay()
    return day === 0 ? 6 : day - 1
  }

  const daysInMonth = getDaysInMonth(selectedMonth, selectedYear)
  const firstDay = getFirstDayOfMonth(selectedMonth, selectedYear)
  const isToday = (day) => day === today.getDate() && selectedMonth === today.getMonth() && selectedYear === today.getFullYear()
  const isPast = (day) => new Date(selectedYear, selectedMonth, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate())

  const prevMonth = () => {
    if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(y => y - 1) }
    else setSelectedMonth(m => m - 1)
    setSelectedDay(null); setSelectedSlot(null)
  }
  const nextMonth = () => {
    if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(y => y + 1) }
    else setSelectedMonth(m => m + 1)
    setSelectedDay(null); setSelectedSlot(null)
  }

  const handleConfirm = async () => {
    if (!selectedDay || !selectedSlot) return
    setSending(true)
    setSendError('')
    try {
      await sendTelegram({
        type: 'booking',
        date: `${selectedDay} ${monthNames[selectedMonth]} ${selectedYear}`,
        time: selectedSlot,
      })
    } catch (err) {
      setSendError(err.message)
    } finally {
      setSending(false)
    }
    setConfirmed(true)
  }

  if (confirmed) return (
    <div className="max-w-[520px] border border-[#a9cf22] bg-[#f7fce8] p-8 text-center">
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[#a9cf22]">
        <Check className="h-8 w-8 text-[#151b25]" />
      </div>
      <h2 className="font-display text-2xl font-bold uppercase text-[#151b25]">Брондоо ырасталды!</h2>
      <p className="mt-3 text-sm text-neutral-600">
        <strong>{selectedDay} {monthNames[selectedMonth]} {selectedYear}</strong> күнү саат <strong>{selectedSlot}</strong> га жазылдыңыз.
      </p>
      <p className="mt-2 text-xs text-neutral-500">Эскертүү: белгиленген убакытка 30 мүнөт калганда SMS эскертүү жиберилет.</p>
      <button onClick={() => { setConfirmed(false); setSelectedDay(null); setSelectedSlot(null) }} className="mt-6 h-11 bg-[#151b25] px-8 text-xs font-extrabold text-white transition hover:bg-[#1d2635]">
        Башка күн тандоо
      </button>
    </div>
  )

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">

      {/* СОЛ ТАРАП: Календарь + Слоттор */}
      <div className="space-y-6">

        {/* Календарь */}
        <div className="border border-neutral-300 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <button onClick={prevMonth} className="grid h-9 w-9 place-items-center border border-neutral-300 text-neutral-600 transition hover:border-[#a9cf22] hover:text-[#a9cf22]">‹</button>
            <h3 className="font-display text-[15px] font-bold uppercase">{monthNames[selectedMonth]} {selectedYear}</h3>
            <button onClick={nextMonth} className="grid h-9 w-9 place-items-center border border-neutral-300 text-neutral-600 transition hover:border-[#a9cf22] hover:text-[#a9cf22]">›</button>
          </div>

          {/* Жума күндөрү */}
          <div className="mb-2 grid grid-cols-7 gap-1">
            {dayNames.map(d => <div key={d} className="text-center text-[10px] font-bold text-neutral-400">{d}</div>)}
          </div>

          {/* Күндөр */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
              <button
                key={day}
                disabled={isPast(day)}
                onClick={() => { setSelectedDay(day); setSelectedSlot(null) }}
                className={`h-9 w-full rounded-sm text-sm font-bold transition
                  ${isPast(day) ? 'cursor-not-allowed text-neutral-300' : ''}
                  ${isToday(day) && selectedDay !== day ? 'border border-[#a9cf22] text-[#151b25]' : ''}
                  ${selectedDay === day ? 'bg-[#a9cf22] text-[#151b25]' : !isPast(day) ? 'hover:bg-[#f0f7d4] hover:text-[#151b25]' : ''}
                `}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        {/* Убакыт слоттору */}
        {selectedDay && (
          <div className="border border-neutral-300 bg-white p-5 shadow-sm">
            <h3 className="mb-4 font-display text-[14px] font-bold uppercase">
              Убакыт тандоо — <span className="text-[#a9cf22]">{selectedDay} {monthNames[selectedMonth]}</span>
            </h3>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-7">
              {slots.map(slot => {
                const busy = busySlots.includes(slot)
                const active = selectedSlot === slot
                return (
                  <button
                    key={slot}
                    disabled={busy}
                    onClick={() => setSelectedSlot(slot)}
                    className={`h-11 rounded-sm text-sm font-bold transition
                      ${busy ? 'cursor-not-allowed bg-neutral-100 text-neutral-400 line-through' : ''}
                      ${active ? 'bg-[#a9cf22] text-[#151b25]' : !busy ? 'border border-neutral-300 text-neutral-700 hover:border-[#a9cf22] hover:bg-[#f0f7d4]' : ''}
                    `}
                  >
                    {slot}
                  </button>
                )
              })}
            </div>
            <p className="mt-3 text-[10px] text-neutral-400">
              <span className="inline-block h-2 w-2 rounded-full bg-neutral-200 mr-1" />бош эмес слоттор сызылып көрсөтүлдү
            </p>
          </div>
        )}
      </div>

      {/* ОҢ ТАРАП: Жыйынтык + Эскертүү */}
      <div className="space-y-4">

        {/* Жыйынтык карточка */}
        <div className="border border-neutral-300 bg-white p-5 shadow-sm">
          <p className="mb-4 text-[10px] font-extrabold uppercase tracking-[3px] text-neutral-500">Брондоо жыйынтыгы</p>

          <div className="space-y-3">
            <div className="flex items-center gap-3 border border-neutral-200 bg-neutral-50 px-4 py-3">
              <CalendarDays className="h-5 w-5 shrink-0 text-[#a9cf22]" />
              <div>
                <p className="text-[10px] font-bold text-neutral-500">КҮН</p>
                <p className="text-sm font-bold text-neutral-800">
                  {selectedDay ? `${selectedDay} ${monthNames[selectedMonth]} ${selectedYear}` : <span className="text-neutral-400">Тандалган жок</span>}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 border border-neutral-200 bg-neutral-50 px-4 py-3">
              <Truck className="h-5 w-5 shrink-0 text-[#a9cf22]" />
              <div>
                <p className="text-[10px] font-bold text-neutral-500">УБАКЫТ</p>
                <p className="text-sm font-bold text-neutral-800">
                  {selectedSlot ? selectedSlot : <span className="text-neutral-400">Тандалган жок</span>}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleConfirm}
            disabled={!selectedDay || !selectedSlot || sending}
            className={`mt-5 h-13 w-full py-3 text-sm font-extrabold uppercase transition
              ${selectedDay && selectedSlot && !sending
                ? 'bg-[#a9cf22] text-[#151b25] hover:bg-[#b1e424]'
                : 'cursor-not-allowed bg-neutral-200 text-neutral-400'
              }
            `}
          >
            {sending ? 'Жөнөтүлүүдө...' : selectedDay && selectedSlot ? 'Брондоону ырастоо >' : 'Күн жана убакыт тандаңыз'}
          </button>
          {sendError && <p className="mt-2 text-xs text-red-500">{sendError}</p>}
        </div>

        {/* Эскертүү блогу */}
        <div className="border-l-4 border-[#a9cf22] bg-[#fffef0] p-5 shadow-sm">
          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[3px] text-[#7a9900]">? ЭСКЕРТҮҮ</p>
          <p className="text-sm leading-6 text-neutral-700">
            Брондолгон күнү жана убакытка <strong>30 мүнөт калганда</strong> сизге SMS эскертүү жиберилет.
          </p>
          <p className="mt-2 text-sm leading-6 text-neutral-700">
            Эгер кечигип калсаңыз же брондоону жокко чыгаргыңыз келсе, биз менен <strong>алдын ала байланышыңыз</strong>.
          </p>
          <a href="/contact" onClick={e => { e.preventDefault(); window.history.pushState({}, '', '/contact'); window.dispatchEvent(new PopStateEvent('popstate')) }}
            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#7a9900] hover:text-[#a9cf22]">
            Байланышуу &gt;
          </a>
        </div>

        {/* Иш убакыты */}
        <div className="border border-neutral-300 bg-white p-5 shadow-sm">
          <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[3px] text-neutral-500">Иш убакыты</p>
          <div className="space-y-1 text-sm text-neutral-600">
            <div className="flex justify-between"><span>Дүйшөмбү — Жума</span><span className="font-bold">09:00 – 19:00</span></div>
            <div className="flex justify-between"><span>Ишемби</span><span className="font-bold">10:00 – 17:00</span></div>
            <div className="flex justify-between"><span>Жекшемби</span><span className="font-bold text-red-500">Дем алыш</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}

function SettingsNotificationsPanel({ phone }) {
  const notifications = [
    ['Заказыңыз кабыл алынды', 'Заказыңыз кабыл алынды. Даяр болгондо билдиребиз.'],
    ['Заказыңыз келип түштү', 'Сиздин заказыңыз келди. Алып кетүүгө даяр.'],
    ['Заказыңыз кармалып калат', 'Заказыңыз бир аз кечигет. Даяр болгондо кабарлайбыз.'],
    ['Төлөм кабыл алынды', 'Төлөмүңүз ийгиликтүү кабыл алынды.'],
    ['Заказдын абалы өзгөрдү', 'Заказыңыздын абалы жаңыртылды. Толук маалыматты профилден көрүңүз.'],
    ['Жеткирүү жолго чыкты', 'Заказыңыз жеткирүүгө жолго чыкты. Курьер жакында байланышат.'],
  ]

  return <section className="max-w-4xl border border-[#263043] bg-[#151b25] p-6 text-white shadow-sm md:p-8">
    <h2 className="font-display text-xl font-semibold uppercase">Эскертмелер жана билдирүүлөр</h2>
    <p className="mt-3 text-sm leading-7 text-[#c2ccda]">Билдирүүлөр байланыш номериңизге туташкан Telegram аккаунту аркылуу жөнөтүлөт.</p>
    <p className="mt-3 border-l-2 border-[#a9cf22] bg-[#111] px-4 py-3 text-sm text-[#c2ccda]">Туташкан номер: <strong className="text-white">{phone || 'Номер кошулган эмес'}</strong></p>
    <div className="mt-6 grid gap-3 sm:grid-cols-2">
      {notifications.map(([title, message]) => <article key={title} className="border border-[#263043] bg-[#111] p-4">
        <h3 className="text-sm font-bold text-[#a9cf22]">{title}</h3>
        <p className="mt-2 text-xs leading-6 text-[#c2ccda]">{message}</p>
      </article>)}
    </div>
    <p className="mt-5 text-xs leading-6 text-neutral-400">Бул — билдирүүлөрдүн үлгүсү. Чыныгы Telegram билдирүүсүн жөнөтүү үчүн серверде бот жана билдирүү кызматы туташкан болушу керек.</p>
  </section>
}

function SettingsAccountForm({ email, setEmail, phone, currentPassword, setCurrentPassword, password, setPassword, passwordConfirm, setPasswordConfirm, onSave, status, statusType }) {
  return <form onSubmit={onSave} className="max-w-3xl border border-[#263043] bg-[#151b25] p-6 text-white shadow-sm md:p-8">
    <h2 className="mb-5 font-display text-xl font-semibold uppercase">Аккаунт маалыматы</h2>
    <label className="block text-xs font-bold text-[#c2ccda]">Gmail дарек
      <input type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" className="mt-2 h-11 w-full border border-neutral-700 bg-[#111] px-3 text-sm text-white outline-none focus:border-[#a9cf22]" />
    </label>
    <label className="mt-4 block text-xs font-bold text-[#c2ccda]">Учурдагы пароль
      <input type="password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} autoComplete="current-password" className="mt-2 h-11 w-full border border-neutral-700 bg-[#111] px-3 text-sm text-white outline-none focus:border-[#a9cf22]" />
    </label>
    <label className="mt-4 block text-xs font-bold text-[#c2ccda]">Телефон номери
      <input type="tel" value={phone} readOnly className="mt-2 h-11 w-full border border-neutral-700 bg-[#111] px-3 text-sm text-white outline-none" />
    </label>
    <p className="mt-2 text-xs text-neutral-400">Номерди «Телефон номери» бөлүмүнөн код менен тастыктап алмаштырыңыз.</p>
    <label className="mt-4 block text-xs font-bold text-[#c2ccda]">Жаңы пароль
      <input type="password" value={password} onChange={event => setPassword(event.target.value)} minLength={8} autoComplete="new-password" className="mt-2 h-11 w-full border border-neutral-700 bg-[#111] px-3 text-sm text-white outline-none focus:border-[#a9cf22]" />
    </label>
    <label className="mt-4 block text-xs font-bold text-[#c2ccda]">Паролду тастыктоо
      <input type="password" value={passwordConfirm} onChange={event => setPasswordConfirm(event.target.value)} minLength={8} autoComplete="new-password" className="mt-2 h-11 w-full border border-neutral-700 bg-[#111] px-3 text-sm text-white outline-none focus:border-[#a9cf22]" />
    </label>
    {status && <p role="status" className={`mt-4 text-xs ${statusType === 'error' ? 'text-red-400' : 'text-[#a9cf22]'}`}>{status}</p>}
    <button type="submit" className="mt-5 h-12 bg-[#a9cf22] px-6 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">Сактоо</button>
  </form>
}

function SettingsPhoneForm({ phone, onPhoneVerified }) {
  const [newPhone, setNewPhone] = useState(phone)
  const [verificationCode, setVerificationCode] = useState('')
  const [enteredCode, setEnteredCode] = useState('')
  const [codeRequested, setCodeRequested] = useState(false)
  const [message, setMessage] = useState('')
  const [verified, setVerified] = useState(false)

  const requestCode = event => {
    event.preventDefault()
    const digits = newPhone.replace(/\D/g, '')
    if (!/^[+()\d\s-]+$/.test(newPhone) || digits.length < 9 || digits.length > 15) {
      setMessage('Телефон номерин туура киргизиңиз.')
      setCodeRequested(false)
      return
    }
    setVerificationCode('123456')
    setEnteredCode('')
    setCodeRequested(true)
    setVerified(false)
    setMessage('Демо текшерүү коду даяр. Төмөндө көрсөтүлгөн кодду киргизиңиз.')
  }

  const verifyCode = event => {
    event.preventDefault()
    if (enteredCode.trim() !== verificationCode) {
      setMessage('Код туура эмес. Кайра текшериңиз.')
      setVerified(false)
      return
    }
    localStorage.setItem('auto-parts-profile-phone', newPhone.trim())
    localStorage.setItem('auto-parts-registration-phone', newPhone.trim())
    onPhoneVerified(newPhone.trim())
    setVerified(true)
    setMessage('Номер тастыкталып, сакталды.')
    window.dispatchEvent(new CustomEvent('auto-parts-profile-updated'))
  }

  return <section className="max-w-3xl border border-[#263043] bg-[#151b25] p-6 text-white shadow-sm md:p-8">
    <h2 className="font-display text-xl font-semibold uppercase">Номер алмаштыруу</h2>
    <p className="mt-3 text-sm leading-7 text-[#c2ccda]">Учурдагы номер: {phone || 'Номер кошулган эмес'}</p>
    <form onSubmit={requestCode} className="mt-5">
      <label className="block text-xs font-bold text-[#c2ccda]">Жаңы телефон номери
        <input type="tel" value={newPhone} onChange={event => { setNewPhone(event.target.value); setVerified(false) }} placeholder="+996 700 000 000" className="mt-2 h-11 w-full border border-neutral-700 bg-[#111] px-3 text-sm text-white outline-none focus:border-[#a9cf22]" />
      </label>
      <button type="submit" className="mt-4 h-11 bg-[#a9cf22] px-5 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">Тастыктоо кодун алуу</button>
    </form>
    {codeRequested && <form onSubmit={verifyCode} className="mt-5 border-t border-[#263043] pt-5">
      <p className="text-xs leading-6 text-[#c2ccda]">Демо код: <strong className="text-[#a9cf22]">{verificationCode}</strong>. SMS жөнөтүү кызматы азырынча туташкан эмес.</p>
      <label className="mt-4 block text-xs font-bold text-[#c2ccda]">Тастыктоо коду
        <input inputMode="numeric" maxLength={6} value={enteredCode} onChange={event => setEnteredCode(event.target.value)} placeholder="6 орундуу код" className="mt-2 h-11 w-full border border-neutral-700 bg-[#111] px-3 text-sm text-white outline-none focus:border-[#a9cf22]" />
      </label>
      <button type="submit" className="mt-4 h-11 bg-[#a9cf22] px-5 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">Кодду текшерип, номерди сактоо</button>
    </form>}
    {message && <p role="status" className={`mt-4 text-xs ${verified ? 'text-[#a9cf22]' : 'text-[#c2ccda]'}`}>{message}</p>}
  </section>
}

function orderDateLabel(order) {
  const value = order.created_at || order.date || order.ordered_at
  if (!value) return 'Күнү көрсөтүлгөн эмес'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Күнү көрсөтүлгөн эмес' : date.toLocaleDateString('ky-KG')
}

function orderStatusLabel(order) {
  const status = String(order.status || '').toLowerCase()
  if (!status || status.includes('new') || status.includes('жаңы')) return 'Жаңы'
  if (status.includes('confirm') || status.includes('ыраст')) return 'Ырасталды'
  if (status.includes('process') || status.includes('pending') || status.includes('күт')) return 'Иштетилүүдө'
  if (status.includes('ship') || status.includes('transit') || status.includes('жолдо')) return 'Жолдо'
  if (status.includes('deliver') || status.includes('complete') || status.includes('жеткирил') || status.includes('достав')) return 'Жеткирилди'
  if (status.includes('cancel') || status.includes('отмен') || status.includes('жокко')) return 'Жокко чыгарылды'
  return 'Статус тактала элек'
}

function orderGroup(order) {
  const status = String(order.status || '').toLowerCase()
  if (/(жеткирил|жеткизилди|delivered|complete|выполн|достав)/.test(status)) return 'delivered'
  const planned = order.scheduled_at || order.expected_delivery || order.delivery_date
  if (/(кийинки|scheduled|planned)/.test(status) || (planned && new Date(planned).getTime() > Date.now())) return 'upcoming'
  return 'active'
}

function StatusOrdersPanel({ orders, onOpenCart }) {
  const groups = [
    ['delivered', 'Жеткирилген заказдар'],
    ['active', 'Жаңы жана аткарылып жаткан заказдар'],
    ['upcoming', 'Кийинки заказдар'],
  ]

  return <div className="max-w-4xl space-y-5">
    {groups.map(([key, title]) => {
      const list = orders.map((order, index) => ({ order, index })).filter(({ order }) => orderGroup(order) === key)
      return <section key={key} className="border border-[#263043] bg-[#151b25] p-5 text-white sm:p-6">
        <h2 className="mb-4 font-display text-lg font-semibold uppercase">{title}</h2>
        {list.length ? <div className="space-y-3">{list.map(({ order, index }) => <article key={order.id || index} className="border border-[#263043] bg-[#111] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <strong className="text-sm">Заказ № {order.id || orders.length - index}</strong>
            <span className="bg-[#222b18] px-3 py-1 text-xs font-bold text-[#a9cf22]">{orderStatusLabel(order)}</span>
          </div>
          <p className="mt-2 text-xs text-[#aab5c8]">Күнү: {orderDateLabel(order)}</p>
          {Array.isArray(order.items) && order.items.length > 0 && <ul className="mt-3 space-y-1 text-xs text-[#c2ccda]">{order.items.map((item, itemIndex) => <li key={item.id || itemIndex}>{item.name || 'Товар'} · {item.quantity || 1} даана</li>)}</ul>}
          <button type="button" onClick={onOpenCart} className="mt-4 h-10 bg-[#a9cf22] px-5 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">Заказды ачуу</button>
        </article>)}</div> : <p className="border border-[#263043] bg-[#111] p-4 text-xs text-[#aab5c8]">Бул тизмеде заказ жок.</p>}
      </section>
    })}
  </div>
}

function StatusDeliveryPanel({ orders, onOpenCart }) {
  return <section className="max-w-4xl border border-[#263043] bg-[#151b25] p-5 text-white sm:p-6">
    <h2 className="mb-4 font-display text-lg font-semibold uppercase">Жеткирүү маалыматы</h2>
    {orders.length ? <div className="grid gap-3 md:grid-cols-2">{orders.map((order, index) => <article key={order.id || index} className="border border-[#263043] bg-[#111] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><strong className="text-sm">Заказ № {order.id || orders.length - index}</strong><span className="text-xs font-bold text-[#a9cf22]">{orderStatusLabel(order)}</span></div>
      <dl className="mt-4 space-y-3 text-xs">
        <div><dt className="text-neutral-400">Жеткирүү дареги</dt><dd className="mt-1 text-white">{order.address || order.delivery_address || order.shipping_address || 'Дарек заказда көрсөтүлгөн эмес'}</dd></div>
        <div><dt className="text-neutral-400">Курьер</dt><dd className="mt-1 text-white">{order.courier_name || order.courier || 'Курьер дайындала элек'}</dd></div>
        <div><dt className="text-neutral-400">Жеткирүү мөөнөтү</dt><dd className="mt-1 text-white">{order.estimated_delivery || order.expected_delivery || order.delivery_date || 'Мөөнөт тактала элек'}</dd></div>
        <div><dt className="text-neutral-400">Акыркы өзгөрүү</dt><dd className="mt-1 text-white">{orderDateLabel(order)}</dd></div>
      </dl>
      <button type="button" onClick={onOpenCart} className="mt-4 h-10 bg-[#a9cf22] px-5 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">Заказды ачуу</button>
    </article>)}</div> : <p className="border border-[#263043] bg-[#111] p-4 text-xs text-[#aab5c8]">Жеткирүү маалыматы заказ берилгенден кийин көрүнөт.</p>}
  </section>
}

function StatusHistoryPanel({ orders }) {
  const movements = orders.flatMap((order, orderIndex) => {
    const items = Array.isArray(order.items) && order.items.length ? order.items : [{ name: 'Заказдагы товар', quantity: 1 }]
    return items.map((item, itemIndex) => ({ order, orderIndex, item, itemIndex }))
  })

  return <section className="max-w-5xl border border-[#263043] bg-[#151b25] p-5 text-white sm:p-6">
    <h2 className="mb-4 font-display text-lg font-semibold uppercase">Товарлардын кириш-чыгыш тарыхы</h2>
    {movements.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] border-collapse text-left text-xs">
      <thead><tr className="border-b border-[#263043] text-neutral-400"><th className="px-3 py-3">Товар</th><th className="px-3 py-3">Кыймыл</th><th className="px-3 py-3">Саны</th><th className="px-3 py-3">Күнү</th><th className="px-3 py-3">Заказдын абалы</th></tr></thead>
      <tbody>{movements.map(({ order, orderIndex, item, itemIndex }) => <tr key={`${order.id || orderIndex}-${item.id || itemIndex}`} className="border-b border-[#263043] last:border-0">
        <td className="px-3 py-3">{item.name || 'Товар'}</td><td className="px-3 py-3 font-bold text-[#a9cf22]">Чыгыш · заказ</td><td className="px-3 py-3">{item.quantity || 1} даана</td><td className="px-3 py-3">{orderDateLabel(order)}</td><td className="px-3 py-3">{orderStatusLabel(order)}</td>
      </tr>)}</tbody>
    </table></div> : <p className="border border-[#263043] bg-[#111] p-4 text-xs text-[#aab5c8]">Товар кыймылы боюнча катталган жазуу жок.</p>}
    <p className="mt-4 text-xs leading-6 text-neutral-400">Бул жерде заказдардагы товарлардын чыгышы көрсөтүлөт. Товар кабыл алуу (кириш) жазуулары азырынча системада сакталбайт.</p>
  </section>
}

function CatalogCategoryManager() {
  const [categoryRows, setCategoryRows] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('auto-parts-categories'))
      if (Array.isArray(saved)) return saved.map((item, index) => ({ id: item.id ?? `category-${index}`, name: item.name || '', description: item.description || '', image: item.image || '' }))
    } catch {}
    return categories.map((item, index) => ({ id: `category-${index + 1}`, name: item.name, description: '', image: item.image || '' }))
  })
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')

  const persist = rows => {
    const ordered = rows.map((item, index) => ({ ...item, order: index }))
    setCategoryRows(ordered)
    localStorage.setItem('auto-parts-categories', JSON.stringify(ordered))
    window.dispatchEvent(new CustomEvent('auto-parts-catalog-updated'))
  }

  const saveCategory = event => {
    event.preventDefault()
    const value = name.trim()
    if (!value) return
    if (categoryRows.some(item => item.name.toLowerCase() === value.toLowerCase() && item.id !== editingId)) {
      setMessage('Мындай категория мурунтан бар.')
      return
    }
    let next
    if (editingId !== null) {
      const oldName = categoryRows.find(item => item.id === editingId)?.name
      next = categoryRows.map(item => item.id === editingId ? { ...item, name: value, description: description.trim() } : item)
      try {
        const storedProducts = JSON.parse(localStorage.getItem('auto-parts-products') || '[]')
        if (Array.isArray(storedProducts) && oldName !== value) {
          localStorage.setItem('auto-parts-products', JSON.stringify(storedProducts.map(product => product.category_name === oldName ? { ...product, category_name: value } : product)))
        }
      } catch {}
    } else {
      next = [...categoryRows, { id: `category-${Date.now()}`, name: value, description: description.trim() }]
    }
    persist(next)
    setName('')
    setDescription('')
    setEditingId(null)
    setMessage('Категория сакталды.')
  }

  const editCategory = item => {
    setEditingId(item.id)
    setName(item.name)
    setDescription(item.description || '')
    setMessage('')
  }

  const removeCategory = item => {
    const next = categoryRows.filter(row => row.id !== item.id)
    persist(next)
    try {
      const storedProducts = JSON.parse(localStorage.getItem('auto-parts-products') || '[]')
      if (Array.isArray(storedProducts)) localStorage.setItem('auto-parts-products', JSON.stringify(storedProducts.map(product => product.category_name === item.name ? { ...product, category_name: '' } : product)))
    } catch {}
    if (editingId === item.id) { setEditingId(null); setName(''); setDescription('') }
    setMessage('Категория өчүрүлдү.')
  }

  const moveCategory = (index, offset) => {
    const target = index + offset
    if (target < 0 || target >= categoryRows.length) return
    const next = [...categoryRows]
    ;[next[index], next[target]] = [next[target], next[index]]
    persist(next)
  }

  return <section className="max-w-4xl border border-neutral-300 bg-white p-5 shadow-sm sm:p-7">
    <h2 className="font-display text-xl font-semibold uppercase">Категорияларды башкаруу</h2>
    <p className="mt-2 text-sm text-neutral-600">Бөлүмдөрдү кошуп, атын өзгөртүп, өчүрүп же иретин жөндөңүз.</p>
    <form onSubmit={saveCategory} className="mt-5 grid gap-3 md:grid-cols-[1fr_1.4fr_auto]">
      <input value={name} onChange={event => setName(event.target.value)} placeholder="Категориянын аты" className="h-11 border border-neutral-300 px-3 text-sm outline-none focus:border-[#a9cf22]" required />
      <input value={description} onChange={event => setDescription(event.target.value)} placeholder="Кыскача сүрөттөмө" className="h-11 border border-neutral-300 px-3 text-sm outline-none focus:border-[#a9cf22]" />
      <button type="submit" className="h-11 bg-[#a9cf22] px-5 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">{editingId !== null ? 'Өзгөртүүнү сактоо' : 'Категория кошуу'}</button>
    </form>
    {editingId !== null && <button type="button" onClick={() => { setEditingId(null); setName(''); setDescription('') }} className="mt-3 text-xs font-bold text-neutral-500 underline">Түзөтүүнү токтотуу</button>}
    {message && <p role="status" className="mt-3 text-xs text-[#648000]">{message}</p>}
    <div className="mt-6 space-y-2">{categoryRows.length ? categoryRows.map((item, index) => <article key={item.id} className="flex flex-wrap items-center gap-3 border border-neutral-200 p-3 sm:flex-nowrap">
      <span className="w-8 shrink-0 text-center text-xs font-bold text-neutral-400">{index + 1}</span>
      <div className="min-w-0 flex-1"><h3 className="text-sm font-bold">{item.name}</h3><p className="mt-1 text-xs text-neutral-500">{item.description || 'Сүрөттөмө жок'}</p></div>
      <div className="flex items-center gap-1"><button type="button" onClick={() => moveCategory(index, -1)} disabled={index === 0} aria-label="Жогору жылдыруу" className="grid h-9 w-9 place-items-center border border-neutral-300 disabled:opacity-40">↑</button><button type="button" onClick={() => moveCategory(index, 1)} disabled={index === categoryRows.length - 1} aria-label="Төмөн жылдыруу" className="grid h-9 w-9 place-items-center border border-neutral-300 disabled:opacity-40">↓</button><button type="button" onClick={() => editCategory(item)} className="h-9 border border-neutral-300 px-3 text-xs font-bold">Өзгөртүү</button><button type="button" onClick={() => removeCategory(item)} className="h-9 border border-red-200 px-3 text-xs font-bold text-red-600">Өчүрүү</button></div>
    </article>) : <p className="border border-neutral-200 p-4 text-xs text-neutral-500">Категория азырынча жок.</p>}</div>
  </section>
}

function CatalogProductManager() {
  const [categoryRows] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem('auto-parts-categories')); if (Array.isArray(saved)) return saved } catch {}
    return categories.map((item, index) => ({ id: `category-${index + 1}`, name: item.name }))
  })
  const [productRows, setProductRows] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem('auto-parts-products')); if (Array.isArray(saved)) return saved } catch {}
    return products.map((item, index) => ({ ...item, id: item.id || `product-${index + 1}`, category_name: item.category_name || item.category || '' }))
  })
  const emptyForm = { id: null, name: '', category_name: '', price: '', image: '', description: '' }
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState('')

  const persist = rows => {
    setProductRows(rows)
    try {
      localStorage.setItem('auto-parts-products', JSON.stringify(rows))
      window.dispatchEvent(new CustomEvent('auto-parts-catalog-updated'))
      setMessage('Товар сакталды.')
    } catch { setMessage('Сактагыч толуп калды. Сүрөттүн көлөмүн азайтып көрүңүз.') }
  }

  const saveProduct = event => {
    event.preventDefault()
    const record = { ...form, price: Number(form.price) || 0, category_name: form.category_name.trim() }
    const next = form.id ? productRows.map(item => String(item.id) === String(form.id) ? { ...item, ...record } : item) : [{ ...record, id: `local-${Date.now()}` }, ...productRows]
    persist(next)
    setForm(emptyForm)
  }

  const editProduct = product => {
    setForm({ id: product.id, name: product.name || product.title || '', category_name: product.category_name || product.category?.name || '', price: String(product.price ?? ''), image: product.image || '', description: product.description || '' })
    setMessage('')
  }

  const removeProduct = product => {
    persist(productRows.filter(item => String(item.id) !== String(product.id)))
    if (String(form.id) === String(product.id)) setForm(emptyForm)
    setMessage('Товар өчүрүлдү.')
  }

  const loadImage = event => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 1024 * 1024) { setMessage('Сүрөт 1 МБдан кичине болсун.'); return }
    const reader = new FileReader()
    reader.onload = () => setForm(current => ({ ...current, image: String(reader.result || '') }))
    reader.readAsDataURL(file)
  }

  return <div className="grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
    <form onSubmit={saveProduct} className="h-fit border border-neutral-300 bg-white p-5 shadow-sm sm:p-7">
      <h2 className="font-display text-xl font-semibold uppercase">{form.id ? 'Товарды түзөтүү' : 'Товар же кызмат кошуу'}</h2>
      <label className="mt-5 block text-xs font-bold">Товардын аталышы<input value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} required className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-[#a9cf22]" /></label>
      <label className="mt-4 block text-xs font-bold">Категория<select value={form.category_name} onChange={event => setForm(current => ({ ...current, category_name: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-[#a9cf22]"><option value="">Категорияны тандаңыз</option>{categoryRows.map(item => <option key={item.id || item.name} value={item.name}>{item.name}</option>)}</select></label>
      <label className="mt-4 block text-xs font-bold">Баасы (сом)<input type="number" min="0" step="1" value={form.price} onChange={event => setForm(current => ({ ...current, price: event.target.value }))} required className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-[#a9cf22]" /></label>
      <label className="mt-4 block text-xs font-bold">Сүрөт шилтемеси<input type="url" value={form.image.startsWith('data:') ? '' : form.image} onChange={event => setForm(current => ({ ...current, image: event.target.value }))} placeholder="https://..." className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-[#a9cf22]" /></label>
      <label className="mt-4 block text-xs font-bold">Же сүрөт файлын жүктөө<input type="file" accept="image/*" onChange={loadImage} className="mt-2 block w-full text-xs file:mr-3 file:border-0 file:bg-[#a9cf22] file:px-3 file:py-2 file:font-bold" /></label>
      {form.image && <img src={form.image} alt="Товардын сүрөтү" className="mt-3 h-32 w-full object-cover" />}
      <label className="mt-4 block text-xs font-bold">Сүрөттөмө<textarea rows="4" value={form.description} onChange={event => setForm(current => ({ ...current, description: event.target.value }))} className="mt-2 w-full resize-y border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-[#a9cf22]" /></label>
      {message && <p role="status" className="mt-3 text-xs text-[#648000]">{message}</p>}
      <div className="mt-5 flex flex-wrap gap-3"><button type="submit" className="h-11 bg-[#a9cf22] px-5 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">{form.id ? 'Өзгөртүүнү сактоо' : 'Сактоо'}</button>{form.id && <button type="button" onClick={() => setForm(emptyForm)} className="h-11 border border-neutral-300 px-5 text-xs font-bold">Жокко чыгаруу</button>}</div>
    </form>
    <section className="border border-neutral-300 bg-white p-5 shadow-sm sm:p-7"><h2 className="mb-4 font-display text-xl font-semibold uppercase">Товарлардын тизмеси <span className="text-sm text-neutral-400">({productRows.length})</span></h2>
      <div className="space-y-3">{productRows.map(item => <article key={item.id} className="flex gap-3 border border-neutral-200 p-3">
        {item.image ? <img src={item.image} alt={item.name || item.title || 'Товар'} className="h-16 w-16 shrink-0 object-cover" /> : <div className="h-16 w-16 shrink-0 bg-neutral-100" />}
        <div className="min-w-0 flex-1"><h3 className="truncate text-sm font-bold">{item.name || item.title}</h3><p className="mt-1 truncate text-xs text-neutral-500">{item.category_name || item.category?.name || 'Категориясыз'} · {Number(item.price || 0).toLocaleString('ky-KG')} сом</p><div className="mt-2 flex gap-3"><button type="button" onClick={() => editProduct(item)} className="text-xs font-bold text-[#648000]">Өзгөртүү</button><button type="button" onClick={() => removeProduct(item)} className="text-xs font-bold text-red-600">Өчүрүү</button></div></div>
      </article>)}{!productRows.length && <p className="border border-neutral-200 p-4 text-xs text-neutral-500">Товар азырынча жок.</p>}</div>
    </section>
  </div>
}

function TelegramMenuManager() {
  const [items, setItems] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem('auto-parts-telegram-menu')); if (Array.isArray(saved)) return saved } catch {}
    return [{ id: 'catalog', label: 'Каталог', enabled: true }, { id: 'offers', label: 'Акциялар', enabled: true }, { id: 'contact', label: 'Байланыш', enabled: true }, { id: 'order', label: 'Заказ берүү', enabled: true }]
  })
  const [newLabel, setNewLabel] = useState('')
  const [message, setMessage] = useState('')
  const persist = next => { setItems(next); localStorage.setItem('auto-parts-telegram-menu', JSON.stringify(next)); setMessage('Меню жөндөөлөрү сакталды.') }
  const addItem = event => {
    event.preventDefault()
    const label = newLabel.trim()
    if (!label) return
    persist([...items, { id: `menu-${Date.now()}`, label, enabled: true }])
    setNewLabel('')
  }
  const update = (id, changes) => persist(items.map(item => item.id === id ? { ...item, ...changes } : item))
  const remove = id => persist(items.filter(item => item.id !== id))

  return <section className="max-w-4xl border border-neutral-300 bg-white p-5 shadow-sm sm:p-7">
    <h2 className="font-display text-xl font-semibold uppercase">Telegram меню жана тез баскычтар</h2>
    <p className="mt-2 text-sm text-neutral-600">Пункттарды өзгөртүп, көрсөтүлүшүн күйгүзүп же өчүрүңүз.</p>
    <div className="mt-5 space-y-2">{items.map(item => <article key={item.id} className="flex flex-wrap items-center gap-3 border border-neutral-200 p-3">
      <input type="checkbox" checked={item.enabled} onChange={event => update(item.id, { enabled: event.target.checked })} aria-label={`${item.label} пунктун көрсөтүү`} className="h-4 w-4 accent-[#a9cf22]" />
      <input value={item.label} onChange={event => update(item.id, { label: event.target.value })} className="h-10 min-w-[180px] flex-1 border border-neutral-300 px-3 text-sm outline-none focus:border-[#a9cf22]" />
      <span className={`text-xs font-bold ${item.enabled ? 'text-[#648000]' : 'text-neutral-400'}`}>{item.enabled ? 'Күйүк' : 'Өчүк'}</span>
      <button type="button" onClick={() => remove(item.id)} className="h-9 border border-red-200 px-3 text-xs font-bold text-red-600">Өчүрүү</button>
    </article>)}</div>
    <form onSubmit={addItem} className="mt-5 flex flex-col gap-3 sm:flex-row"><input value={newLabel} onChange={event => setNewLabel(event.target.value)} placeholder="Жаңы меню пункту" className="h-11 min-w-0 flex-1 border border-neutral-300 px-3 text-sm outline-none focus:border-[#a9cf22]" /><button type="submit" className="h-11 bg-[#a9cf22] px-5 text-xs font-extrabold text-[#151b25]">Пункт кошуу</button></form>
    {message && <p role="status" className="mt-3 text-xs text-[#648000]">{message}</p>}
    <p className="mt-5 text-xs leading-6 text-neutral-500">Бул жөндөөлөр ушул браузерде сакталат. Ботко автоматтык түрдө жарыялоо үчүн Telegram бот API туташтырылышы керек.</p>
  </section>
}

function TelegramShowcaseManager() {
  const [settings, setSettings] = useState(() => {
    try { return { url: '', active: false, sort: 'newest', ...JSON.parse(localStorage.getItem('auto-parts-telegram-showcase') || '{}') } } catch { return { url: '', active: false, sort: 'newest' } }
  })
  const [message, setMessage] = useState('')
  const save = event => {
    event.preventDefault()
    localStorage.setItem('auto-parts-telegram-showcase', JSON.stringify(settings))
    setMessage('Витрина жөндөөлөрү сакталды.')
  }
  const copyLink = async () => {
    if (!settings.url) return
    try { await navigator.clipboard.writeText(settings.url); setMessage('Шилтеме көчүрүлдү.') }
    catch { setMessage('Шилтемени көчүрүү мүмкүн болгон жок. URL дарегин кол менен белгилеп көчүрүңүз.') }
  }

  return <section className="max-w-3xl border border-neutral-300 bg-white p-5 shadow-sm sm:p-7">
    <h2 className="font-display text-xl font-semibold uppercase">Telegram витринасынын жөндөөлөрү</h2>
    <form onSubmit={save} className="mt-5 space-y-4">
      <label className="block text-xs font-bold">Витринанын шилтемеси (URL)<input type="url" value={settings.url} onChange={event => setSettings(current => ({ ...current, url: event.target.value }))} placeholder="https://t.me/..." className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-[#a9cf22]" /></label>
      <button type="button" disabled={!settings.url} onClick={copyLink} className="h-10 border border-neutral-300 px-4 text-xs font-bold disabled:opacity-40">Шилтемени көчүрүү</button>
      {settings.url && <a href={settings.url} target="_blank" rel="noreferrer" className="ml-4 text-xs font-bold text-[#648000] underline">Витринаны ачуу</a>}
      <label className="flex items-center gap-3 border border-neutral-200 p-3 text-sm font-bold"><input type="checkbox" checked={settings.active} onChange={event => setSettings(current => ({ ...current, active: event.target.checked }))} className="h-4 w-4 accent-[#a9cf22]" />Витрина активдүү</label>
      <label className="block text-xs font-bold">Товарларды көрсөтүү тартиби<select value={settings.sort} onChange={event => setSettings(current => ({ ...current, sort: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-[#a9cf22]"><option value="newest">Жаңылары биринчи</option><option value="price-asc">Баасы: арзандан кымбатка</option><option value="price-desc">Баасы: кымбаттан арзанга</option><option value="popular">Популярдуулугу боюнча</option></select></label>
      {message && <p role="status" className="text-xs text-[#648000]">{message}</p>}
      <button type="submit" className="h-11 bg-[#a9cf22] px-5 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">Жөндөөлөрдү сактоо</button>
    </form>
  </section>
}

function ProfileFeaturePage({ featureId, cardIndex, profileAvatar }) {
  const { language, t } = useTranslation()
  const p = t.profile
  const copy = p.featurePages[featureId] || p.featurePages.catalog
  const cardIconSets = {
    catalog: [Store, ShoppingCart, Menu, Store],
    order: [ShoppingCart, ShoppingCart, Check, Cog],
    payment: [CreditCard, CreditCard, CreditCard, CreditCard],
    booking: [CalendarDays, CalendarDays, Check, Truck],
    status: [Truck, Truck, CalendarDays],
    promotions: [Percent, Percent, Heart, Check],
    settings: [Truck, UserRound, UserRound, Eye],
  }
  const detailCard = Number.isInteger(cardIndex) && cardIndex >= 0 && cardIndex < copy.cards.length ? copy.cards[cardIndex] : null
  const DetailIcon = detailCard ? cardIconSets[featureId]?.[cardIndex] || Store : null
  const [email, setEmail] = useState(() => localStorage.getItem('auto-parts-profile-email') || localStorage.getItem('auto-parts-registration-email') || '')
  const [phone, setPhone] = useState(() => localStorage.getItem('auto-parts-profile-phone') || localStorage.getItem('auto-parts-registration-phone') || '')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [status, setStatus] = useState('')
  const [statusType, setStatusType] = useState('')
  const [promoCode, setPromoCode] = useState('')
  const [promoApplied, setPromoApplied] = useState(false)
  const [promoError, setPromoError] = useState(false)
  const [orders] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('auto-parts-orders'))
      return Array.isArray(saved) ? saved : []
    } catch { return [] }
  })

  const go = path => {
    window.history.pushState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const openCard = (event, index) => {
    event.preventDefault()
    if (featureId === 'promotions' && index === 2) {
      go('/reviews')
      return
    }
    go(`/profile/${featureId}/${index + 1}`)
  }

  const applyPromoCode = event => {
    event.preventDefault()
    const isValid = promoCode.trim().toLowerCase() === 'kgz0890'
    setPromoApplied(isValid)
    setPromoError(!isValid)
  }

  const saveSettings = event => {
    event?.preventDefault()
    const phoneDigits = phone.replace(/\D/g, '')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('Gmail дарегин туура киргизиңиз.')
      setStatusType('error')
      return
    }
    if (!/^[+()\d\s-]+$/.test(phone) || phoneDigits.length < 9 || phoneDigits.length > 15) {
      setStatus('Телефон номерин туура киргизиңиз.')
      setStatusType('error')
      return
    }
    if ((password || passwordConfirm) && password.length < 8) {
      setStatus('Жаңы пароль кеминде 8 белгиден турушу керек.')
      setStatusType('error')
      return
    }
    if ((password || passwordConfirm) && password !== passwordConfirm) {
      setStatus('Жаңы пароль менен тастыктоо дал келген жок.')
      setStatusType('error')
      return
    }
    const savedPassword = localStorage.getItem('auto-parts-profile-password')
    if (password && savedPassword && currentPassword !== savedPassword) {
      setStatus('Учурдагы пароль туура эмес.')
      setStatusType('error')
      return
    }
    localStorage.setItem('auto-parts-profile-email', email.trim())
    localStorage.setItem('auto-parts-registration-email', email.trim())
    localStorage.setItem('auto-parts-profile-phone', phone.trim())
    localStorage.setItem('auto-parts-registration-phone', phone.trim())
    if (password) localStorage.setItem('auto-parts-profile-password', password)
    setCurrentPassword('')
    setPassword('')
    setPasswordConfirm('')
    setStatus('Маалымат сакталды.')
    setStatusType('success')
    window.dispatchEvent(new CustomEvent('auto-parts-profile-updated'))
  }

  const featureAction = () => {
    if (featureId === 'catalog') go('/brands')
    else if (featureId === 'order' || featureId === 'status') window.dispatchEvent(new CustomEvent('auto-parts-open-cart'))
    else go('/contact')
  }

  return <section className="bg-paper px-4 py-12 md:px-[8.5%] md:py-16">
    <div className="mx-auto max-w-[1100px]">
      <button type="button" onClick={() => go(detailCard ? `/profile/${featureId}` : '/profile')} className="inline-flex items-center gap-2 text-xs font-extrabold text-neutral-500 transition hover:text-[#a9cf22]">
        <ArrowRight className="h-4 w-4 rotate-180" /> {detailCard ? featureId === 'status' ? 'Буйрутма статусуна кайтуу' : featureId === 'catalog' ? 'Артка кайтуу' : p.backToSection : copy.back}
      </button>
      <header className="mb-8 mt-8 border-b border-neutral-300 pb-6">
        <p className="mb-3 text-[10px] font-extrabold tracking-[3px] text-neutral-500">{copy.eyebrow}</p>
        <h1 className="font-display text-[32px] font-semibold uppercase md:text-[46px]">{detailCard?.title || copy.title}</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-neutral-600">{detailCard?.subtitle || copy.description}</p>
      </header>

      {detailCard && featureId === 'catalog' && cardIndex === 0 ? <CatalogCategoryManager />
      : detailCard && featureId === 'catalog' && cardIndex === 1 ? <CatalogProductManager />
      : detailCard && featureId === 'catalog' && cardIndex === 2 ? <TelegramMenuManager />
      : detailCard && featureId === 'catalog' && cardIndex === 3 ? <TelegramShowcaseManager />
      : detailCard && featureId === 'status' && cardIndex === 0 ? <StatusOrdersPanel orders={orders} onOpenCart={() => window.dispatchEvent(new CustomEvent('auto-parts-open-cart'))} />
      : detailCard && featureId === 'status' && cardIndex === 1 ? <StatusDeliveryPanel orders={orders} onOpenCart={() => window.dispatchEvent(new CustomEvent('auto-parts-open-cart'))} />
      : detailCard && featureId === 'status' && cardIndex === 2 ? <StatusHistoryPanel orders={orders} />
      : detailCard && featureId === 'settings' && cardIndex === 0 ? <SettingsNotificationsPanel phone={phone} />
      : detailCard && featureId === 'settings' && cardIndex === 2 ? <SettingsPhoneForm phone={phone} onPhoneVerified={setPhone} />
      : detailCard && featureId === 'settings' ? <SettingsAccountForm email={email} setEmail={setEmail} phone={phone} currentPassword={currentPassword} setCurrentPassword={setCurrentPassword} password={password} setPassword={setPassword} passwordConfirm={passwordConfirm} setPasswordConfirm={setPasswordConfirm} onSave={saveSettings} status={status} statusType={statusType} />
      : detailCard && featureId === 'promotions' && cardIndex === 0 ? <section className="max-w-3xl border border-neutral-300 bg-white p-6 shadow-sm md:p-8">
        <img src={products[0].image} alt="Автотетик" className="mb-6 h-56 w-full object-cover md:h-72" />
        <h2 className="font-display text-xl font-semibold uppercase">Промокод kgz0890</h2>
        <p className="mt-3 text-sm leading-7 text-neutral-600">Промокодду киргизип же басып, товарга 10% арзандатуу алыңыз.</p>
        <form onSubmit={applyPromoCode} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input value={promoCode} onChange={event => { setPromoCode(event.target.value); setPromoApplied(false); setPromoError(false) }} placeholder="Промокод" className="h-12 min-w-0 flex-1 border border-neutral-300 px-4 text-sm outline-none focus:border-[#a9cf22]" />
          <button type="submit" className="h-12 bg-[#a9cf22] px-5 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">Колдонуу</button>
        </form>
        <button type="button" onClick={() => { setPromoCode('kgz0890'); setPromoApplied(true); setPromoError(false) }} className="mt-3 text-sm font-extrabold text-[#7a9900] underline underline-offset-4">kgz0890 кодун колдонуу</button>
        {promoError && <p role="status" className="mt-3 text-sm text-red-600">Промокод туура эмес. kgz0890 кодун текшериңиз.</p>}
        <div className="mt-5 border-t border-neutral-200 pt-4">
          <p className="text-xs font-bold text-neutral-500">{products[0].name}</p>
          {promoApplied ? <div className="mt-2 flex flex-wrap items-baseline gap-3"><span className="text-sm text-neutral-400 line-through">32 900 сом</span><strong className="text-2xl font-extrabold text-[#7a9900]">29 610 сом</strong><span className="text-xs font-bold text-[#7a9900]">10% арзандатуу колдонулду</span></div> : <p className="mt-2 text-2xl font-extrabold text-[#151b25]">32 900 сом</p>}
        </div>
      </section> : detailCard && featureId === 'promotions' && cardIndex === 1 ? <section className="max-w-3xl border border-neutral-300 bg-white p-6 shadow-sm md:p-8">
        <img src={products[0].image} alt="Акциядагы автотетик" className="mb-6 h-56 w-full object-cover md:h-72" />
        <p className="inline-flex bg-[#f7fce8] px-4 py-2 text-2xl font-extrabold text-[#7a9900]">2 + 1</p>
        <h2 className="mt-4 font-display text-xl font-semibold uppercase">Эки товар алыңыз — үчүнчүсү белек!</h2>
        <p className="mt-3 text-sm leading-7 text-neutral-600">Эки товар сатып алганда, үчүнчү товар бонус катары акысыз кошулат.</p>
        <button type="button" onClick={() => go('/catalog')} className="mt-6 h-12 bg-[#a9cf22] px-6 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">Товарларды көрүү</button>
      </section> : detailCard ? <section className="max-w-3xl border border-neutral-300 bg-white p-6 shadow-sm md:p-8">
        <div className="mb-5 grid h-14 w-14 place-items-center border border-neutral-200 bg-[#f7f8f4]">
          <DetailIcon className="h-7 w-7 text-[#151b25]" strokeWidth={1.7} />
        </div>
        <h2 className="font-display text-xl font-semibold uppercase">{detailCard.title}</h2>
        <p className="mt-3 text-sm leading-7 text-neutral-600">{detailCard.subtitle}</p>
        <p className="mt-5 border-l-2 border-[#a9cf22] bg-[#f7f8f4] px-4 py-3 text-sm leading-6 text-neutral-600">{p.cardPageNote}</p>
        <button type="button" onClick={() => go(`/profile/${featureId}`)} className="mt-6 h-12 bg-[#a9cf22] px-6 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">{p.openSection}</button>
      </section> : featureId === 'settings' ? <>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {copy.cards.map((card, index) => {
            const CardIcon = cardIconSets.settings[index] || Settings
            return <a key={card.title} href={`/profile/${featureId}/${index + 1}`} onClick={event => openCard(event, index)} className="group block cursor-pointer border border-[#263043] bg-[#151b25] p-5 text-white transition hover:-translate-y-0.5 hover:border-[#a9cf22] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a9cf22]">
              <CardIcon className="mb-4 h-6 w-6 text-[#a9cf22]" strokeWidth={1.7} />
              <h2 className="text-sm font-extrabold uppercase">{card.title}</h2>
              <p className="mt-2 min-h-[48px] text-xs leading-6 text-[#aab5c8]">{card.subtitle}</p>
            </a>
          })}
        </div>
      </> : featureId === 'status' ? <>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {copy.cards.map((card, index) => {
            const CardIcon = cardIconSets.status[index] || Truck
            return <a key={card.title} href={`/profile/${featureId}/${index + 1}`} onClick={event => openCard(event, index)} className="group block cursor-pointer border border-[#263043] bg-[#151b25] p-5 text-white transition hover:-translate-y-0.5 hover:border-[#a9cf22] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a9cf22]">
              <CardIcon className="mb-4 h-6 w-6 text-[#a9cf22]" strokeWidth={1.7} />
              <h2 className="text-sm font-extrabold uppercase">{card.title}</h2>
              <p className="mt-2 min-h-[48px] text-xs leading-6 text-[#aab5c8]">{card.subtitle}</p>
            </a>
          })}
        </div>
      </> : featureId === 'booking' ? null : featureId === 'payment' ? <PaymentCards cards={copy.cards} featureId={featureId} openCard={openCard} cardIconSets={cardIconSets} /> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {copy.cards.map((card, index) => {
          const CardIcon = cardIconSets[featureId]?.[index] || Store
          return <a key={card.title} href={`/profile/${featureId}/${index + 1}`} onClick={event => openCard(event, index)} className="group block cursor-pointer border border-neutral-300 bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#a9cf22] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a9cf22]">
            <CardIcon className="mb-4 h-6 w-6 text-[#151b25] transition group-hover:text-[#a9cf22]" strokeWidth={1.7} />
            <h2 className="text-sm font-extrabold uppercase">{card.title}</h2>
            <p className="mt-2 min-h-[48px] text-xs leading-6 text-neutral-600">{card.subtitle}</p>
          </a>
        })}
      </div>}

      {!detailCard && featureId === 'booking' && <BookingWidget />}

      {!detailCard && featureId !== 'settings' && featureId !== 'booking' && featureId !== 'payment' && <button type="button" onClick={featureAction} className="mt-6 h-12 bg-[#a9cf22] px-6 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">{copy.action}</button>}
      {!detailCard && featureId === 'payment' && <button type="button" onClick={featureAction} className="mt-6 h-12 bg-[#a9cf22] px-6 text-xs font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">{copy.action}</button>}
    </div>
  </section>
}

export default function App() { return <LanguageProvider><CartProvider><AppContent /></CartProvider></LanguageProvider> }
