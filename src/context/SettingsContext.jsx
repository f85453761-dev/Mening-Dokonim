import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { dictionary } from '../i18n'
import { storage } from '../utils'

// Til, mavzu (kunduzgi/tungi) va bildirishnomalar uchun umumiy context
const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [lang, setLang] = useState(() => storage.get('lang', 'uz'))
  const [theme, setTheme] = useState(() =>
    storage.get('theme', window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  )
  const [toast, setToast] = useState(null)

  useEffect(() => {
    storage.set('lang', lang)
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    storage.set('theme', theme)
    document.documentElement.dataset.theme = theme
  }, [theme])

  // Bildirishnomani 2.5 soniyadan keyin yashirish
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  // Tarjima funksiyasi: t('catalog.found', { n: 5 })
  const t = useCallback(
    (key, vars = {}) => {
      const text = dictionary[lang][key] ?? dictionary.uz[key] ?? key
      return text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '')
    },
    [lang]
  )

  const notify = useCallback((message, type = 'success') => setToast({ message, type, id: Date.now() }), [])
  const toggleTheme = () => setTheme((v) => (v === 'dark' ? 'light' : 'dark'))

  return (
    <SettingsContext.Provider value={{ lang, setLang, theme, toggleTheme, t, toast, notify }}>
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => useContext(SettingsContext)
