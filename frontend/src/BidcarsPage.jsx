import { useState } from 'react'
import { Search, Menu, X, ChevronDown, User, LogIn, Globe, ArrowRight, Check, Ship, FileCheck, TrendingUp, Award, Car } from 'lucide-react'
import { useTranslation } from './i18n'

function navigate(event, path) {
  event.preventDefault()
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function BidcarsPage() {
  const { language, setLanguage, t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  const [searchForm, setSearchForm] = useState({
    brand: '',
    model: '',
    yearFrom: '',
    yearTo: '',
    vinLot: '',
    auction: 'all',
  })

  const languages = [
    { code: 'ky', label: 'Кыргызча', flag: '????' },
    { code: 'ru', label: 'Русский', flag: '????' },
    { code: 'en', label: 'English', flag: '????' },
  ]

  const copy = {
    ky: {
      siteName: 'BIDCARS',
      tagline: 'Контейнерлерди импорттоо жана аукцион унаалары',
      menu: ['Башкы бет', 'Аукциондор', 'Кантип иштейт', 'Биз жөнүндө', 'Байланыш'],
      login: 'Кирүү',
      register: 'Катталуу',
      heroTitle: 'АМЕРИКАДАН УНААларды ИМПОРТТОО',
      heroAccent: 'ЭҢ ТАЖРЫЙБАЛУУ КЫЗМАТ',
      heroSubtitle: 'Copart жана IAAI аукциондорунан контейнерлерди жана унааларды ишенимдүү жана тез импорттоо',
      ctaPrimary: 'Издөө баштоо',
      ctaSecondary: 'Кантип иштейт',
      searchTitle: 'Аукциондордон унаа издөө',
      brand: 'Марка',
      model: 'Модель',
      yearFrom: 'Жылы башталышы',
      yearTo: 'Жылы аягы',
      vinLot: 'VIN / Лот номери',
      auction: 'Аукцион',
      auctionAll: 'Бардыгы',
      searchButton: 'Издөө',
      benefitsTitle: 'Биздин артыкчылыктар',
      benefits: [
        { title: 'Эксперттик көмөк', desc: '10+ жылдык тажрыйба' },
        { title: 'Тез жеткирүү', desc: 'Контейнер 25-30 күндө' },
        { title: 'Толук документтер', desc: 'Бардык расмий жазуулар' },
        { title: 'Сапаттуу текшерүү', desc: 'Ар бир унааны карап текшеребиз' },
      ],
    },
    ru: {
      siteName: 'BIDCARS',
      tagline: 'Импорт контейнеров и аукционных авто',
      menu: ['Главная', 'Аукционы', 'Как работает', 'О нас', 'Контакты'],
      login: 'Войти',
      register: 'Регистрация',
      heroTitle: 'ИМПОРТ АВТО ИЗ США',
      heroAccent: 'САМЫЙ ОПЫТНЫЙ СЕРВИС',
      heroSubtitle: 'Надежный и быстрый импорт контейнеров и авто с аукционов Copart и IAAI',
      ctaPrimary: 'Начать поиск',
      ctaSecondary: 'Как работает',
      searchTitle: 'Поиск авто на аукционах',
      brand: 'Марка',
      model: 'Модель',
      yearFrom: 'Год от',
      yearTo: 'Год до',
      vinLot: 'VIN / Лот номер',
      auction: 'Аукцион',
      auctionAll: 'Все',
      searchButton: 'Искать',
      benefitsTitle: 'Наши преимущества',
      benefits: [
        { title: 'Экспертная помощь', desc: '10+ лет опыта' },
        { title: 'Быстрая доставка', desc: 'Контейнер за 25-30 дней' },
        { title: 'Полные документы', desc: 'Все официальные бумаги' },
        { title: 'Проверка качества', desc: 'Инспектируем каждое авто' },
      ],
    },
    en: {
      siteName: 'BIDCARS',
      tagline: 'Container import & auction vehicles',
      menu: ['Home', 'Auctions', 'How it works', 'About', 'Contact'],
      login: 'Sign In',
      register: 'Sign Up',
      heroTitle: 'CAR IMPORT FROM USA',
      heroAccent: 'MOST EXPERIENCED SERVICE',
      heroSubtitle: 'Reliable and fast container and vehicle import from Copart and IAAI auctions',
      ctaPrimary: 'Start search',
      ctaSecondary: 'How it works',
      searchTitle: 'Search auction vehicles',
      brand: 'Brand',
      model: 'Model',
      yearFrom: 'Year from',
      yearTo: 'Year to',
      vinLot: 'VIN / Lot number',
      auction: 'Auction',
      auctionAll: 'All',
      searchButton: 'Search',
      benefitsTitle: 'Our advantages',
      benefits: [
        { title: 'Expert assistance', desc: '10+ years experience' },
        { title: 'Fast delivery', desc: 'Container in 25-30 days' },
        { title: 'Full documentation', desc: 'All official papers' },
        { title: 'Quality inspection', desc: 'We check every vehicle' },
      ],
    },
  }

  const c = copy[language] || copy.en

  const handleSearch = (e) => {
    e.preventDefault()
    console.log('Search:', searchForm)
    // TODO: Navigate to results page
  }

  return <div className="min-h-screen bg-paper">
    {/* Header */}
    <header className="relative z-30 bg-[#151b25] text-white">
      <div className="mx-auto max-w-[1600px] px-4 md:px-[2.5%]">
        {/* Top bar */}
        <div className="flex h-[72px] items-center justify-between border-b border-neutral-800">
          <a href="/bidcars" className="flex items-center gap-2.5 font-display text-[21px] font-semibold">
            <Car className="h-9 w-9 text-[#a9cf22]" />
            <span>{c.siteName}</span>
          </a>

          {/* Desktop menu */}
          <nav className="hidden items-center gap-6 md:flex">
            {c.menu.map((item, idx) => (
              <a key={idx} href="#" className="text-[13px] font-bold text-neutral-200 transition hover:text-[#a9cf22]">{item}</a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <div className="relative z-[60]">
              <button onClick={() => setLanguageOpen(!languageOpen)} className="flex h-10 items-center gap-1 px-2 text-xs font-extrabold" aria-label="Language">
                <Globe className="h-4 w-4" />
                {language.toUpperCase()}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {languageOpen && <div className="absolute right-0 top-12 z-[100] w-40 rounded-sm border border-neutral-700 bg-[#171717] p-2 text-white shadow-2xl">
                {languages.map(item => (
                  <button key={item.code} onClick={() => { setLanguage(item.code); setLanguageOpen(false) }} className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-xs transition ${language === item.code ? 'bg-[#a9cf22] font-extrabold text-[#151b25]' : 'text-neutral-200 hover:bg-[#1d2635]'}`}>
                    <span>{item.flag} {item.label}</span>
                    {language === item.code && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>}
            </div>
            <button className="flex h-10 items-center gap-2 border border-neutral-700 px-4 text-sm font-bold transition hover:border-[#a9cf22] hover:text-[#a9cf22]">
              <LogIn className="h-4 w-4" />
              <span className="hidden md:inline">{c.login}</span>
            </button>
            <button className="flex h-10 items-center gap-2 bg-[#a9cf22] px-4 text-sm font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">
              <User className="h-4 w-4" />
              <span className="hidden md:inline">{c.register}</span>
            </button>
            <button onClick={() => setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center md:hidden">
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && <nav className="border-t border-neutral-800 py-4 md:hidden">
          {c.menu.map((item, idx) => (
            <a key={idx} href="#" className="block py-3 text-sm font-bold text-neutral-200 hover:text-[#a9cf22]">{item}</a>
          ))}
        </nav>}

        {/* Tagline */}
        <div className="hidden h-12 items-center md:flex">
          <p className="text-xs font-semibold tracking-wide text-neutral-400">{c.tagline}</p>
        </div>
      </div>
    </header>

    {/* Hero */}
    <section className="relative overflow-hidden bg-[#0a1020]" style={{ minHeight: '540px' }}>
      <img src="https://images.unsplash.com/photo-1619405399517-d7fce0f13302?auto=format&fit=crop&w=1800&q=90" alt="Auction cars" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#080f1e] via-[#080f1ee6] to-transparent" />
      <div className="relative z-10 mx-auto flex h-full min-h-[540px] max-w-[1600px] flex-col justify-center px-4 py-20 text-white md:px-[2.5%] md:py-24">
        <p className="mb-5 text-[11px] font-extrabold tracking-[3px] text-[#a9cf22]">BIDCARS — {c.tagline.toUpperCase()}</p>
        <h1 className="max-w-[760px] font-display text-[48px] font-bold uppercase leading-[0.94] md:text-[68px] lg:text-[76px]">
          <span className="block">{c.heroTitle}</span>
          <span className="mt-5 block text-[#a9cf22]">{c.heroAccent}</span>
        </h1>
        <p className="mb-10 mt-6 max-w-[580px] text-[15px] leading-7 text-neutral-200">{c.heroSubtitle}</p>
        <div className="flex flex-wrap gap-4">
          <button onClick={() => document.getElementById('search-block')?.scrollIntoView({ behavior: 'smooth' })} className="flex h-[56px] items-center justify-center gap-3 bg-[#a9cf22] px-10 text-[14px] font-extrabold text-[#111] transition hover:bg-[#b1e424]">
            <span>{c.ctaPrimary}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
          <button className="flex h-[56px] items-center justify-center gap-3 border-2 border-white px-10 text-[14px] font-extrabold text-white transition hover:bg-white hover:text-[#111]">
            <span>{c.ctaSecondary}</span>
          </button>
        </div>
      </div>
    </section>

    {/* Benefits bar */}
    <section className="bg-[#111827]">
      <div className="mx-auto grid max-w-[1600px] grid-cols-2 px-4 py-8 md:grid-cols-4 md:px-[2.5%]">
        {c.benefits.map((item, idx) => (
          <div key={idx} className={`flex flex-col items-center justify-center gap-2 py-4 text-center ${idx < c.benefits.length - 1 ? 'border-r border-[#263043]' : ''}`}>
            <Award className="h-8 w-8 text-[#a9cf22]" />
            <p className="text-xs font-extrabold text-white">{item.title}</p>
            <p className="text-[10px] text-neutral-400">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>

    {/* Search block */}
    <section id="search-block" className="bg-paper px-4 py-16 md:px-[2.5%] md:py-20">
      <div className="mx-auto max-w-[1100px]">
        <h2 className="mb-8 text-center font-display text-[32px] font-semibold uppercase md:text-[40px]">{c.searchTitle}</h2>
        <form onSubmit={handleSearch} className="rounded-sm border border-neutral-300 bg-white p-6 shadow-sm md:p-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Brand */}
            <div>
              <label className="mb-2 block text-xs font-bold text-neutral-700">{c.brand}</label>
              <select value={searchForm.brand} onChange={e => setSearchForm({ ...searchForm, brand: e.target.value })} className="h-12 w-full border border-neutral-300 px-4 text-sm focus:border-[#a9cf22] focus:outline-none">
                <option value="">— {c.brand} —</option>
                <option value="toyota">Toyota</option>
                <option value="honda">Honda</option>
                <option value="nissan">Nissan</option>
                <option value="ford">Ford</option>
                <option value="chevrolet">Chevrolet</option>
              </select>
            </div>
            {/* Model */}
            <div>
              <label className="mb-2 block text-xs font-bold text-neutral-700">{c.model}</label>
              <input value={searchForm.model} onChange={e => setSearchForm({ ...searchForm, model: e.target.value })} type="text" placeholder={c.model} className="h-12 w-full border border-neutral-300 px-4 text-sm focus:border-[#a9cf22] focus:outline-none" />
            </div>
            {/* Year from */}
            <div>
              <label className="mb-2 block text-xs font-bold text-neutral-700">{c.yearFrom}</label>
              <input value={searchForm.yearFrom} onChange={e => setSearchForm({ ...searchForm, yearFrom: e.target.value })} type="number" placeholder="2010" className="h-12 w-full border border-neutral-300 px-4 text-sm focus:border-[#a9cf22] focus:outline-none" />
            </div>
            {/* Year to */}
            <div>
              <label className="mb-2 block text-xs font-bold text-neutral-700">{c.yearTo}</label>
              <input value={searchForm.yearTo} onChange={e => setSearchForm({ ...searchForm, yearTo: e.target.value })} type="number" placeholder="2024" className="h-12 w-full border border-neutral-300 px-4 text-sm focus:border-[#a9cf22] focus:outline-none" />
            </div>
            {/* VIN/Lot */}
            <div>
              <label className="mb-2 block text-xs font-bold text-neutral-700">{c.vinLot}</label>
              <input value={searchForm.vinLot} onChange={e => setSearchForm({ ...searchForm, vinLot: e.target.value })} type="text" placeholder="VIN or lot #" className="h-12 w-full border border-neutral-300 px-4 text-sm focus:border-[#a9cf22] focus:outline-none" />
            </div>
            {/* Auction */}
            <div>
              <label className="mb-2 block text-xs font-bold text-neutral-700">{c.auction}</label>
              <select value={searchForm.auction} onChange={e => setSearchForm({ ...searchForm, auction: e.target.value })} className="h-12 w-full border border-neutral-300 px-4 text-sm focus:border-[#a9cf22] focus:outline-none">
                <option value="all">{c.auctionAll}</option>
                <option value="copart">Copart</option>
                <option value="iaai">IAAI</option>
              </select>
            </div>
          </div>
          <button type="submit" className="mt-6 flex h-14 w-full items-center justify-center gap-3 bg-[#a9cf22] text-[15px] font-extrabold text-[#151b25] transition hover:bg-[#b1e424]">
            <Search className="h-5 w-5" />
            {c.searchButton}
          </button>
        </form>
      </div>
    </section>

    {/* Footer */}
    <footer className="bg-[#151b25] px-4 py-12 text-white md:px-[2.5%]">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-8 flex items-center gap-2.5 font-display text-xl">
          <Car className="h-8 w-8 text-[#a9cf22]" />
          <span>{c.siteName}</span>
        </div>
        <p className="max-w-md text-sm leading-6 text-neutral-400">{c.tagline}</p>
        <div className="mt-8 border-t border-neutral-800 pt-8">
          <p className="text-xs text-neutral-500">© 2024 BIDCARS. All rights reserved.</p>
        </div>
      </div>
    </footer>
  </div>
}
