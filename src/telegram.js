// Brauzer tomoni: buyurtmani o'zimizning serverga (/api/order) yuboramiz,
// server esa uni Telegram botga jo'natadi. Bot tokeni brauzerga hech qachon chiqmaydi.
// Server kodi: server/telegram.js va api/order.js

export async function sendOrderToTelegram(order, user) {
  try {
    const res = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order, user: user ? { email: user.email } : null }),
    })
    const data = await res.json()
    if (!data.ok) console.error('Telegram xatosi:', data.error)
    return data.ok
  } catch (err) {
    console.error("Telegram'ga yuborib bo'lmadi:", err)
    return false
  }
}
