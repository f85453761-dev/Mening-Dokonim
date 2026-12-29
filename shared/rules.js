// Do'kon qoidalari — sayt (savatcha) va server (buyurtmani tekshirish) BIR XIL hisoblashi uchun bitta joyda.
export const PROMO_CODES = { TALABA10: 10, YANGIYIL20: 20 }
export const FREE_DELIVERY_FROM = 500000
export const DELIVERY_PRICES = { courier: 25000, pickup: 0, express: 50000 }
export const PAYMENT_METHODS = ['cash', 'terminal', 'installment']

// Buyurtma summasini qayta hisoblash: items = [{ price, qty }]
export function calcTotals(items, promo, deliveryMethod) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const percent = promo ? PROMO_CODES[promo] || 0 : 0
  const discount = Math.round((subtotal * percent) / 100)
  const delivery =
    deliveryMethod === 'courier' && subtotal - discount >= FREE_DELIVERY_FROM ? 0 : DELIVERY_PRICES[deliveryMethod] ?? 0
  return { subtotal, discount, delivery, total: subtotal - discount + delivery }
}
