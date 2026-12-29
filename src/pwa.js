// Ilovani (PWA) o'rnatish holati — sarlavhadagi tugma va pastdagi taklif oynasi birgalikda ishlatadi.
// Bu fayl main.jsx'da birinchi bo'lib yuklanadi, shunda brauzerning
// `beforeinstallprompt` signali React ishga tushmasdan oldin ham ushlab qolinadi.
import { useEffect, useReducer } from 'react'

let deferred = null // brauzer bergan o'rnatish oynasi
let guideOpen = false // qo'lda o'rnatish yo'riqnomasi ochiqmi
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true

export const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent)

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault() // brauzerning o'z bannerini to'xtatib, o'zimiznikini ko'rsatamiz
  deferred = e
  emit()
})
window.addEventListener('appinstalled', () => {
  deferred = null
  guideOpen = false
  emit()
})

// Tugma bosilganda: brauzer ruxsat bergan bo'lsa — darhol o'rnatish oynasi,
// aks holda (iPhone yoki Chrome hali taklif qilmagan) — qo'lda qilish yo'riqnomasi
export async function install() {
  if (deferred) {
    const e = deferred
    e.prompt()
    await e.userChoice
    deferred = null
  } else {
    guideOpen = true
  }
  emit()
}

export function closeGuide() {
  guideOpen = false
  emit()
}

export function useInstall() {
  const [, rerender] = useReducer((x) => x + 1, 0)
  useEffect(() => {
    listeners.add(rerender)
    return () => listeners.delete(rerender)
  }, [])
  return { canPrompt: !!deferred, guideOpen, standalone: isStandalone(), ios: isIos() }
}
