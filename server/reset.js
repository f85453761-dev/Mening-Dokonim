// Parolni tiklash: emailga 6 xonali kod yuborish va uni tekshirish.
//
// Qanday ishlaydi (server hech narsani saqlamaydi — Vercel funksiyalari uchun qulay):
//   1. /api/reset-send   — server tasodifiy kod yaratadi, uni emailga yuboradi va brauzerga
//                          IMZOLANGAN "chipta" qaytaradi: email + muddat + HMAC(maxfiy kalit, email|kod|muddat).
//                          Kodning o'zi brauzerga hech qachon berilmaydi.
//   2. /api/reset-verify — foydalanuvchi emaildan olgan kodni kiritadi; server imzoni qayta hisoblaydi.
//                          Mos kelsa — kod to'g'ri va muddati o'tmagan.
//
// Himoya: sayt manzili tekshiruvi, IP va email bo'yicha cheklovlar, kod 10 daqiqa amal qiladi,
// tekshirishga cheklangan urinish, vaqt bo'yicha bir xil taqqoslash.
import { createHmac, randomInt, timingSafeEqual, createHash } from 'node:crypto'
import { guardRequest, rateLimit } from './guard.js'
import { sendMail, mailConfigured } from './mail.js'

const CODE_TTL = 10 * 60 * 1000
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/

// Maxfiy kalit: RESET_SECRET bo'lsa — o'sha, aks holda serverdagi boshqa maxfiy qiymatlardan hosil qilinadi
function secretOf(env) {
  if (env.RESET_SECRET) return env.RESET_SECRET
  const base = [env.GMAIL_APP_PASSWORD, env.TELEGRAM_BOT_TOKEN || env.VITE_TELEGRAM_BOT_TOKEN].filter(Boolean).join('|')
  return base ? createHash('sha256').update(`reset:${base}`).digest('hex') : ''
}

const sign = (secret, email, code, exp) => createHmac('sha256', secret).update(`${email}|${code}|${exp}`).digest('base64url')

export function makeTicket(secret, email, code, now = Date.now()) {
  const exp = now + CODE_TTL
  return `${exp}.${sign(secret, email, code, exp)}`
}

export function checkTicket(secret, email, code, ticket, now = Date.now()) {
  const [expStr, mac] = String(ticket || '').split('.')
  const exp = Number(expStr)
  if (!exp || !mac) return 'bad'
  if (now > exp) return 'expired'
  const expected = Buffer.from(sign(secret, email, code, exp))
  const given = Buffer.from(mac)
  return expected.length === given.length && timingSafeEqual(expected, given) ? 'ok' : 'wrong'
}

function resetEmail(code, lang) {
  const ru = lang === 'ru'
  const subject = ru ? `Код восстановления пароля: ${code}` : `Parolni tiklash kodi: ${code}`
  const title = ru ? 'Восстановление пароля' : 'Parolni tiklash'
  const intro = ru
    ? 'Вы запросили сброс пароля в «Mening Do‘konim». Введите этот код на сайте:'
    : '«Mening Do‘konim» saytida parolni tiklashni so‘radingiz. Saytga shu kodni kiriting:'
  const note = ru
    ? 'Код действует 10 минут. Если это были не вы — просто проигнорируйте письмо, пароль не изменится.'
    : 'Kod 10 daqiqa amal qiladi. Agar bu siz bo‘lmasangiz — xatga e’tibor bermang, parolingiz o‘zgarmaydi.'
  const text = `${title}\n\n${intro}\n\n${code}\n\n${note}`
  const html = `<!doctype html><html><body style="margin:0;background:#f4f2fb;font-family:Segoe UI,Arial,sans-serif;color:#1f2026">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px">
    <table width="100%" style="max-width:480px;background:#fff;border-radius:18px;overflow:hidden" cellpadding="0" cellspacing="0">
      <tr><td style="background:linear-gradient(135deg,#7c3aed,#c026d3);padding:22px 28px;color:#fff;font-size:20px;font-weight:800">M&nbsp; Mening Do‘konim</td></tr>
      <tr><td style="padding:28px">
        <h2 style="margin:0 0 12px;font-size:22px">${title}</h2>
        <p style="margin:0 0 20px;line-height:1.5;color:#4b4d57">${intro}</p>
        <div style="font-size:34px;font-weight:800;letter-spacing:10px;text-align:center;background:#f3e8ff;color:#7c3aed;border-radius:14px;padding:18px 0">${code}</div>
        <p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#7a7d89">${note}</p>
      </td></tr>
    </table>
  </td></tr></table></body></html>`
  return { subject, text, html }
}

// POST /api/reset-send  { email, lang }
export async function handleResetSend(req, transport) {
  const g = guardRequest(req)
  if (!g.body) return g
  const email = String(g.body.email || '').trim().toLowerCase()
  if (!EMAIL_RE.test(email)) return { status: 400, data: { ok: false, error: "Email noto'g'ri" } }

  const secret = secretOf(req.env)
  if (!secret || !mailConfigured(req.env, transport)) {
    return { status: 500, data: { ok: false, error: 'Email yuborish sozlanmagan' } }
  }
  // Bitta IP'dan 10 daqiqada 5 ta, bitta emailga 10 daqiqada 3 ta xat — boshqalarning pochtasini to'ldirib bo'lmaydi
  if (rateLimit('reset-ip', req.ip, 5, 10 * 60 * 1000) || rateLimit('reset-email', email, 3, 10 * 60 * 1000)) {
    return { status: 429, data: { ok: false, error: "Juda ko'p so'rov. 10 daqiqadan keyin urinib ko'ring." } }
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  try {
    await sendMail(req.env, { to: email, ...resetEmail(code, g.body.lang) }, transport)
  } catch (err) {
    console.error('Email xatosi:', err?.message)
    return { status: 502, data: { ok: false, error: "Xatni yuborib bo'lmadi" } }
  }
  return { status: 200, data: { ok: true, ticket: makeTicket(secret, email, code) } }
}

// POST /api/reset-verify  { email, code, ticket }
export async function handleResetVerify(req) {
  const g = guardRequest(req)
  if (!g.body) return g
  const email = String(g.body.email || '').trim().toLowerCase()
  const code = String(g.body.code || '').trim()
  if (!EMAIL_RE.test(email) || !/^\d{6}$/.test(code)) return { status: 400, data: { ok: false, error: 'wrong' } }
  // Kodni tanlab topishga qarshi: bitta IP'dan 10 daqiqada 10 ta urinish (1 000 000 variant — topib bo'lmaydi)
  if (rateLimit('verify-ip', req.ip, 10, 10 * 60 * 1000) || rateLimit('verify-email', email, 5, 10 * 60 * 1000)) {
    return { status: 429, data: { ok: false, error: 'locked' } }
  }
  const secret = secretOf(req.env)
  if (!secret) return { status: 500, data: { ok: false, error: 'Email yuborish sozlanmagan' } }
  const result = checkTicket(secret, email, code, g.body.ticket)
  if (result === 'ok') return { status: 200, data: { ok: true } }
  return { status: 400, data: { ok: false, error: result === 'expired' ? 'expired' : 'wrong' } }
}
