// Narxni formatlash: 3200000 -> "3 200 000 so'm"
export const formatPrice = (price, currency = "so'm") =>
  Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ' + currency

// 12 oyga bo'lib to'lash
export const monthlyPayment = (price) => Math.round(price / 12 / 1000) * 1000

// Sanani formatlash
// Brauzerlar o'zbekcha oy nomlarini to'g'ri chiqarmaydi, shuning uchun o'zimiz yozamiz
const UZ_MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']

export const formatDate = (iso, lang = 'uz') => {
  const d = new Date(iso)
  if (lang === 'ru') return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
  return `${d.getDate()}-${UZ_MONTHS[d.getMonth()]}, ${d.getFullYear()}`
}

// Parolni SHA-256 bilan xeshlash — parol ochiq holda saqlanmaydi
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
const fromHex = (hex) => new Uint8Array(hex.match(/../g).map((h) => parseInt(h, 16)))
const PBKDF2_ROUNDS = 100000

// Eski usul (tuzsiz SHA-256) — faqat avval saqlangan parollarni tekshirish uchun qoldirilgan
async function legacyHash(password) {
  return toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password)))
}

async function pbkdf2(password, salt, rounds) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  return toHex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, key, 256))
}

// Parolni xavfsiz saqlash: har bir foydalanuvchiga tasodifiy "tuz" (salt) va 100 000 marta xeshlash.
// Natija: "pbkdf2$100000$<tuz>$<xesh>" — bir xil parollar ham har xil ko'rinadi, tanlab topish juda sekin.
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return `pbkdf2$${PBKDF2_ROUNDS}$${toHex(salt)}$${await pbkdf2(password, salt, PBKDF2_ROUNDS)}`
}

// Parolni tekshirish (yangi va eski formatlar uchun). Taqqoslash vaqti doim bir xil.
export async function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false
  let actual
  if (stored.startsWith('pbkdf2$')) {
    const [, rounds, salt, hash] = stored.split('$')
    actual = await pbkdf2(password, fromHex(salt), Number(rounds))
    stored = hash
  } else {
    actual = await legacyHash(password)
  }
  if (actual.length !== stored.length) return false
  let diff = 0
  for (let i = 0; i < actual.length; i++) diff |= actual.charCodeAt(i) ^ stored.charCodeAt(i)
  return diff === 0
}

export const isLegacyHash = (stored) => typeof stored === 'string' && !stored.startsWith('pbkdf2$')

// localStorage bilan ishlash
export const storage = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback
    } catch {
      return fallback
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
  },
}

// --- Validatsiya (tekshiruv) funksiyalari ---
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const isPhone = (v) => /^\+998\d{9}$/.test(v.replace(/[\s()-]/g, ''))

// Telefonni chiroyli ko'rinishga keltirish: +998 90 123 45 67
export function formatPhone(value) {
  let d = value.replace(/\D/g, '')
  if (!d.startsWith('998')) d = '998' + d
  d = d.slice(0, 12)
  const p = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)]
  return '+' + p.filter(Boolean).join(' ')
}

// Parol kuchi: 0 dan 4 gacha
export function passwordStrength(pw) {
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  return score
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
