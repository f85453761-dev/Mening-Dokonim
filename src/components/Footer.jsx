import { Link } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'

function Footer() {
  const { t } = useSettings()
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="logo">
            <span className="logo-mark">M</span>
            <span className="logo-text">Mening Do'konim</span>
          </Link>
          <p>{t('footer.desc')}</p>
        </div>
        <div>
          <h4>{t('footer.buyers')}</h4>
          <Link to="/about">{t('footer.howToOrder')}</Link>
          <Link to="/about">{t('footer.delivery')}</Link>
          <Link to="/about">{t('footer.returns')}</Link>
        </div>
        <div>
          <h4>{t('footer.company')}</h4>
          <Link to="/about">{t('nav.about')}</Link>
          <Link to="/catalog">{t('nav.catalog')}</Link>
          <Link to="/compare">{t('header.compare')}</Link>
        </div>
        <div>
          <h4>{t('footer.contacts')}</h4>
          <a href="tel:+998712000000">+998 (71) 200-00-00</a>
          <a href="mailto:info@mening-dokonim.uz">info@mening-dokonim.uz</a>
          <span className="muted">Telegram · Instagram</span>
        </div>
      </div>
      <div className="container footer-bottom">© 2026 Mening Do'konim · {t('footer.rights')}</div>
    </footer>
  )
}

export default Footer
