// Email yuborish — Gmail orqali (bepul, kuniga ~500 ta xat).
// Kerakli sozlamalar (Vercel → Settings → Environment Variables va kompyuterda .env):
//   GMAIL_USER          — xat yuboriladigan Gmail manzili
//   GMAIL_APP_PASSWORD  — Google'dagi "Ilova paroli" (16 ta harf). Oddiy Gmail parolingiz EMAS.
import nodemailer from 'nodemailer'

const creds = (env) => ({
  user: String(env.GMAIL_USER || '').trim(),
  pass: String(env.GMAIL_APP_PASSWORD || '').replace(/\s/g, ''), // Google uni bo'shliqlar bilan ko'rsatadi
})

export const mailConfigured = (env, transport) => Boolean(transport) || Boolean(creds(env).user && creds(env).pass)

let cached = null
function gmail(env) {
  const { user, pass } = creds(env)
  if (!cached || cached.user !== user) {
    cached = { user, t: nodemailer.createTransport({ service: 'gmail', auth: { user, pass } }) }
  }
  return cached.t
}

// transport — sinov uchun almashtiriladigan yuboruvchi (haqiqiy xat ketmaydi)
export async function sendMail(env, { to, subject, text, html }, transport) {
  const t = transport || gmail(env)
  const from = `"Mening Do'konim" <${creds(env).user || 'noreply@example.com'}>`
  await t.sendMail({ from, to, subject, text, html })
}
