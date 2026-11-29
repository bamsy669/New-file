import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)
const STORAGE_KEY = 'auto-parts-cart'

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = product => {
    setItems(current => {
      const id = String(product.id)
      const existing = current.find(item => item.id === id)
      if (existing) {
        return current.map(item => item.id === id ? { ...item, quantity: item.quantity + 1 } : item)
      }

      return [...current, {
        id,
        name: product.name || product.title,
        price: Number(product.price) || 0,
        image: product.image || '',
        brand: product.brand_name || product.brand?.name || product.brand || '',
        quantity: 1,
      }]
    })
  }

  const updateQuantity = (id, quantity) => {
    if (quantity < 1) {
      setItems(current => current.filter(item => item.id !== String(id)))
      return
    }
    setItems(current => current.map(item => item.id === String(id) ? { ...item, quantity } : item))
  }

  const removeItem = id => setItems(current => current.filter(item => item.id !== String(id)))
  const clearCart = () => setItems([])

  const itemCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])
  const total = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items])

  return (
    <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem, clearCart, itemCount, total }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
