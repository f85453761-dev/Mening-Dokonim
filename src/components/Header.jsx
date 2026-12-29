import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { CartIcon, HeartIcon, SearchIcon, UserIcon, GridIcon, CompareIcon, MoonIcon, SunIcon } from './Icons'
import { useInstall, install } from '../pwa'

function Header() {
  const { t, lang, setLang, theme, toggleTheme, notify } = useSettings()
  const { user, isAdmin, logout } = useAuth()
  const { cartCount, favorites, compare } = useShop()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const { standalone } = useInstall() // ilova ichidan ochilgan bo'lsa, tugma kerak emas

  // URL'dagi qidiruv so'zi o'zgarsa, inputni yangilaymiz
  useEffect(() => {
    setQuery(params.get('q') || '')
  }, [params])

  // Menyudan tashqariga bosilsa yopiladi
  useEffect(() => {
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const submit = (e) => {
    e.preventDefault()
    navigate(query.trim() ? `/catalog?q=${encodeURIComponent(query.trim())}` : '/catalog')
  }

  const handleLogout = () => {
    // Avval bosh sahifaga o'tamiz, aks holda yopiq sahifa "Kirish"ga yo'naltirib yuboradi
    navigate('/')
    logout()
    setMenuOpen(false)
    notify(t('auth.loggedOut'))
  }

  return (
    <header className="header">
      <div className="topbar">
        <div className="container topbar-inner">
          <div className="topbar-left">
            <span className="topbar-city">📍 {t('topbar.city')}</span>
            {!standalone && (
              <button className="install-btn" onClick={install}>📲 {t('pwa.button')}</button>
            )}
          </div>
          <span className="topbar-center">{t('topbar.shipping')}</span>
          <div className="topbar-right">
            <NavLink to="/about">{t('nav.about')}</NavLink>
            <div className="lang-switch">
              <button className={lang === 'uz' ? 'active' : ''} onClick={() => setLang('uz')}>O'z</button>
              <button className={lang === 'ru' ? 'active' : ''} onClick={() => setLang('ru')}>Ру</button>
            </div>
            <button className="theme-btn" onClick={toggleTheme} title={t(theme === 'dark' ? 'theme.light' : 'theme.dark')}>
              {theme === 'dark' ? <SunIcon size={16} /> : <MoonIcon size={16} />}
            </button>
          </div>
        </div>
      </div>

      <div className="container header-main">
        <Link to="/" className="logo">
          <span className="logo-mark">M</span>
          <span className="logo-text">Mening Do'konim</span>
        </Link>

        <Link to="/catalog" className="catalog-btn">
          <GridIcon size={18} /> {t('nav.catalog')}
        </Link>

        <form className="search" onSubmit={submit}>
          <input
            type="search"
            placeholder={t('search.placeholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="search-btn" aria-label="search"><SearchIcon size={18} /></button>
        </form>

        <nav className="header-actions">
          <div className="user-menu" ref={menuRef}>
            {user ? (
              <button className="action" onClick={() => setMenuOpen((v) => !v)}>
                <span className="avatar">{user.firstName[0]}</span>
                <span className="action-label">{user.firstName}</span>
              </button>
            ) : (
              <NavLink to="/login" className="action">
                <UserIcon /><span className="action-label">{t('header.login')}</span>
              </NavLink>
            )}
            {menuOpen && user && (
              <div className="dropdown" onClick={() => setMenuOpen(false)}>
                <div className="dropdown-head">
                  <strong>{user.firstName} {user.lastName}</strong>
                  <span>{user.email}</span>
                </div>
                <Link to="/profile">{t('header.profile')}</Link>
                <Link to="/profile?tab=orders">{t('header.orders')}</Link>
                {isAdmin && <Link to="/admin">{t('header.admin')}</Link>}
                <button onClick={handleLogout}>{t('header.logout')}</button>
              </div>
            )}
          </div>

          <NavLink to="/compare" className="action hide-mobile">
            <CompareIcon />
            {compare.length > 0 && <span className="badge">{compare.length}</span>}
            <span className="action-label">{t('header.compare')}</span>
          </NavLink>
          <NavLink to="/favorites" className="action">
            <HeartIcon />
            {favorites.length > 0 && <span className="badge">{favorites.length}</span>}
            <span className="action-label">{t('header.favorites')}</span>
          </NavLink>
          <NavLink to="/cart" className="action">
            <CartIcon />
            {cartCount > 0 && <span className="badge">{cartCount}</span>}
            <span className="action-label">{t('header.cart')}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Header
