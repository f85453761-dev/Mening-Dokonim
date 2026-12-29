// Vercel server funksiyasi: POST /api/order
// Token Vercel sozlamalarida (Environment Variables) saqlanadi va brauzerga chiqmaydi.
import { sendOrderToTelegram } from '../server/telegram.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Faqat POST' })
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const { status, data } = await sendOrderToTelegram(body, process.env)
    res.status(status).json(data)
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
}
