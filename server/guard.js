// Server so'rovlari uchun umumiy himoya: sayt manzili tekshiruvi va so'rovlar sonini cheklash.

export const MAX_BODY = 20 * 1024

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

// --- Spam'ga qarshi: kalit (IP yoki email) bo'yicha so'rovlar soni (server xotirasida) ---
const buckets = new Map()
export function rateLimit(bucket, key, limit, windowMs) {
  const id = `${bucket}:${key}`
  const now = Date.now()
  const list = (buckets.get(id) || []).filter((t) => now - t < windowMs)
  if (list.length >= limit) {
    buckets.set(id, list)
    return true
  }
  list.push(now)
  buckets.set(id, list)
  if (buckets.size > 10000) buckets.clear() // xotira to'lib ketmasligi uchun
  return false
}

// Barcha so'rovlar uchun umumiy tekshiruvlar. Xato bo'lsa — javob, aks holda — { body }
export function guardRequest({ method, origin, host, raw }) {
  if (method !== 'POST') return { status: 405, data: { ok: false, error: 'Faqat POST' } }
  if (!allowedOrigin(origin, host)) return { status: 403, data: { ok: false, error: "Ruxsat yo'q" } }
  if (raw.length > MAX_BODY) return { status: 413, data: { ok: false, error: "So'rov juda katta" } }
  try {
    return { body: JSON.parse(raw || '{}') }
  } catch {
    return { status: 400, data: { ok: false, error: "JSON noto'g'ri" } }
  }
}

// Vercel funksiyasi uchun: so'rovni o'qib, ishlovchiga beradi
export function vercelHandler(handle) {
  return async function handler(req, res) {
    let raw = ''
    if (req.method === 'POST') {
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > MAX_BODY) break
      }
      if (!raw && req.body) raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body)
    }
    const { status, data } = await handle({
      method: req.method,
      origin: req.headers.origin,
      host: req.headers['x-forwarded-host'] || req.headers.host,
      ip: String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown',
      raw,
      env: process.env,
    })
    res.setHeader('Cache-Control', 'no-store')
    res.status(status).json(data)
  }
}
