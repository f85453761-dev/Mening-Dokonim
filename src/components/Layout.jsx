import { useEffect } from 'react'
import { Outlet, useLocation, NavLink } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import InstallPrompt from './InstallPrompt'
import { useSettings } from '../context/SettingsContext'
import { useShop } from '../context/ShopContext'
import { useAuth } from '../context/AuthContext'
import { GridIcon, HeartIcon, CartIcon, UserIcon } from './Icons'

// Barcha sahifalar uchun umumiy karkas: header, sahifa, footer
function Layout() {
  const { pathname } = useLocation()
  const { toast, t } = useSettings()
  const { cartCount } = useShop()
  const { user } = useAuth()

  // Sahifa almashganda tepaga qaytish
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="app">
      <Header />
      <main className="main">
        <Outlet />
      </main>
      <Footer />
      <InstallPrompt />

      {/* Telefonlar uchun pastki menyu */}
      <nav className="bottom-nav">
        <NavLink to="/" end><span className="bn-logo">M</span>{t('nav.home')}</NavLink>
        <NavLink to="/catalog"><GridIcon size={20} />{t('nav.catalog')}</NavLink>
        <NavLink to="/cart">
          <CartIcon size={20} />{t('header.cart')}
          {cartCount > 0 && <span className="badge">{cartCount}</span>}
        </NavLink>
        <NavLink to="/favorites"><HeartIcon size={20} />{t('header.favorites')}</NavLink>
        <NavLink to={user ? '/profile' : '/login'}><UserIcon size={20} />{user ? user.firstName : t('header.login')}</NavLink>
      </nav>

      {toast && (
        <div key={toast.id} className={`toast ${toast.type}`}>
          {toast.type === 'error' ? '⚠️' : '✅'} {toast.message}
        </div>
      )}
    </div>
  )
}

export default Layout
