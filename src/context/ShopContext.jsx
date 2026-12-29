import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react'
import { fetchProducts } from '../api'
import { storage, uid } from '../utils'
import { useSettings } from './SettingsContext'

// Do'kon holati: mahsulotlar, savatcha, sevimlilar, solishtirish, buyurtmalar
const ShopContext = createContext(null)

export const PROMO_CODES = { TALABA10: 10, YANGIYIL20: 20 }
export const FREE_DELIVERY_FROM = 500000
export const DELIVERY_PRICES = { courier: 25000, pickup: 0, express: 50000 }
const MAX_COMPARE = 4

// localStorage bilan sinxron ishlaydigan state
function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => storage.get(key, initial))
  useEffect(() => {
    storage.set(key, value)
  }, [key, value])
  return [value, setValue]
}

export function ShopProvider({ children }) {
  const { t, notify } = useSettings()

  const [apiProducts, setApiProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const [cart, setCart] = usePersistentState('cart', []) // [{ id, qty }]
  const [favorites, setFavorites] = usePersistentState('favorites', [])
  const [compare, setCompare] = usePersistentState('compare', [])
  const [viewed, setViewed] = usePersistentState('viewed', [])
  const [promo, setPromo] = usePersistentState('promo', null)
  const [orders, setOrders] = usePersistentState('orders', [])
  const [userReviews, setUserReviews] = usePersistentState('reviews', {})
  // Admin o'zgarishlari: qo'shilgan, tahrirlangan va o'chirilgan mahsulotlar
  const [overrides, setOverrides] = usePersistentState('productOverrides', { added: [], edited: {}, deleted: [] })

  // Mahsulotlarni internetdan yuklash
  const loadProducts = useCallback(() => {
    setLoading(true)
    setError(false)
    fetchProducts()
      .then(setApiProducts)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  // API mahsulotlari + admin o'zgarishlari + foydalanuvchi sharhlari
  const products = useMemo(() => {
    const deleted = new Set(overrides.deleted.map(String))
    return [...apiProducts.map((p) => ({ ...p, ...overrides.edited[p.id] })), ...overrides.added]
      .filter((p) => !deleted.has(String(p.id)))
      .map((p) => ({ ...p, reviews: [...(userReviews[p.id] || []), ...p.reviews] }))
  }, [apiProducts, overrides, userReviews])

  const getProduct = useCallback((id) => products.find((p) => String(p.id) === String(id)), [products])

  // --- Savatcha ---
  const cartItems = useMemo(
    () => cart.map((c) => ({ ...getProduct(c.id), qty: c.qty })).filter((i) => i.name),
    [cart, getProduct]
  )
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0)
  const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0)
  const promoPercent = promo ? PROMO_CODES[promo] || 0 : 0
  const promoDiscount = Math.round((subtotal * promoPercent) / 100)

  const deliveryPrice = (method = 'courier') =>
    method === 'courier' && subtotal - promoDiscount >= FREE_DELIVERY_FROM ? 0 : DELIVERY_PRICES[method]

  function addToCart(product, qty = 1) {
    const inCart = cart.find((c) => c.id === product.id)?.qty || 0
    if (inCart + qty > product.stock) return notify(t('toast.noStock'), 'error')
    setCart((prev) =>
      inCart ? prev.map((c) => (c.id === product.id ? { ...c, qty: c.qty + qty } : c)) : [...prev, { id: product.id, qty }]
    )
    notify(t('toast.added', { name: product.name }))
  }

  const setQty = (id, qty) =>
    setCart((prev) =>
      qty <= 0 ? prev.filter((c) => c.id !== id) : prev.map((c) => (c.id === id ? { ...c, qty } : c))
    )
  const removeFromCart = (id) => setCart((prev) => prev.filter((c) => c.id !== id))
  const clearCart = () => setCart([])
  const isInCart = (id) => cart.some((c) => c.id === id)

  function applyPromo(code) {
    const c = code.trim().toUpperCase()
    if (!PROMO_CODES[c]) return false
    setPromo(c)
    return true
  }

  // --- Sevimlilar va solishtirish ---
  function toggleFavorite(id) {
    const has = favorites.includes(id)
    setFavorites((prev) => (has ? prev.filter((f) => f !== id) : [...prev, id]))
    notify(t(has ? 'fav.removed' : 'fav.added'))
  }

  function toggleCompare(id) {
    if (compare.includes(id)) {
      setCompare((prev) => prev.filter((c) => c !== id))
      return notify(t('compare.removed'))
    }
    if (compare.length >= MAX_COMPARE) return notify(t('compare.max'), 'error')
    setCompare((prev) => [...prev, id])
    notify(t('compare.added'))
  }

  // Yaqinda ko'rilganlar (oxirgi 10 ta)
  const addViewed = useCallback(
    (id) => setViewed((prev) => [id, ...prev.filter((v) => v !== id)].slice(0, 10)),
    [setViewed]
  )

  const addReview = (productId, review) =>
    setUserReviews((prev) => ({ ...prev, [productId]: [review, ...(prev[productId] || [])] }))

  // --- Buyurtmalar ---
  function placeOrder({ userId, recipient, deliveryMethod, payment }) {
    const delivery = deliveryPrice(deliveryMethod)
    const order = {
      id: 100000 + orders.length + 1,
      userId,
      items: cartItems.map(({ id, name, image, price, qty }) => ({ id, name, image, price, qty })),
      subtotal,
      discount: promoDiscount,
      promo,
      delivery,
      total: subtotal - promoDiscount + delivery,
      deliveryMethod,
      payment,
      recipient,
      status: 'new',
      createdAt: new Date().toISOString(),
    }
    setOrders((prev) => [order, ...prev])
    // Ombordagi sonini kamaytiramiz
    setOverrides((prev) => {
      const edited = { ...prev.edited }
      order.items.forEach((i) => {
        const p = getProduct(i.id)
        if (!overrides.added.some((a) => a.id === i.id)) edited[i.id] = { ...edited[i.id], stock: p.stock - i.qty }
      })
      const added = prev.added.map((a) => {
        const item = order.items.find((i) => i.id === a.id)
        return item ? { ...a, stock: a.stock - item.qty } : a
      })
      return { ...prev, edited, added }
    })
    setCart([])
    setPromo(null)
    return order
  }

  const setOrderStatus = (orderId, status) =>
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)))

  // --- Admin: mahsulotlarni boshqarish ---
  function saveProduct(data) {
    if (data.id) {
      const isAdded = overrides.added.some((a) => a.id === data.id)
      setOverrides((prev) =>
        isAdded
          ? { ...prev, added: prev.added.map((a) => (a.id === data.id ? { ...a, ...data } : a)) }
          : { ...prev, edited: { ...prev.edited, [data.id]: { ...prev.edited[data.id], ...data } } }
      )
    } else {
      const product = {
        reviews: [], rating: 5, images: [data.image], brand: 'Boshqa', weight: 1, warranty: '1 yil',
        ...data,
        id: 'new-' + uid(),
      }
      setOverrides((prev) => ({ ...prev, added: [product, ...prev.added] }))
    }
  }

  const deleteProduct = (id) => setOverrides((prev) => ({ ...prev, deleted: [...prev.deleted, id] }))

  const value = {
    products, loading, error, loadProducts, getProduct,
    cartItems, cartCount, subtotal, promo, promoPercent, promoDiscount, deliveryPrice,
    addToCart, setQty, removeFromCart, clearCart, isInCart, applyPromo, removePromo: () => setPromo(null),
    favorites, toggleFavorite, compare, toggleCompare, clearCompare: () => setCompare([]),
    viewed, addViewed, addReview,
    orders, placeOrder, setOrderStatus, saveProduct, deleteProduct,
  }

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export const useShop = () => useContext(ShopContext)
