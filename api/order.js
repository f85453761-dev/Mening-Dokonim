// Vercel server funksiyasi: POST /api/order
// Token Vercel sozlamalarida (Environment Variables) saqlanadi va brauzerga chiqmaydi.
// Barcha tekshiruvlar server/telegram.js ichidagi handleOrderRequest'da.
import { handleOrderRequest, MAX_BODY } from '../server/telegram.js'

// Vercel'ning o'z JSON parserini o'chirib, so'rovni o'zimiz o'qiymiz — hajmini cheklash uchun
export const config = { api: { bodyParser: false } }

async function readBody(req) {
  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > MAX_BODY) break
  }
  return raw
}

export default async function handler(req, res) {
  let raw = req.method === 'POST' ? await readBody(req) : ''
  // Agar Vercel so'rovni allaqachon o'qib qo'ygan bo'lsa — tayyor body'dan olamiz
  if (!raw && req.body) raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body)
  const { status, data } = await handleOrderRequest({
    method: req.method,
    origin: req.headers.origin,
    host: req.headers['x-forwarded-host'] || req.headers.host,
    ip: String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress,
    raw,
    env: process.env,
  })
  res.setHeader('Cache-Control', 'no-store')
  res.status(status).json(data)
}
