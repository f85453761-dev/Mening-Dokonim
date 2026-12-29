import { createContext, useContext, useState, useEffect } from 'react'
import { storage, hashPassword, uid } from '../utils'

// Foydalanuvchilar: ro'yxatdan o'tish, kirish, chiqish, profilni yangilash.
// Haqiqiy loyihada bu ishlar serverda bajariladi — bu yerda localStorage ishlatilgan.
const AuthContext = createContext(null)

// Test uchun admin akkaunti (README'da yozilgan)
const ADMIN_EMAIL = 'admin@dokon.uz'
const ADMIN_PASSWORD = 'admin123'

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

  async function login(email, password) {
    const found = users.find((u) => u.email === email.trim().toLowerCase())
    if (!found || found.passwordHash !== (await hashPassword(password))) return null
    setUserId(found.id)
    return found
  }

  const logout = () => setUserId(null)

  const updateProfile = (changes) =>
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...changes } : u)))

  async function changePassword(oldPassword, newPassword) {
    if (user.passwordHash !== (await hashPassword(oldPassword))) return false
    updateProfile({ passwordHash: await hashPassword(newPassword) })
    return true
  }

  return (
    <AuthContext.Provider
      value={{ user, users, isAdmin: user?.role === 'admin', register, login, logout, emailExists, updateProfile, changePassword }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
