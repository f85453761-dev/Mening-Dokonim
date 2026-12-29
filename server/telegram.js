// Server tomoni: buyurtmani tekshirish va Telegram botga yuborish.
// Bu fayl brauzerga yuborilmaydi — token faqat serverda turadi.
// Uni ikki joy ishlatadi:
//   • api/order.js      — Vercel'dagi server funksiyasi
//   • vite.config.js    — kompyuterda `npm run dev` paytida
//
// Himoya:
//   • faqat o'z saytimizdan kelgan so'rovlar (Origin tekshiruvi)
//   • so'rov hajmi cheklangan (20 KB)
//   • bitta IP'dan daqiqasiga ko'pi bilan 5 ta buyurtma (spam'ga qarshi)
//   • barcha maydonlar tekshiriladi, summa SERVERDA qayta hisoblanadi —
//     brauzerda narx o'zgartirilsa, Telegram'da ogohlantirish chiqadi
import { PROMO_CODES, DELIVERY_PRICES, PAYMENT_METHODS, calcTotals } from '../shared/rules.js'
import { validateAddressParts, composeAddress } from '../shared/regions.js'

export const MAX_BODY = 20 * 1024
const RATE_LIMIT = 5
const RATE_WINDOW = 60 * 1000

const DELIVERY = { courier: 'Kuryer orqali', pickup: 'Topshirish punktidan olib ketish', express: 'Ekspress (3 soat)' }
const PAYMENT = { cash: 'Naqd pul', terminal: 'Karta (terminal)', installment: "Muddatli to'lov (12 oy)" }

// Kiruvchi ma'lumotni tozalash: matnni qisqartirish va HTML belgilarni xavfsiz qilish
const clean = (s, max = 200) =>
  String(s ?? '').slice(0, max).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const money = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm"
const isInt = (n, min, max) => Number.isInteger(n) && n >= min && n <= max
const isText = (s, min, max) => typeof s === 'string' && s.trim().length >= min && s.length <= max

// --- Spam'ga qarshi: IP bo'yicha so'rovlar soni (server xotirasida) ---
const hits = new Map()
export function rateLimited(ip) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW)
  if (list.length >= RATE_LIMIT) {
    hits.set(ip, list)
    return true
  }
  list.push(now)
  hits.set(ip, list)
  if (hits.size > 5000) hits.clear() // xotira to'lib ketmasligi uchun
  return false
}

// --- So'rov boshqa saytdan kelmaganini tekshirish ---
export function allowedOrigin(origin, host) {
  if (!origin) return false
  try {
    const o = new URL(origin)
    if (o.host === host) return true
    if (['localhost', '127.0.0.1'].includes(o.hostname)) return true // kompyuterda sinash uchun
    return o.protocol === 'https:' && /^mening-dokonim(-[a-z0-9-]+)?\.vercel\.app$/.test(o.hostname)
  } catch {
    return false
  }
}

// --- Buyurtmani tekshirish. Xato bo'lsa — matn, to'g'ri bo'lsa — null ---
export function validateOrder(order) {
  if (!order || typeof order !== 'object') return "Buyurtma ma'lumoti noto'g'ri"
  const { items, recipient: r, deliveryMethod, payment, promo } = order
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) return "Mahsulotlar ro'yxati noto'g'ri"
  for (const i of items) {
    if (!i || !isText(i.name, 1, 200)) return "Mahsulot nomi noto'g'ri"
    if (!isInt(i.qty, 1, 99)) return "Mahsulot soni noto'g'ri"
    if (!isInt(i.price, 1, 1_000_000_000)) return "Mahsulot narxi noto'g'ri"
  }
  if (!(deliveryMethod in DELIVERY_PRICES)) return "Yetkazib berish usuli noto'g'ri"
  if (!PAYMENT_METHODS.includes(payment)) return "To'lov usuli noto'g'ri"
  if (promo != null && !(promo in PROMO_CODES)) return "Promo-kod noto'g'ri"
  if (!r || typeof r !== 'object') return "Qabul qiluvchi ma'lumoti yo'q"
  if (!isText(r.name, 2, 100)) return "Ism noto'g'ri"
  if (!/^\+998\d{9}$/.test(String(r.phone || '').replace(/[\s-]/g, ''))) return "Telefon raqami noto'g'ri"
  if (deliveryMethod !== 'pickup') {
    // Viloyat va tuman ro'yxatdan bo'lishi, ko'cha va uy raqami to'g'ri formatda bo'lishi shart
    const parts = { region: r.region, city: r.city, street: String(r.street || ''), house: String(r.house || ''), apartment: String(r.apartment || '') }
    const bad = Object.keys(validateAddressParts(parts))
    if (bad.length) return `Manzil noto'g'ri: ${bad.join(', ')}`
    r.address = composeAddress(parts) // Telegram'ga server o'zi yig'gan manzil boradi
  }
  if (deliveryMethod === 'express' && r.region !== 'Toshkent shahri') return 'Ekspress faqat Toshkent shahrida'
  if (r.comment != null && typeof r.comment !== 'string') return "Izoh noto'g'ri"
  return null
}

export function buildOrderMessage(order, user) {
  const r = order.recipient
  const items = order.items
  const real = calcTotals(items, order.promo, order.deliveryMethod)
  // Brauzer yuborgan summa server hisobi bilan mos kelmasa — admin'ni ogohlantiramiz
  const tampered = Math.round(Number(order.total)) !== real.total

  const itemLines = items
    .map((i, n) => `${n + 1}. ${clean(i.name)}\n     ${i.qty} × ${money(i.price)} = <b>${money(i.price * i.qty)}</b>`)
    .join('\n')

  const lines = [
    `🛒 <b>Yangi buyurtma #${clean(order.id, 12)}</b>`,
    `🕒 ${new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent' })}`,
    '',
    `👤 <b>Mijoz:</b> ${clean(r.name, 100)}`,
    `📞 <b>Telefon:</b> ${clean(r.phone, 30)}`,
    user?.email ? `✉️ <b>Email:</b> ${clean(user.email, 100)}` : null,
    order.deliveryMethod !== 'pickup' ? `📍 <b>Manzil:</b> ${clean([r.region, r.city, r.address].filter(Boolean).join(', '), 300)}` : null,
    r.comment ? `💬 <b>Izoh:</b> ${clean(r.comment, 500)}` : null,
    '',
    `📦 <b>Mahsulotlar:</b>`,
    itemLines,
    '',
    `🚚 <b>Yetkazib berish:</b> ${DELIVERY[order.deliveryMethod]} — ${real.delivery ? money(real.delivery) : 'bepul'}`,
    `💳 <b>To'lov:</b> ${PAYMENT[order.payment]}`,
    real.discount ? `🎁 <b>Promo-kod ${clean(order.promo, 30)}:</b> −${money(real.discount)}` : null,
    `💰 <b>JAMI: ${money(real.total)}</b>`,
    tampered ? `\n⚠️ <b>Diqqat:</b> saytdan ${money(Number(order.total) || 0)} deb kelgan — summa server tomonidan qayta hisoblandi.` : null,
  ]
  return lines.filter((l) => l !== null).join('\n')
}

// env — muhit o'zgaruvchilari (process.env yoki Vite'ning loadEnv natijasi)
export async function sendOrderToTelegram(body, env) {
  // trim() — nusxalaganda tushib qolgan bo'sh joy yoki yangi qatorni olib tashlaydi
  const token = (env.TELEGRAM_BOT_TOKEN || env.VITE_TELEGRAM_BOT_TOKEN || '').trim()
  const chatId = (env.TELEGRAM_CHAT_ID || env.VITE_TELEGRAM_CHAT_ID || '').trim()
  if (!token || !chatId) return { status: 500, data: { ok: false, error: "Telegram sozlanmagan (token yoki chat ID yo'q)" } }

  const error = validateOrder(body?.order)
  if (error) return { status: 400, data: { ok: false, error } }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: buildOrderMessage(body.order, body.user), parse_mode: 'HTML' }),
    signal: AbortSignal.timeout(8000),
  })
  const data = await res.json()
  if (!data.ok) console.error('Telegram xatosi:', data.description)
  // Telegram'ning ichki xato matnini tashqariga chiqarmaymiz
  return data.ok ? { status: 200, data: { ok: true } } : { status: 502, data: { ok: false, error: 'Telegram xabarni qabul qilmadi' } }
}

// Vercel va Vite uchun umumiy so'rov ishlovchisi
export async function handleOrderRequest({ method, origin, host, ip, raw, env }) {
  if (method !== 'POST') return { status: 405, data: { ok: false, error: 'Faqat POST' } }
  if (!allowedOrigin(origin, host)) return { status: 403, data: { ok: false, error: 'Ruxsat yo\'q' } }
  if (raw.length > MAX_BODY) return { status: 413, data: { ok: false, error: 'So\'rov juda katta' } }
  if (rateLimited(ip || 'unknown')) return { status: 429, data: { ok: false, error: "Juda ko'p so'rov. Bir daqiqadan keyin urinib ko'ring." } }
  let body
  try {
    body = JSON.parse(raw || '{}')
  } catch {
    return { status: 400, data: { ok: false, error: "JSON noto'g'ri" } }
  }
  try {
    return await sendOrderToTelegram(body, env)
  } catch (err) {
    console.error('Buyurtma xatosi:', err)
    return { status: 500, data: { ok: false, error: 'Server xatosi' } }
  }
}
