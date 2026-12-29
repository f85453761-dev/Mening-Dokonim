import { Link } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'

function NotFound() {
  const { t } = useSettings()
  return (
    <div className="container">
      <div className="not-found">
        <div className="nf-code">404</div>
        <h1>{t('nf.title')}</h1>
        <p className="muted">{t('nf.text')}</p>
        <Link to="/" className="btn primary">{t('nf.home')}</Link>
      </div>
    </div>
  )
}

export default NotFound
