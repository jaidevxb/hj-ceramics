import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { requestThumb, getThumb } from './three/thumbnails.js'

const ShopContext = createContext(null)

export function ShopProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('hj-cart') || '[]')
    } catch {
      return []
    }
  })
  const [cartOpen, setCartOpen] = useState(false)
  const [quickView, setQuickView] = useState(null) // { product, glaze }
  const [glazeFilter, setGlazeFilter] = useState(null)
  // the hand-painted design shown across the whole site ('none' = plain glaze)
  const [pattern, setPattern] = useState('none')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    localStorage.setItem('hj-cart', JSON.stringify(items))
  }, [items])

  const add = useCallback((line) => {
    const key = `${line.productId}|${line.glaze}|${line.pattern ?? 'none'}|${line.optionIndex}`
    setItems((prev) => {
      const found = prev.find((x) => x.key === key)
      if (found) return prev.map((x) => (x.key === key ? { ...x, qty: x.qty + (line.qty ?? 1) } : x))
      return [...prev, { ...line, key, qty: line.qty ?? 1 }]
    })
    setToast({ id: Date.now(), text: `${line.name} added` })
  }, [])

  const setQty = useCallback((key, qty) => {
    setItems((prev) => (qty <= 0 ? prev.filter((x) => x.key !== key) : prev.map((x) => (x.key === key ? { ...x, qty } : x))))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const count = items.reduce((a, x) => a + x.qty, 0)
  const subtotal = items.reduce((a, x) => a + x.qty * x.unitPrice, 0)

  const value = useMemo(
    () => ({ items, add, setQty, clear, count, subtotal, cartOpen, setCartOpen, quickView, setQuickView, glazeFilter, setGlazeFilter, pattern, setPattern, toast, setToast }),
    [items, add, setQty, clear, count, subtotal, cartOpen, quickView, glazeFilter, pattern, toast],
  )
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export const useShop = () => useContext(ShopContext)

/** Studio render of a product in a glaze (cached data-URL). */
export function useThumb(shape, glaze, pattern = 'none', priority = false) {
  const [url, setUrl] = useState(() => getThumb(shape, glaze, pattern))
  useEffect(() => {
    const cached = getThumb(shape, glaze, pattern)
    if (cached !== undefined) {
      setUrl(cached)
      return
    }
    return requestThumb(shape, glaze, pattern, setUrl, priority)
  }, [shape, glaze, pattern, priority])
  return url
}
