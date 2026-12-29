import { useEffect, useState } from 'react'
import { useSettings } from '../context/SettingsContext'
import { storage } from '../utils'
import { useInstall, install, closeGuide } from '../pwa'

// Pastda chiqadigan "Ilovani o'rnating" taklifi va internet yo'qligi haqidagi xabar
function InstallPrompt() {
  const { t, notify } = useSettings()
  const { canPrompt, guideOpen, standalone, ios } = useInstall()
  const [dismissed, setDismissed] = useState(() => storage.get('pwaDismissed', 0) > Date.now())
  const [offline, setOffline] = useState(() => !navigator.onLine)

  useEffect(() => {
    const onInstalled = () => notify(t('pwa.installed'))
    const onOnline = () => setOffline(false)
    const onOffline = () => setOffline(true)
    window.addEventListener('appinstalled', onInstalled)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('appinstalled', onInstalled)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [notify, t])

  const later = () => {
    storage.set('pwaDismissed', Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 kundan keyin yana taklif qilamiz
    setDismissed(true)
    closeGuide()
  }

  // O'zi chiqadigan taklif (rad etilmagan bo'lsa) yoki tugma bosilganda ochilgan yo'riqnoma
  const auto = !dismissed && (canPrompt || ios)
  const show = !standalone && (guideOpen || auto)
  const text = canPrompt ? t('pwa.text') : ios ? t('pwa.ios') : t('pwa.manual')

  return (
    <>
      {offline && <div className="offline-bar">📡 {t('pwa.offline')}</div>}
      {show && (
        <div className="install-card" role="dialog" aria-label={t('pwa.title')}>
          <img src="/icon-192.png" alt="" width="48" height="48" />
          <div className="install-text">
            <strong>{t('pwa.title')}</strong>
            <span>{text}</span>
          </div>
          <div className="install-actions">
            {canPrompt && <button className="btn primary" onClick={install}>{t('pwa.install')}</button>}
            <button className="btn outline" onClick={canPrompt || !guideOpen ? later : closeGuide}>
              {canPrompt || !guideOpen ? t('pwa.later') : t('pwa.close')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default InstallPrompt
