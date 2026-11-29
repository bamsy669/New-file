import { ArrowLeft, ArrowRight, CarFront, MapPin, CalendarDays } from 'lucide-react'
import { useTranslation } from './i18n'
import { getVehicleBrand, vehicleBrands } from './vehicleData'

function navigate(event, path) {
  event.preventDefault()
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

// public/ папкасындагы реалдуу логотип сүрөттөрү
const brandLogos = {
  toyota:          <img src="/toyota.png"       alt="Toyota"       className="h-14 w-14 object-contain" />,
  hyundai:         <img src="/Hyunda.webp"      alt="Hyundai"      className="h-14 w-14 object-contain" />,
  kia:             <img src="/kia.png"          alt="Kia"          className="h-14 w-14 object-contain" />,
  chevrolet:       <img src="/shevrole.webp"    alt="Chevrolet"    className="h-14 w-14 object-contain" />,
  nissan:          <img src="/nissan.webp"      alt="Nissan"       className="h-14 w-14 object-contain" />,
  'mercedes-benz': <img src="/Mersedes.webp"    alt="Mercedes-Benz" className="h-14 w-14 object-contain" />,
  bmw:             <img src="/BMW.webp"         alt="BMW"          className="h-14 w-14 object-contain" />,
  volkswagen:      <img src="/Volkswagen.webp"  alt="Volkswagen"   className="h-14 w-14 object-contain" />,
  lexus:           <img src="/Lexus.webp"       alt="Lexus"        className="h-14 w-14 object-contain" />,
  honda:           <img src="/Hondai.webp"      alt="Honda"        className="h-14 w-14 object-contain" />,
  mitsubishi:      <img src="/Misubishi.webp"   alt="Mitsubishi"   className="h-14 w-14 object-contain" />,
  subaru:          <img src="/Subaru.webp"      alt="Subaru"       className="h-14 w-14 object-contain" />,
}

function BrandLink({ brand, copy }) {
  const logo = brandLogos[brand.slug]
  return <a
    key={brand.slug}
    href={`/brands/${brand.slug}`}
    onClick={event => navigate(event, `/brands/${brand.slug}`)}
    className="group flex flex-col items-center justify-center gap-3 border border-neutral-200 bg-white px-4 py-6 text-center transition hover:-translate-y-0.5 hover:border-[#a9cf22] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a9cf22]"
    aria-label={`${copy.openBrand}: ${brand.name}`}
  >
    <span className="flex items-center justify-center opacity-70 transition group-hover:opacity-100 group-hover:scale-105">
      {logo ?? <span className="font-display text-sm font-bold uppercase tracking-[1.5px] text-neutral-600">{brand.logo}</span>}
    </span>
    <span className="text-[11px] font-medium text-neutral-500 group-hover:text-neutral-800">{brand.name}</span>
  </a>
}

export function VehicleBrandPicker() {
  const { t } = useTranslation()
  const copy = t.vehicleDirectory

  return <section id="brand-picker" className="bg-paper px-4 py-12 md:px-[8.5%] md:py-16">
    <div className="mx-auto max-w-[1500px]">
      <header className="mb-6 border-b border-neutral-300 pb-5">
        <p className="mb-2 text-[10px] font-extrabold tracking-[3px] text-neutral-500">{copy.eyebrow}</p>
        <h2 className="font-display text-[30px] font-semibold uppercase md:text-[40px]">{copy.title}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">{copy.description}</p>
      </header>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {vehicleBrands.map(brand => <BrandLink key={brand.slug} brand={brand} copy={copy} />)}
      </div>
    </div>
  </section>
}

function VehicleModelCard({ car, copy, locale, currency }) {
  const price = `${new Intl.NumberFormat(locale).format(car.price[0])} - ${new Intl.NumberFormat(locale).format(car.price[1])} ${currency}`

  return <article className="overflow-hidden border border-neutral-300 bg-white">
    <div className="relative h-56 bg-neutral-100 md:h-64">
      <img src={car.image} alt={car.name} loading="lazy" className="h-full w-full object-cover" />
      <span className="absolute bottom-3 left-3 bg-[#151b25]/90 px-3 py-1.5 text-[10px] font-bold text-white">{copy.years}: {car.years}</span>
    </div>
    <div className="p-5">
      <h3 className="font-display text-xl font-semibold uppercase">{car.name}</h3>
      <p className="mt-2 text-xs leading-6 text-neutral-600">{copy.modelOverview[car.body]}</p>
      <p className="mt-4 text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">{copy.price}</p>
      <p className="mt-1 font-display text-lg font-semibold text-[#779b12]">{price}</p>
      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-neutral-200 pt-4 text-xs">
        <div>
          <dt className="text-neutral-500">{copy.generation}</dt>
          <dd className="mt-1 font-bold">{car.generation}</dd>
        </div>
        <div>
          <dt className="text-neutral-500">{copy.body}</dt>
          <dd className="mt-1 font-bold">{copy.bodyTypes[car.body]}</dd>
        </div>
        <div>
          <dt className="text-neutral-500">{copy.engine}</dt>
          <dd className="mt-1 font-bold">{car.engine}</dd>
        </div>
        <div>
          <dt className="text-neutral-500">{copy.powertrain}</dt>
          <dd className="mt-1 font-bold">{car.powertrains.map(type => copy.powertrains[type]).join(' / ')}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-neutral-500">{copy.drivetrain}</dt>
          <dd className="mt-1 font-bold">{car.drivetrain}</dd>
        </div>
      </dl>
      <a href={car.article} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1 text-[10px] font-bold text-neutral-500 underline decoration-neutral-300 underline-offset-4 transition hover:text-[#779b12]">
        {copy.source}<ArrowRight className="h-3 w-3" />
      </a>
    </div>
  </article>
}

export function VehicleBrandPage({ slug }) {
  const { language, t } = useTranslation()
  const copy = t.vehicleDirectory
  const brand = getVehicleBrand(slug)
  const locale = language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-US' : 'ky-KG'

  if (!brand) {
    return <section className="bg-paper px-4 py-12 md:px-[8.5%] md:py-16">
      <div className="mx-auto max-w-[1200px]">
        <a href="/#brand-picker" className="inline-flex items-center gap-2 text-xs font-extrabold text-neutral-500 transition hover:text-[#a9cf22]">
          <ArrowLeft className="h-4 w-4" /> {copy.back}
        </a>
        <h1 className="mb-6 mt-8 font-display text-3xl font-semibold uppercase">{copy.unknownBrand}</h1>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {vehicleBrands.map(item => <BrandLink key={item.slug} brand={item} copy={copy} />)}
        </div>
      </div>
    </section>
  }

  const returnToBrands = event => {
    event.preventDefault()
    window.history.pushState({}, '', '/#brand-picker')
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.requestAnimationFrame(() => document.getElementById('brand-picker')?.scrollIntoView({ behavior: 'smooth' }))
  }

  return <section className="bg-paper px-4 py-12 md:px-[8.5%] md:py-16">
    <div className="mx-auto max-w-[1500px]">
      <a href="/#brand-picker" onClick={returnToBrands} className="inline-flex items-center gap-2 text-xs font-extrabold text-neutral-500 transition hover:text-[#a9cf22]">
        <ArrowLeft className="h-4 w-4" /> {copy.back}
      </a>
      <header className="mb-8 mt-8 border-b border-neutral-300 pb-6">
        <p className="mb-2 text-[10px] font-extrabold tracking-[3px] text-neutral-500">{copy.eyebrow}</p>
        <h1 className="font-display text-[34px] font-semibold uppercase md:text-[48px]">{brand.name}</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-neutral-600">{brand.summary[language]}</p>
        <div className="mt-5 flex flex-wrap gap-3 text-xs">
          <span className="inline-flex items-center gap-2 border border-neutral-300 bg-white px-3 py-2"><CalendarDays className="h-4 w-4 text-[#89ae18]" />{copy.founded}: <strong>{brand.founded}</strong></span>
          <span className="inline-flex items-center gap-2 border border-neutral-300 bg-white px-3 py-2"><MapPin className="h-4 w-4 text-[#89ae18]" />{copy.origin}: <strong>{copy.countries[brand.country]}</strong></span>
        </div>
        <a href={brand.article} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-[10px] font-bold text-neutral-500 underline decoration-neutral-300 underline-offset-4 transition hover:text-[#779b12]">
          {copy.history}<ArrowRight className="h-3 w-3" />
        </a>
      </header>

      <div className="mb-5 flex items-center gap-3">
        <CarFront className="h-6 w-6 text-[#89ae18]" />
        <h2 className="font-display text-2xl font-semibold uppercase">{copy.models}</h2>
      </div>
      <div className="mb-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {brand.models.map(car => <VehicleModelCard key={car.name} car={car} copy={copy} locale={locale} currency={t.productControls.currency} />)}
      </div>
      <p className="mb-12 border-l-2 border-[#a9cf22] bg-white px-4 py-3 text-xs leading-6 text-neutral-600">{copy.priceNote}</p>

      <div className="border-t border-neutral-300 pt-8">
        <h2 className="mb-4 font-display text-xl font-semibold uppercase">{copy.otherBrands}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {vehicleBrands.filter(item => item.slug !== brand.slug).map(item => <BrandLink key={item.slug} brand={item} copy={copy} />)}
        </div>
      </div>
    </div>
  </section>
}
