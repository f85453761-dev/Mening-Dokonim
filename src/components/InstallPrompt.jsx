import { useEffect, useState } from 'react'
import { useSettings } from '../context/SettingsContext'
import { storage } from '../utils'

// Ilova allaqachon bosh ekrandan ochilganmi?
const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true

// iPhone/iPad Safari'da o'rnatish tugmasi yo'q — u yerda qo'lda qo'shish yo'riqnomasini ko'rsatamiz
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream

// Pastda chiqadigan "Ilovani o'rnating" taklifi va internet yo'qligi haqidagi xabar
function InstallPrompt() {
  const { t, notify } = useSettings()
  const [deferred, setDeferred] = useState(null) // brauzer bergan o'rnatish oynasi
  const [dismissed, setDismissed] = useState(() => storage.get('pwaDismissed', 0) > Date.now())
  const [offline, setOffline] = useState(() => !navigator.onLine)
  const [showIos] = useState(() => isIos() && !isStandalone())

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault() // brauzerning o'z bannerini to'xtatib, o'zimiznikini ko'rsatamiz
      setDeferred(e)
    }
    const onInstalled = () => {
      setDeferred(null)
      notify(t('pwa.installed'))
    }
    const onOnline = () => setOffline(false)
    const onOffline = () => setOffline(true)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [notify, t])

  const later = () => {
    storage.set('pwaDismissed', Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 kundan keyin yana taklif qilamiz
    setDismissed(true)
  }

  const install = async () => {
    if (!deferred) return
    deferred.prompt()
    await deferred.userChoice
    setDeferred(null)
  }

  const canShow = !dismissed && !isStandalone() && (deferred || showIos)

  return (
    <>
      {offline && <div className="offline-bar">📡 {t('pwa.offline')}</div>}
      {canShow && (
        <div className="install-card" role="dialog" aria-label={t('pwa.title')}>
          <img src="/icon-192.png" alt="" width="48" height="48" />
          <div className="install-text">
            <strong>{t('pwa.title')}</strong>
            <span>{deferred ? t('pwa.text') : t('pwa.ios')}</span>
          </div>
          <div className="install-actions">
            {deferred && <button className="btn primary" onClick={install}>{t('pwa.install')}</button>}
            <button className="btn outline" onClick={later}>{t('pwa.later')}</button>
          </div>
        </div>
      )}
    </>
  )
}

export default InstallPrompt
