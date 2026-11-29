import { useEffect, useState } from 'react'
import { LayoutDashboard, Package, PackagePlus, Pencil, Search, ShoppingBag, Table2, Trash2, Users, X } from 'lucide-react'
import { useTranslation } from './i18n'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
const AUTH_TOKEN = import.meta.env.VITE_ADMIN_TOKEN || ''
const DEFAULT_PRODUCT_IMAGE = 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=85'

const fallbackCategories = [
  { id: 1, name: 'Sedan', description: 'Седан унаалар' },
  { id: 2, name: 'Кроссовер', description: 'Кроссовер унаалар' },
  { id: 3, name: 'Внедорожник', description: 'Внедорожник унаалар' },
  { id: 4, name: 'Пикап', description: 'Пикап унаалар' },
  { id: 5, name: 'Универсал', description: 'Универсал унаалар' },
  { id: 6, name: 'Хэтчбек', description: 'Хэтчбек унаалар' },
  { id: 7, name: 'Минивэн', description: 'Минивэн унаалар' },
  { id: 8, name: 'Купе', description: 'Купе унаалар' },
]

const fallbackBrands = [
  { id: 1, name: 'Toyota' },
  { id: 2, name: 'Hyundai' },
  { id: 3, name: 'Kia' },
  { id: 4, name: 'Chevrolet' },
  { id: 5, name: 'Nissan' },
  { id: 6, name: 'Mercedes-Benz' },
  { id: 7, name: 'BMW' },
  { id: 8, name: 'Volkswagen' },
  { id: 9, name: 'Lexus' },
  { id: 10, name: 'Honda' },
  { id: 11, name: 'Mitsubishi' },
  { id: 12, name: 'Subaru' },
]

const fallbackProducts = [
  { id: 1, name: 'Генератор Bosch Premium', category_name: 'Мотор запчастары', brand_name: 'BOSCH', price: 32900, stock: 12, rating: 5 },
  { id: 2, name: 'Тормоз диск комплекти', category_name: 'Томоз системасы', brand_name: 'BREMBO', price: 18400, stock: 18, rating: 5 },
  { id: 3, name: 'Мотор майы Mobil 1', category_name: 'Мотор запчастары', brand_name: 'MOBIL 1', price: 4250, stock: 42, rating: 5 },
  { id: 4, name: 'Свечалар комплекти', category_name: 'Мотор запчастары', brand_name: 'NGK', price: 3680, stock: 28, rating: 5 },
  { id: 5, name: 'LED фара комплект', category_name: 'Фаралар жана жарыктар', brand_name: 'HELLA', price: 16800, stock: 9, rating: 5 },
  { id: 6, name: 'Varta аккумулятор', category_name: 'Аккумуляторлор', brand_name: 'VARTA', price: 12500, stock: 15, rating: 5 },
  { id: 7, name: 'Томоз колодкасы Premium', category_name: 'Томоз системасы', brand_name: 'BREMBO', price: 8900, stock: 20, rating: 4.9 },
  { id: 8, name: 'Синтетикалык мотор майы 5W-40', category_name: 'Мотор запчастары', brand_name: 'MOBIL 1', price: 4250, stock: 35, rating: 4.8 },
  { id: 9, name: 'Аккумулятор 75 Ah', category_name: 'Аккумуляторлор', brand_name: 'VARTA', price: 12500, stock: 11, rating: 4.7 },
]

function getProductCategories(productList) {
  const seen = new Set()
  return productList.reduce((result, product) => {
    const name = product.category_name || product.category?.name
    if (!name || seen.has(name)) return result
    seen.add(name)
    result.push({
      id: product.category?.id || `local-${name}`,
      name,
      description: '',
    })
    return result
  }, [])
}

async function fetchJson(url) {
  try {
    const response = await fetch(url)
    if (!response.ok) return []
    const raw = await response.text()
    if (!raw) return []
    try { return JSON.parse(raw) } catch { return [] }
  } catch {
    return []
  }
}

const initialForm = {
  name: '',
  category: '',
  brand: '',
  price: '',
  description: '',
  stock: '',
  rating: '5.0',
}

export default function AdminDashboard({ open, onClose }) {
  const { language } = useTranslation()
  const [form, setForm] = useState(initialForm)
  const [categories, setCategories] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('auto-parts-categories'))
      return Array.isArray(saved) && saved.length ? saved : getProductCategories(fallbackProducts)
    } catch { return getProductCategories(fallbackProducts) }
  })
  const [brands, setBrands] = useState(fallbackBrands)
  const [search, setSearch] = useState('')
  const [products, setProducts] = useState(() => {
    try { return JSON.parse(localStorage.getItem('auto-parts-products')) || fallbackProducts } catch { return fallbackProducts }
  })
  const [orders, setOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem('auto-parts-orders')) || [] } catch { return [] }
  })
  const [activeSection, setActiveSection] = useState('Dashboard')
  const [status, setStatus] = useState('')
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' })
  const [categoryStatus, setCategoryStatus] = useState('')
  const [editingProduct, setEditingProduct] = useState(null)
  const [editForm, setEditForm] = useState(null)
  const [savingProduct, setSavingProduct] = useState(false)

  const adminText = language === 'ru'
    ? {
        edit: 'Изменить', remove: 'Удалить', actions: 'Действия', save: 'Сохранить',
        editTitle: 'Изменить товар', confirmDelete: 'Вы действительно хотите удалить этот товар?',
        deleted: 'Товар удалён.', updated: 'Товар обновлён.', cancel: 'Отмена',
      }
    : language === 'en'
      ? {
          edit: 'Edit', remove: 'Delete', actions: 'Actions', save: 'Save',
          editTitle: 'Edit product', confirmDelete: 'Are you sure you want to delete this product?',
          deleted: 'Product deleted.', updated: 'Product updated.', cancel: 'Cancel',
        }
      : {
          edit: 'Өзгөртүү', remove: 'Өчүрүү', actions: 'Аракеттер', save: 'Сактоо',
          editTitle: 'Товарды өзгөртүү', confirmDelete: 'Бул товарды чын эле өчүрөсүзбү?',
          deleted: 'Товар өчүрүлдү.', updated: 'Товар жаңырды.', cancel: 'Жокко чыгаруу',
        }

  useEffect(() => {
    if (!open) return

    Promise.all([
      fetchJson(`${API_BASE_URL}/categories/`),
      fetchJson(`${API_BASE_URL}/brands/`),
      fetchJson(`${API_BASE_URL}/products/`),
      fetchJson(`${API_BASE_URL}/orders/`),
    ]).then(([categoryData, brandData, productData, orderData]) => {
      const apiCategories = Array.isArray(categoryData) ? categoryData : categoryData.results || []
      if (apiCategories.length) {
        setCategories(current => {
          const combined = [...apiCategories]
          current.forEach(localCategory => {
            if (!combined.some(category => category.name === localCategory.name)) combined.push(localCategory)
          })
          try { localStorage.setItem('auto-parts-categories', JSON.stringify(combined)) } catch {}
          return combined
        })
      } else {
        const apiProducts = Array.isArray(productData) ? productData : productData.results || []
        setCategories(current => {
          const combined = [...current]
          getProductCategories(apiProducts.length ? apiProducts : fallbackProducts).forEach(productCategory => {
            if (!combined.some(category => category.name === productCategory.name)) combined.push(productCategory)
          })
          return combined.length ? combined : fallbackCategories
        })
      }
      const apiBrands = Array.isArray(brandData) ? brandData : brandData.results || []
      setBrands(apiBrands.length ? apiBrands : fallbackBrands)
      const apiProducts = Array.isArray(productData) ? productData : productData.results || []
      if (apiProducts.length) {
        setProducts(current => {
          const combined = [...apiProducts]
          current.forEach(localProduct => {
            if (!combined.some(product => (product.name || product.title) === (localProduct.name || localProduct.title))) combined.push(localProduct)
          })
          try { localStorage.setItem('auto-parts-products', JSON.stringify(combined)) } catch {}
          return combined
        })
      } else {
        setProducts(current => {
          if (current.length) return current
          try { localStorage.setItem('auto-parts-products', JSON.stringify(fallbackProducts)) } catch {}
          return fallbackProducts
        })
      }
      const apiOrders = Array.isArray(orderData) ? orderData : orderData.results || []
      if (apiOrders.length) setOrders(apiOrders)
    }).catch(() => setStatus('Данные API жүктөлгөн жок.'))
  }, [open])

  const updateField = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }))

  const saveLocalCategory = category => {
    setCategories(current => {
      if (current.some(item => item.name.toLowerCase() === category.name.toLowerCase())) return current
      const updated = [category, ...current]
      try { localStorage.setItem('auto-parts-categories', JSON.stringify(updated)) } catch {}
      return updated
    })
  }

  const submitCategory = async event => {
    event.preventDefault()
    setCategoryStatus('Сакталууда...')

    const headers = { 'Content-Type': 'application/json' }
    if (AUTH_TOKEN) headers.Authorization = `Bearer ${AUTH_TOKEN}`

    try {
      const response = await fetch(`${API_BASE_URL}/categories/`, {
        method: 'POST',
        headers,
        body: JSON.stringify(categoryForm),
      })
      const raw = await response.text()
      let data = null
      if (raw) {
        try { data = JSON.parse(raw) } catch { data = null }
      }

      const savedCategory = data || {
        id: `local-${Date.now()}`,
        name: categoryForm.name.trim(),
        description: categoryForm.description.trim(),
      }

      saveLocalCategory(savedCategory)
      setCategoryForm({ name: '', description: '' })
      setCategoryStatus(response.ok ? 'Категория кошулду.' : 'Категория браузерде сакталды.')
    } catch {
      saveLocalCategory({
        id: `local-${Date.now()}`,
        name: categoryForm.name.trim(),
        description: categoryForm.description.trim(),
      })
      setCategoryForm({ name: '', description: '' })
      setCategoryStatus('Категория браузерде сакталды. Django API жеткиликтүү эмес.')
    }
  }

  const submitProduct = async event => {
    event.preventDefault()
    setStatus('Сакталууда...')

    const headers = { 'Content-Type': 'application/json' }
    if (AUTH_TOKEN) headers.Authorization = `Bearer ${AUTH_TOKEN}`

    try {
      const response = await fetch(`${API_BASE_URL}/products/`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: form.name,
          category: Number(form.category),
          brand: Number(form.brand),
          price: Number(form.price),
          image: DEFAULT_PRODUCT_IMAGE,
          description: form.description,
          stock: Number(form.stock),
          rating: Number(form.rating),
        }),
      })

      const raw = await response.text()
      let data = null
      if (raw) {
        try { data = JSON.parse(raw) } catch { data = null }
      }
      if (!response.ok) throw new Error(data.detail || JSON.stringify(data))
      if (!data || typeof data !== 'object') throw new Error('API товар тууралуу маалымат кайтарган жок.')

      setProducts(current => {
        const updated = [data, ...current]
        try { localStorage.setItem('auto-parts-products', JSON.stringify(updated)) } catch {}
        return updated
      })
      setForm(initialForm)
      setStatus('Товар ийгиликтүү кошулду.')
    } catch (error) {
      const localProduct = {
        id: `local-${Date.now()}`,
        name: form.name,
        category_name: categories.find(item => String(item.id) === String(form.category))?.name || '-',
        brand_name: brands.find(item => String(item.id) === String(form.brand))?.name || '-',
        price: Number(form.price),
        stock: Number(form.stock),
        rating: Number(form.rating),
        image: DEFAULT_PRODUCT_IMAGE,
        description: form.description,
      }
      setProducts(current => {
        const updated = [localProduct, ...current]
        try { localStorage.setItem('auto-parts-products', JSON.stringify(updated)) } catch {}
        return updated
      })
      setForm(initialForm)
      setStatus('Товар браузерде сакталды. Django API жеткиликтүү эмес.')
    }
  }

  const openProductEditor = product => {
    const categoryName = product.category_name || product.category?.name || ''
    const brandName = product.brand_name || product.brand?.name || (typeof product.brand === 'string' ? product.brand : '')
    setEditingProduct(product)
    setEditForm({
      name: product.name || product.title || '',
      category: String(product.category?.id ?? categories.find(item => item.name === categoryName)?.id ?? ''),
      brand: String(product.brand?.id ?? brands.find(item => item.name === brandName)?.id ?? ''),
      price: String(product.price ?? ''),
      stock: String(product.stock ?? ''),
      image: product.image || '',
      description: product.description || '',
    })
    setStatus('')
  }

  const closeProductEditor = () => {
    if (savingProduct) return
    setEditingProduct(null)
    setEditForm(null)
  }

  const saveProductEdit = async event => {
    event.preventDefault()
    if (!editingProduct || !editForm) return
    setSavingProduct(true)
    const selectedCategory = categories.find(item => String(item.id) === String(editForm.category))
    const selectedBrand = brands.find(item => String(item.id) === String(editForm.brand))
    const payload = {
      name: editForm.name.trim(),
      category: Number(editForm.category) || editForm.category,
      brand: Number(editForm.brand) || editForm.brand,
      price: Number(editForm.price),
      stock: Number(editForm.stock),
      image: editForm.image.trim() || DEFAULT_PRODUCT_IMAGE,
      description: editForm.description.trim(),
    }

    let updatedProduct = { ...editingProduct, ...payload, category_name: selectedCategory?.name || editingProduct.category_name || '', brand_name: selectedBrand?.name || editingProduct.brand_name || '' }
    const isLocalProduct = String(editingProduct.id).startsWith('local-')

    if (!isLocalProduct) {
      try {
        const headers = { 'Content-Type': 'application/json' }
        if (AUTH_TOKEN) headers.Authorization = `Bearer ${AUTH_TOKEN}`
        const response = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(editingProduct.id)}/`, { method: 'PATCH', headers, body: JSON.stringify(payload) })
        const raw = await response.text()
        let data = null
        if (raw) { try { data = JSON.parse(raw) } catch {} }
        if (!response.ok) throw new Error(data?.detail || 'API товарды жаңырта алган жок.')
        if (data && typeof data === 'object') updatedProduct = { ...updatedProduct, ...data }
      } catch {
        // API жеткиликсиз болсо, жаңыртылган маалымат браузерде сакталат.
      }
    }

    const updatedProducts = products.map(product => String(product.id) === String(editingProduct.id) ? updatedProduct : product)
    try {
      localStorage.setItem('auto-parts-products', JSON.stringify(updatedProducts))
      setProducts(updatedProducts)
      window.dispatchEvent(new CustomEvent('auto-parts-catalog-updated'))
      setStatus(adminText.updated)
      setEditingProduct(null)
      setEditForm(null)
    } catch {
      setStatus('Өзгөртүүлөрдү сактоо мүмкүн болгон жок. Сактагычтагы орунду текшериңиз.')
    } finally {
      setSavingProduct(false)
    }
  }

  const filteredProducts = products.filter(product =>
    (product.name || product.title || '').toLowerCase().includes(search.trim().toLowerCase())
  )

  if (!open) return null

  const totalStock = products.reduce((sum, product) => sum + (Number(product.stock) || 0), 0)
  const now = new Date()
  const monthlyOrders = orders.filter(order => {
    const date = new Date(order.created_at || order.date || order.createdAt || Date.now())
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
  })
  const monthlyRevenue = monthlyOrders.reduce((sum, order) => sum + (Number(order.total_amount ?? order.total ?? order.totalAmount) || 0), 0)
  const customers = [...new Map(orders.map(order => [order.phone || order.phone_number || order.customer_name, {
    name: order.customer_name || order.name || '-',
    phone: order.phone || order.phone_number || '-',
    address: order.address || '-',
    total: Number(order.total_amount ?? order.total ?? order.totalAmount) || 0,
    date: order.created_at || order.date || order.createdAt,
  }])).values()].sort((a, b) => b.total - a.total)

  return <div className="admin-dashboard-shell fixed inset-y-0 left-0 right-0 z-[60] overflow-y-auto text-[#25272b]">
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[220px] border-r border-[#d9dbe0] bg-[#dfe1e5] md:block">
      <div className="flex h-[72px] items-center gap-3 border-b border-neutral-200 px-5"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#171717] text-xs font-bold text-white">AP</span><div><p className="text-[10px] font-extrabold">Admin Panel</p><p className="text-[9px] text-neutral-400">AUTO PARTS</p></div></div>
      <nav className="px-3 py-5">
        <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeSection === 'Dashboard'} onClick={() => setActiveSection('Dashboard')} />
        <SidebarItem icon={Package} label="Товарлар" active={activeSection === 'Товарлар'} onClick={() => setActiveSection('Товарлар')} />
        <SidebarItem icon={Table2} label="Категориялар" active={activeSection === 'Категориялар'} onClick={() => setActiveSection('Категориялар')} />
        <SidebarItem icon={ShoppingBag} label="Заказдар" active={activeSection === 'Заказдар'} onClick={() => setActiveSection('Заказдар')} />
        <SidebarItem icon={Users} label="Кардарлар" active={activeSection === 'Кардарлар'} onClick={() => setActiveSection('Кардарлар')} />
        <SidebarItem icon={PackagePlus} label="Жаңы товар" active={activeSection === 'Жаңы товар'} onClick={() => setActiveSection('Жаңы товар')} />
      </nav>
      <button type="button" onClick={onClose} className="absolute bottom-5 left-4 right-4 flex h-10 items-center justify-center gap-2 border border-neutral-200 text-xs font-bold"><X className="h-4 w-4" />Жабуу</button>
    </aside>

    <div className="md:ml-[220px]">
      <header className="flex h-[72px] items-center justify-between border-b border-[#d9dbe0] bg-[#dfe1e5] px-4 md:px-7">
        <h2 className="text-lg font-extrabold">{activeSection}</h2>
        <label className="hidden h-10 w-[280px] items-center gap-2 rounded-md border border-neutral-200 px-3 md:flex"><Search className="h-4 w-4 text-neutral-400" /><input value={search} onChange={event => setSearch(event.target.value)} className="w-full border-0 text-xs outline-none" placeholder="Товарды издөө" /></label>
        <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center border border-neutral-200 md:hidden" aria-label="Жабуу"><X className="h-4 w-4" /></button>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-6 md:px-7">
        {activeSection === 'Dashboard' && <div className="grid gap-4 sm:grid-cols-4">
          <StatCard icon={Package} label="Бардык товарлар" value={products.length} color="violet" />
          <StatCard icon={ShoppingBag} label="Общий сток" value={totalStock} color="blue" />
          <StatCard icon={Table2} label="Категориялар" value={categories.length} color="coral" />
          <StatCard icon={Users} label="Бул айдагы сатуу" value={`${monthlyRevenue.toLocaleString('ky-KG')} сом`} color="green" />
        </div>}

        {activeSection === 'Заказдар' && <OrdersView orders={orders} monthlyRevenue={monthlyRevenue} />}
        {activeSection === 'Кардарлар' && <CustomersView customers={customers} />}

        {(activeSection === 'Dashboard' || activeSection === 'Товарлар') && <section className="mt-6">
          <div className="min-w-0 rounded-lg border border-[#d0d2d7] bg-[#f1f2f4]">
            <div className="flex h-14 items-center justify-between border-b border-neutral-200 px-5"><h3 className="text-sm font-extrabold">Товарлар таблицасы</h3><label className="flex h-9 w-[190px] items-center gap-2 rounded-md border border-neutral-200 px-3 md:hidden"><Search className="h-3.5 w-3.5 text-neutral-400" /><input value={search} onChange={event => setSearch(event.target.value)} className="w-full border-0 text-xs outline-none" placeholder="Издөө" /></label></div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse text-left"><thead><tr className="border-b border-neutral-200 text-[10px] text-neutral-400"><th className="px-5 py-3">Товар</th><th className="px-5 py-3">Категория</th><th className="px-5 py-3">Марка</th><th className="px-5 py-3">Баасы</th><th className="px-5 py-3">Саны</th><th className="px-5 py-3 text-right">Аракеттер</th></tr></thead><tbody>{filteredProducts.map(product => <tr key={product.id} className="border-b border-neutral-100 text-xs"><td className="px-5 py-4 font-bold">{product.name || product.title}</td><td className="px-5 py-4 text-neutral-500">{product.category_name || product.category?.name || '-'}</td><td className="px-5 py-4 text-neutral-500">{product.brand_name || product.brand?.name || '-'}</td><td className="whitespace-nowrap px-5 py-4">{Number(product.price).toLocaleString('ky-KG')} сом</td><td className="px-5 py-4"><span className="rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-bold text-green-700">{product.stock ?? '-'}</span></td><td className="px-5 py-3 text-right"><button type="button" onClick={() => openProductEditor(product)} className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-md border border-neutral-300 bg-white px-3 text-xs font-bold text-[#25272b] transition hover:border-[#a9cf22] hover:bg-[#f7fce8]"><Pencil className="h-3.5 w-3.5" />Өзгөртүү</button></td></tr>)}</tbody></table>
            </div>
          </div>
        </section>}
        {activeSection === 'Жаңы товар' && <section className="mt-6 max-w-4xl rounded-lg border border-[#d0d2d7] bg-[#f1f2f4] p-5 md:p-7">
          <div className="mb-5 flex items-center gap-3"><PackagePlus className="h-5 w-5" /><h3 className="font-extrabold">Жаңы товар</h3></div>
          <form onSubmit={submitProduct} className="space-y-4">
            <AdminInput label="Аталышы" name="name" value={form.name} onChange={updateField} required />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">Категория<select name="category" value={form.category} onChange={updateField} className="mt-2 h-11 w-full border border-neutral-300 px-3 text-xs text-ink outline-none" required><option value="">Тандаңыз</option>{categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">Марка<select name="brand" value={form.brand} onChange={updateField} className="mt-2 h-11 w-full border border-neutral-300 px-3 text-xs text-ink outline-none" required><option value="">Тандаңыз</option>{brands.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            </div>
            <div className="grid gap-4 sm:grid-cols-3"><AdminInput label="Баасы" name="price" value={form.price} onChange={updateField} type="number" required /><AdminInput label="Саны" name="stock" value={form.stock} onChange={updateField} type="number" required /><AdminInput label="Рейтинг" name="rating" value={form.rating} onChange={updateField} type="number" min="0" max="5" step="0.1" /></div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">Сүрөттөлүш<textarea name="description" value={form.description} onChange={updateField} rows="4" className="mt-2 w-full resize-none border border-neutral-300 px-3 py-3 text-xs text-ink outline-none" /></label>
            {status && <p role="status" className="border-l-2 border-ink px-3 py-2 text-xs">{status}</p>}
            <button type="submit" className="h-[52px] w-full bg-ink text-xs font-extrabold text-white">Товар кошуу</button>
          </form>
        </section>}
        {activeSection === 'Категориялар' && <CategoriesView categories={categories} products={products} categoryForm={categoryForm} setCategoryForm={setCategoryForm} onSubmitCategory={submitCategory} categoryStatus={categoryStatus} />}
      </main>
    </div>
    {editingProduct && editForm && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4" onMouseDown={event => { if (event.target === event.currentTarget) closeProductEditor() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="product-edit-title" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#343434] bg-[#1c1c1c] p-5 text-white shadow-2xl md:p-7" onMouseDown={event => event.stopPropagation()}>
        <div className="mb-6 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-widest text-[#a9cf22]">AUTO PARTS</p><h2 id="product-edit-title" className="mt-1 text-lg font-extrabold">{adminText.editTitle}</h2></div><button type="button" onClick={closeProductEditor} aria-label={adminText.cancel} className="grid h-9 w-9 place-items-center rounded-md text-neutral-300 hover:bg-white/10"><X className="h-5 w-5" /></button></div>
        <form onSubmit={saveProductEdit} className="space-y-4">
          <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">Аталышы<input required value={editForm.name} onChange={event => setEditForm(current => ({ ...current, name: event.target.value }))} className="mt-2 h-11 w-full rounded-sm border border-neutral-600 bg-[#252525] px-3 text-sm font-normal text-white outline-none focus:border-[#a9cf22]" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">Категория<select value={editForm.category} onChange={event => setEditForm(current => ({ ...current, category: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-600 bg-[#252525] px-3 text-xs font-normal text-white outline-none focus:border-[#a9cf22]"><option value="">Тандоо</option>{editForm.category && !categories.some(item => String(item.id) === editForm.category) && <option value={editForm.category}>{editingProduct.category_name || editingProduct.category?.name || editForm.category}</option>}{categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">Марка<select value={editForm.brand} onChange={event => setEditForm(current => ({ ...current, brand: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-600 bg-[#252525] px-3 text-xs font-normal text-white outline-none focus:border-[#a9cf22]"><option value="">Тандоо</option>{editForm.brand && !brands.some(item => String(item.id) === editForm.brand) && <option value={editForm.brand}>{editingProduct.brand_name || editingProduct.brand?.name || editForm.brand}</option>}{brands.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2"><label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">Баасы (сом)<input required min="0" type="number" value={editForm.price} onChange={event => setEditForm(current => ({ ...current, price: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-600 bg-[#252525] px-3 text-sm font-normal text-white outline-none focus:border-[#a9cf22]" /></label><label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">Саны (сток)<input required min="0" type="number" value={editForm.stock} onChange={event => setEditForm(current => ({ ...current, stock: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-600 bg-[#252525] px-3 text-sm font-normal text-white outline-none focus:border-[#a9cf22]" /></label></div>
          <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">Сүрөт шилтемеси<input type="url" value={editForm.image} onChange={event => setEditForm(current => ({ ...current, image: event.target.value }))} className="mt-2 h-11 w-full border border-neutral-600 bg-[#252525] px-3 text-xs font-normal text-white outline-none focus:border-[#a9cf22]" /></label>
          {editForm.image && <img src={editForm.image} alt="Товардын сүрөтү" className="h-32 w-40 rounded-md border border-neutral-700 object-cover" onError={event => { event.currentTarget.style.display = 'none' }} />}
          <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">Сүрөттөмө<textarea rows="4" value={editForm.description} onChange={event => setEditForm(current => ({ ...current, description: event.target.value }))} className="mt-2 w-full resize-y border border-neutral-600 bg-[#252525] px-3 py-3 text-xs font-normal text-white outline-none focus:border-[#a9cf22]" /></label>
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end"><button type="button" onClick={closeProductEditor} disabled={savingProduct} className="h-11 rounded-md border border-neutral-600 px-5 text-xs font-bold text-neutral-200 hover:bg-white/5 disabled:opacity-50">{adminText.cancel}</button><button type="submit" disabled={savingProduct} className="h-11 rounded-md bg-[#a9cf22] px-6 text-xs font-extrabold text-[#171717] hover:bg-[#b7dd2d] disabled:opacity-50">{savingProduct ? 'Сакталууда…' : adminText.save}</button></div>
        </form>
      </section>
    </div>}
  </div>
}

function SidebarItem({ icon: Icon, label, active = false, onClick }) {
  return <button type="button" onClick={onClick} className={`mb-1 flex h-11 w-full items-center gap-3 rounded-md px-3 text-left text-xs font-bold ${active ? 'bg-[#5a5a5a] text-white' : 'text-neutral-500 hover:bg-[#303030] hover:text-white'}`}><Icon className="h-4 w-4" />{label}</button>
}

function OrdersView({ orders, monthlyRevenue }) {
  return <section className="mt-6 space-y-4"><div className="flex h-24 items-center justify-between rounded-lg border border-[#343434] bg-[#1c1c1c] px-5"><div><p className="text-xs text-neutral-400">Бул айдагы сатуу суммасы</p><strong className="mt-2 block text-2xl text-white">{monthlyRevenue.toLocaleString('ky-KG')} сом</strong></div><strong className="text-sm text-neutral-300">Заказдар: {orders.length}</strong></div><AdminTable headers={['Кардар', 'Телефон', 'Дарек', 'Товарлар', 'Сумма', 'Күнү']} rows={orders.map(order => {
    const total = order.total_amount ?? order.total ?? order.totalAmount ?? 0
    return [order.customer_name || order.name || '-', order.phone || order.phone_number || '-', order.address || '-', (order.items || []).map(item => `${item.name} ? ${item.quantity}`).join(', ') || '-', `${Number(total).toLocaleString('ky-KG')} сом`, new Date(order.created_at || order.date || order.createdAt || Date.now()).toLocaleDateString('ky-KG')]
  })} /></section>
}

function CustomersView({ customers }) {
  return <section className="mt-6"><AdminTable headers={['Аты-жөнү', 'Телефон', 'Дарек', 'Жалпы сатып алган', 'Акыркы заказ']} rows={customers.map(customer => [customer.name, customer.phone, customer.address, `${customer.total.toLocaleString('ky-KG')} сом`, customer.date ? new Date(customer.date).toLocaleDateString('ky-KG') : '-'])} /></section>
}

function CategoriesView({ categories, products, categoryForm, setCategoryForm, onSubmitCategory, categoryStatus }) {
  return <section className="mt-6 grid gap-5 xl:grid-cols-[1fr_390px]">
    <AdminTable headers={['Категория', 'Сүрөттөлүш', 'Товарлар саны']} rows={categories.map(category => [category.name, category.description || '-', products.filter(product => (product.category_name || product.category?.name) === category.name).length])} />
    <section className="rounded-lg border border-[#343434] p-5">
      <h3 className="mb-5 font-extrabold">Жаңы категория</h3>
      <form onSubmit={onSubmitCategory} className="space-y-3">
        <AdminInput label="Категория аты" name="name" value={categoryForm.name} onChange={event => setCategoryForm(current => ({ ...current, name: event.target.value }))} required />
        <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">Сүрөттөлүш<textarea name="description" value={categoryForm.description} onChange={event => setCategoryForm(current => ({ ...current, description: event.target.value }))} rows="4" className="mt-2 w-full resize-none border border-neutral-300 px-3 py-3 text-xs text-ink outline-none" /></label>
        {categoryStatus && <p className="border-l-2 border-ink px-3 py-2 text-xs">{categoryStatus}</p>}
        <button type="submit" className="h-[52px] w-full bg-ink text-xs font-extrabold text-white">Категория кошуу</button>
      </form>
    </section>
  </section>
}

function AdminTable({ headers, rows }) {
  return <div className="overflow-x-auto rounded-lg border border-[#343434]"><table className="w-full min-w-[720px] border-collapse text-left"><thead><tr className="border-b border-[#343434] text-[10px] text-neutral-400">{headers.map(header => <th key={header} className="px-5 py-3">{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index} className="border-b border-[#303030] text-xs">{row.map((cell, cellIndex) => <td key={cellIndex} className="px-5 py-4 text-neutral-200">{cell}</td>)}</tr>)}</tbody></table>{rows.length === 0 && <p className="py-10 text-center text-xs text-neutral-400">Маалымат жок</p>}</div>
}

function StatCard({ icon: Icon, label, value, color }) {
  const colors = { violet: 'bg-[#806bea]', blue: 'bg-[#68abea]', coral: 'bg-[#ef9a88]', green: 'bg-[#64b69a]' }
  return <article className={`flex min-h-[140px] flex-col justify-between rounded-lg ${colors[color]} p-5 text-white`}><Icon className="h-5 w-5" /><div><strong className="block text-2xl font-extrabold">{value}</strong><p className="mt-1 text-xs opacity-90">{label}</p></div></article>
}

function AdminInput({ label, name, value, onChange, type = 'text', required = false, min, max, step }) {
  return <label className="block text-[10px] font-extrabold uppercase tracking-wider text-neutral-500">{label}<input name={name} value={value} onChange={onChange} type={type} min={min} max={max} step={step} required={required} className="mt-2 h-11 w-full border border-neutral-300 px-3 text-xs text-ink outline-none" /></label>
}
