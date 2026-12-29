import { createContext, useContext, useState, useEffect } from 'react'
import { storage, hashPassword, verifyPassword, isLegacyHash, uid } from '../utils'

// Foydalanuvchilar: ro'yxatdan o'tish, kirish, chiqish, profilni yangilash.
// Haqiqiy loyihada bu ishlar serverda bajariladi — bu yerda localStorage ishlatilgan.
const AuthContext = createContext(null)

// Test uchun admin akkaunti (README'da yozilgan)
const ADMIN_EMAIL = 'admin@dokon.uz'
const ADMIN_PASSWORD = 'admin123'

// Parolni tanlab topishga qarshi: 5 marta xato — 1 daqiqa kutish, keyingi har xato — 2 barobar uzoqroq
const MAX_ATTEMPTS = 5
const LOCK_MS = 60 * 1000

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => storage.get('users', []))
  const [userId, setUserId] = useState(() => storage.get('session', null))

  useEffect(() => {
    storage.set('users', users)
  }, [users])
  useEffect(() => {
    storage.set('session', userId)
  }, [userId])

  // Birinchi ishga tushganda admin akkauntini yaratamiz
  useEffect(() => {
    if (users.some((u) => u.email === ADMIN_EMAIL)) return
    hashPassword(ADMIN_PASSWORD).then((passwordHash) =>
      setUsers((prev) =>
        prev.some((u) => u.email === ADMIN_EMAIL)
          ? prev
          : [
              ...prev,
              {
                id: 'admin', role: 'admin', firstName: 'Admin', lastName: '', email: ADMIN_EMAIL,
                phone: '+998 71 200 00 00', region: 'Toshkent shahri', city: 'Toshkent', address: '',
                passwordHash, createdAt: new Date().toISOString(),
              },
            ]
      )
    )
  }, [users])

  const user = users.find((u) => u.id === userId) || null

  const emailExists = (email) => users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())

  async function register(data) {
    const { password, confirmPassword, ...rest } = data
    const newUser = {
      ...rest,
      email: rest.email.trim().toLowerCase(),
      id: uid(),
      role: 'user',
      passwordHash: await hashPassword(password),
      createdAt: new Date().toISOString(),
    }
    setUsers((prev) => [...prev, newUser])
    setUserId(newUser.id)
    return newUser
  }

  // Natija: { user } yoki { error: 'wrong' | 'locked', wait: soniya }
  async function login(email, password) {
    const key = email.trim().toLowerCase()
    const attempts = storage.get('loginAttempts', {})
    const a = attempts[key] || { count: 0, until: 0 }
    if (a.until > Date.now()) return { error: 'locked', wait: Math.ceil((a.until - Date.now()) / 1000) }

    const found = users.find((u) => u.email === key)
    // Foydalanuvchi topilmasa ham xeshlaymiz — javob vaqtidan email borligini bilib bo'lmasin
    const ok = await verifyPassword(password, found ? found.passwordHash : 'pbkdf2$100000$00$00')
    if (!found || !ok) {
      a.count += 1
      if (a.count >= MAX_ATTEMPTS) a.until = Date.now() + LOCK_MS * 2 ** (a.count - MAX_ATTEMPTS)
      storage.set('loginAttempts', { ...attempts, [key]: a })
      if (a.until > Date.now()) return { error: 'locked', wait: Math.ceil((a.until - Date.now()) / 1000) }
      // Akkauntlar shu brauzerda saqlanadi — boshqa qurilmada ochilgan akkaunt bu yerda bo'lmaydi
      return { error: found ? 'wrong' : 'notfound' }
    }

    delete attempts[key]
    storage.set('loginAttempts', attempts)
    // Eski formatdagi parolni yangi, kuchli formatga o'tkazamiz
    if (isLegacyHash(found.passwordHash)) {
      const passwordHash = await hashPassword(password)
      setUsers((prev) => prev.map((u) => (u.id === found.id ? { ...u, passwordHash } : u)))
    }
    setUserId(found.id)
    return { user: found }
  }

  const logout = () => setUserId(null)

  // Emaildagi kod tasdiqlangandan keyin yangi parol o'rnatish va tizimga kirish
  async function resetPassword(email, newPassword) {
    const key = email.trim().toLowerCase()
    const found = users.find((u) => u.email === key)
    if (!found) return null
    const passwordHash = await hashPassword(newPassword)
    setUsers((prev) => prev.map((u) => (u.id === found.id ? { ...u, passwordHash } : u)))
    const attempts = storage.get('loginAttempts', {})
    delete attempts[key] // eski bloklashni olib tashlaymiz
    storage.set('loginAttempts', attempts)
    setUserId(found.id)
    return found
  }

  const updateProfile = (changes) =>
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...changes } : u)))

  async function changePassword(oldPassword, newPassword) {
    if (!(await verifyPassword(oldPassword, user.passwordHash))) return false
    updateProfile({ passwordHash: await hashPassword(newPassword) })
    return true
  }

  return (
    <AuthContext.Provider
      value={{ user, users, isAdmin: user?.role === 'admin', register, login, logout, resetPassword, emailExists, updateProfile, changePassword }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
