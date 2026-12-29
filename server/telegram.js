// Server tomoni: buyurtmani Telegram botga yuborish.
// Bu fayl brauzerga yuborilmaydi — token faqat serverda turadi.
// Uni ikki joy ishlatadi:
//   • api/order.js      — Vercel'dagi server funksiyasi
//   • vite.config.js    — kompyuterda `npm run dev` paytida

const DELIVERY = { courier: 'Kuryer orqali', pickup: 'Topshirish punktidan olib ketish', express: 'Ekspress (3 soat)' }
const PAYMENT = { cash: 'Naqd pul', terminal: 'Karta (terminal)', installment: "Muddatli to'lov (12 oy)" }

// Kiruvchi ma'lumotni tozalash: matnni qisqartirish va HTML belgilarni xavfsiz qilish
const clean = (s, max = 200) =>
  String(s ?? '').slice(0, max).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const num = (n) => (Number.isFinite(Number(n)) ? Math.max(0, Math.round(Number(n))) : 0)
const money = (n) => num(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm"

export function buildOrderMessage(order, user) {
  const r = order.recipient || {}
  const items = (Array.isArray(order.items) ? order.items : []).slice(0, 50)
  const itemLines = items
    .map((i, n) => `${n + 1}. ${clean(i.name)}\n     ${num(i.qty)} × ${money(i.price)} = <b>${money(num(i.price) * num(i.qty))}</b>`)
    .join('\n')

  const lines = [
    `🛒 <b>Yangi buyurtma #${num(order.id)}</b>`,
    `🕒 ${new Date(order.createdAt || Date.now()).toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent' })}`,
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
    `🚚 <b>Yetkazib berish:</b> ${DELIVERY[order.deliveryMethod] || '—'} — ${num(order.delivery) ? money(order.delivery) : 'bepul'}`,
    `💳 <b>To'lov:</b> ${PAYMENT[order.payment] || '—'}`,
    num(order.discount) ? `🎁 <b>Promo-kod ${clean(order.promo, 30)}:</b> −${money(order.discount)}` : null,
    `💰 <b>JAMI: ${money(order.total)}</b>`,
  ]
  return lines.filter((l) => l !== null).join('\n')
}

// env — muhit o'zgaruvchilari (process.env yoki Vite'ning loadEnv natijasi)
export async function sendOrderToTelegram(body, env) {
  // trim() — nusxalaganda tushib qolgan bo'sh joy yoki yangi qatorni olib tashlaydi
  const token = (env.TELEGRAM_BOT_TOKEN || env.VITE_TELEGRAM_BOT_TOKEN || '').trim()
  const chatId = (env.TELEGRAM_CHAT_ID || env.VITE_TELEGRAM_CHAT_ID || '').trim()
  if (!token || !chatId) return { status: 500, data: { ok: false, error: 'Telegram sozlanmagan (token yoki chat ID yo\'q)' } }

  const order = body?.order
  if (!order || !Array.isArray(order.items) || order.items.length === 0) {
    return { status: 400, data: { ok: false, error: "Buyurtma ma'lumoti noto'g'ri" } }
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: buildOrderMessage(order, body.user), parse_mode: 'HTML' }),
  })
  const data = await res.json()
  return data.ok ? { status: 200, data: { ok: true } } : { status: 502, data: { ok: false, error: data.description } }
}
