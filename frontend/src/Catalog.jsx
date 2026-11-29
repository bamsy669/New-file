import { useEffect, useMemo, useState } from 'react'
import { Heart, Search, SlidersHorizontal, ShoppingCart, Star } from 'lucide-react'
import { useCart } from './CartContext'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

const fallbackProducts = [
  { id: 1, name: 'Томоз колодкасы Premium', category_name: 'Томоз системасы', brand_name: 'BREMBO', price: '8900', rating: 4.9, image: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=800&q=85' },
  { id: 2, name: 'Синтетикалык мотор майы 5W-40', category_name: 'Мотор запчастары', brand_name: 'MOBIL 1', price: '4250', rating: 4.8, image: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=800&q=85' },
  { id: 3, name: 'Аккумулятор 75 Ah', category_name: 'Аккумуляторлор', brand_name: 'VARTA', price: '12500', rating: 4.7, image: 'https://images.unsplash.com/photo-1615906655593-ad0386982a0f?auto=format&fit=crop&w=800&q=85' },
]

export default function Catalog() {
  const [products, setProducts] = useState(fallbackProducts)
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('auto-parts-favorites')) || [] } catch { return [] }
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedBrands, setSelectedBrands] = useState([])
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selectedCategoryDetail, setSelectedCategoryDetail] = useState(null)
  const { addItem } = useCart()

  useEffect(() => {
    const handleSearch = event => setSearch(event.detail || '')

    window.addEventListener('auto-parts-search', handleSearch)
    return () => window.removeEventListener('auto-parts-search', handleSearch)
  }, [])

  useEffect(() => {
    const handleCategory = event => {
      const category = event.detail
      setSelectedCategoryDetail(category)
      const localizedName = category.name
      setSelectedCategories(current => current.length === 1 && current[0] === localizedName ? current : [localizedName])
    }

    window.addEventListener('auto-parts-category', handleCategory)
    return () => window.removeEventListener('auto-parts-category', handleCategory)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      try {
        setLoading(true)
        setError('')
        const response = await fetch(`${API_BASE_URL}/products/`, { signal: controller.signal })
        if (!response.ok) throw new Error(`API response: ${response.status}`)
        const data = await response.json()
        setProducts(Array.isArray(data) ? data : data.results || [])
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError('Товардын тизмеси серверден жүктөлгөн жок. Демонстрациялык товарлар көрсөтүлүп турат.')
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
    return () => controller.abort()
  }, [])

  const categories = useMemo(() => [...new Set(products.map(product => product.category_name || product.category?.name).filter(Boolean))], [products])
  const brands = useMemo(() => [...new Set(products.map(product => product.brand_name || product.brand?.name).filter(Boolean))], [products])

  const filteredProducts = useMemo(() => products.filter(product => {
    const name = (product.name || product.title || '').toLowerCase()
    const category = product.category_name || product.category?.name || ''
    const brand = product.brand_name || product.brand?.name || ''
    const matchesSearch = name.includes(search.trim().toLowerCase())
    const matchesCategory = !selectedCategories.length || selectedCategories.includes(category)
    const matchesBrand = !selectedBrands.length || selectedBrands.includes(brand)
    return matchesSearch && matchesCategory && matchesBrand
  }), [products, search, selectedCategories, selectedBrands])

  const toggleFilter = (value, selected, setSelected) => {
    setSelected(selected.includes(value) ? selected.filter(item => item !== value) : [...selected, value])
  }

  const clearFilters = () => {
    setSearch('')
    setSelectedCategories([])
    setSelectedBrands([])
  }

  const toggleFavorite = product => {
    const name = product.name || product.title
    setFavorites(current => {
      const updated = current.some(item => item.name === name)
        ? current.filter(item => item.name !== name)
        : [...current, { name, image: product.image, price: product.price, brand: product.brand_name || product.brand?.name }]
      localStorage.setItem('auto-parts-favorites', JSON.stringify(updated))
      window.dispatchEvent(new CustomEvent('auto-parts-favorites'))
      return updated
    })
  }

  return <section id="catalog" className="bg-paper px-4 py-16 md:px-[8.5%] md:py-24">
    <div className="mx-auto max-w-[1600px]">
      {selectedCategoryDetail && <div className="relative mb-7 h-[130px] overflow-hidden bg-ink md:h-[180px]"><img src={selectedCategoryDetail.image} alt={selectedCategoryDetail.name} className="h-full w-full object-cover opacity-55" /><div className="absolute inset-0 flex items-center bg-gradient-to-r from-black/90 to-transparent px-5 md:px-8"><div><p className="mb-2 text-[9px] font-extrabold tracking-[3px] text-neutral-300">ТАҢДАЛГАН КАТЕГОРИЯ</p><h2 className="font-display text-2xl font-semibold uppercase text-white md:text-4xl">{selectedCategoryDetail.name}</h2></div></div></div>}
      <div className="mb-8 flex items-end justify-between">
        <div><p className="mb-3 text-[10px] font-extrabold tracking-[3px] text-neutral-500">БАРДЫК ЗАПЧАСТАР</p><h2 className="font-display text-[34px] font-semibold uppercase md:text-[46px]">Каталог</h2></div>
        <button type="button" onClick={() => setFiltersOpen(!filtersOpen)} className="flex h-11 items-center gap-2 border border-neutral-300 bg-white px-4 text-xs font-bold lg:hidden"><SlidersHorizontal className="h-4 w-4" /> Фильтр</button>
      </div>

      <label className="mb-8 flex h-14 items-center gap-3 border border-neutral-300 bg-white px-5">
        <Search className="h-5 w-5" />
        <input value={search} onChange={event => setSearch(event.target.value)} className="h-full w-full border-0 bg-transparent text-sm outline-none" placeholder="Товардын атын издөө" />
      </label>

      {error && <div className="mb-6 border-l-2 border-ink bg-white px-4 py-3 text-xs text-neutral-600">{error}</div>}

      <div className="grid items-start gap-8 lg:grid-cols-[220px_1fr]">
        <aside className={`${filtersOpen ? 'block' : 'hidden'} border border-neutral-300 bg-white p-5 lg:block`}>
          <div className="mb-6 flex items-center justify-between"><h3 className="text-sm font-extrabold">Фильтрлер</h3><button type="button" onClick={clearFilters} className="text-[10px] font-bold underline">Тазалоо</button></div>
          <FilterGroup title="Категория" items={categories} selected={selectedCategories} onToggle={value => toggleFilter(value, selectedCategories, setSelectedCategories)} />
          <FilterGroup title="Машина маркасы" items={brands} selected={selectedBrands} onToggle={value => toggleFilter(value, selectedBrands, setSelectedBrands)} />
        </aside>

        <div>
          {loading && <p className="mb-4 text-xs text-neutral-500">Товарлар жүктөлүүдө...</p>}
          <div className="mb-5 text-xs text-neutral-500">{filteredProducts.length} товар табылды</div>
          {filteredProducts.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map(product => {
              const category = product.category_name || product.category?.name || ''
              const brand = product.brand_name || product.brand?.name || 'Auto Parts'
              const image = product.image || 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=85'
              return <article key={product.id} className="group bg-white">
                <div className="relative h-[260px] overflow-hidden bg-neutral-200"><img src={image} alt={product.name || product.title} className="h-full w-full object-cover saturate-[.75] transition duration-500 group-hover:scale-[1.03]" /><button type="button" onClick={() => toggleFavorite(product)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center"><Heart className={`h-5 w-5 text-white ${favorites.some(item => item.name === (product.name || product.title)) ? 'fill-white' : ''}`} /></button></div>
                <div className="p-5"><p className="mb-2 text-[9px] font-extrabold uppercase tracking-wider text-neutral-500">{brand} · {category}</p><h3 className="min-h-[44px] text-sm font-bold leading-relaxed">{product.name || product.title}</h3>
                  <div className="mt-4 flex items-center gap-1 text-xs"><Star className="h-4 w-4 fill-ink" /><strong>{Number(product.rating || 0).toFixed(1)}</strong></div>
                  <div className="mt-5 flex items-end justify-between"><strong className="font-display text-[22px]">{Number(product.price).toLocaleString('ky-KG')} <small className="text-[10px]">сом</small></strong><button type="button" onClick={() => window.dispatchEvent(new CustomEvent('auto-parts-add-to-cart-request', { detail: { ...product, name: product.name || product.title, brand_name: brand } }))} className="grid h-11 w-11 place-items-center bg-ink text-white transition hover:scale-[1.03]" aria-label="Себетке кошуу"><ShoppingCart className="h-5 w-5" /></button></div>
                </div>
              </article>
            })}
          </div> : <div className="border border-neutral-300 bg-white py-20 text-center text-sm text-neutral-500">Тандаган чыпкаларга товар табылган жок.</div>}
        </div>
      </div>
    </div>
  </section>
}

function FilterGroup({ title, items, selected, onToggle }) {
  return <fieldset className="mb-7 border-0 p-0"><legend className="mb-3 text-xs font-extrabold">{title}</legend><div className="space-y-2.5">{items.map(item => <label key={item} className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-600"><input type="checkbox" checked={selected.includes(item)} onChange={() => onToggle(item)} className="h-4 w-4 accent-ink" />{item}</label>)}</div></fieldset>
}
