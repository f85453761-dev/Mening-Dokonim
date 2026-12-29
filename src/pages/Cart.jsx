import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Breadcrumbs, Empty } from '../components/Common'
import { useShop, FREE_DELIVERY_FROM } from '../context/ShopContext'
import { useSettings } from '../context/SettingsContext'
import { formatPrice } from '../utils'
import { TrashIcon, HeartIcon } from '../components/Icons'

function Cart() {
  const { t } = useSettings()
  const navigate = useNavigate()
  const {
    cartItems, subtotal, promo, promoPercent, promoDiscount, deliveryPrice, loading,
    setQty, removeFromCart, clearCart, applyPromo, removePromo, favorites, toggleFavorite,
  } = useShop()
  const [code, setCode] = useState('')
  const [promoError, setPromoError] = useState('')
  const cur = t('currency')

  if (loading) return <div className="container"><div className="product-skeleton skeleton-box" /></div>

  if (cartItems.length === 0) {
    return (
      <div className="container">
        <Empty icon="🛒" text={t('cart.empty')} action={<Link to="/catalog" className="btn primary">{t('cart.startShopping')}</Link>} />
      </div>
    )
  }

  const delivery = deliveryPrice('courier')
  const total = subtotal - promoDiscount + delivery
  const leftForFree = FREE_DELIVERY_FROM - (subtotal - promoDiscount)
  const count = cartItems.reduce((s, i) => s + i.qty, 0)

  const submitPromo = (e) => {
    e.preventDefault()
    if (applyPromo(code)) {
      setCode('')
      setPromoError('')
    } else setPromoError(t('cart.promoInvalid'))
  }

  return (
    <div className="container">
      <Breadcrumbs items={[{ to: '/', label: t('nav.home') }, { label: t('cart.title') }]} />
      <div className="page-head">
        <h1 className="page-title">{t('cart.title')} <span className="muted">· {count}</span></h1>
        <button className="link-btn danger" onClick={clearCart}>{t('cart.clear')}</button>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          <div className={leftForFree > 0 ? 'shipping-bar' : 'shipping-bar ok'}>
            {leftForFree > 0 ? t('cart.freeLeft', { sum: formatPrice(leftForFree, cur) }) : '🎉 ' + t('cart.freeOk')}
            <div className="progress"><div style={{ width: Math.min(100, ((subtotal - promoDiscount) / FREE_DELIVERY_FROM) * 100) + '%' }} /></div>
          </div>

          {cartItems.map((item) => (
            <div key={item.id} className="cart-row">
              <Link to={`/product/${item.id}`}><img loading="lazy" decoding="async" src={item.image} alt={item.name} /></Link>
              <div className="cart-row-info">
                <Link to={`/product/${item.id}`} className="cart-row-title">{item.name}</Link>
                <span className="muted">{item.brand}</span>
                <div className="cart-row-actions">
                  <button className={favorites.includes(item.id) ? 'link-btn fav-on' : 'link-btn'} onClick={() => toggleFavorite(item.id)}>
                    <HeartIcon size={16} filled={favorites.includes(item.id)} /> {t('header.favorites')}
                  </button>
                  <button className="link-btn" onClick={() => removeFromCart(item.id)}>
                    <TrashIcon size={16} /> {t('common.delete')}
                  </button>
                </div>
              </div>
              <div className="qty">
                <button onClick={() => setQty(item.id, item.qty - 1)}>−</button>
                <span>{item.qty}</span>
                <button onClick={() => setQty(item.id, item.qty + 1)} disabled={item.qty >= item.stock}>+</button>
              </div>
              <div className="cart-row-price">
                <strong>{formatPrice(item.price * item.qty, cur)}</strong>
                {item.qty > 1 && <span className="muted">{formatPrice(item.price, cur)} × {item.qty}</span>}
              </div>
            </div>
          ))}
        </div>

        <aside className="summary">
          <form className="promo" onSubmit={submitPromo}>
            <h4>{t('cart.promo')}</h4>
            {promo ? (
              <div className="promo-applied">
                <span>✅ {promo} — {t('cart.promoApplied', { p: promoPercent })}</span>
                <button type="button" className="link-btn" onClick={removePromo}>{t('cart.removePromo')}</button>
              </div>
            ) : (
              <>
                <div className="promo-row">
                  <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={t('cart.promoPlaceholder')} />
                  <button className="btn outline" disabled={!code.trim()}>{t('cart.apply')}</button>
                </div>
                {promoError ? <span className="field-error">{promoError}</span> : <span className="field-hint">{t('cart.promoHint')}</span>}
              </>
            )}
          </form>

          <div className="summary-rows">
            <div className="row"><span>{t('cart.items', { n: count })}</span><span>{formatPrice(subtotal, cur)}</span></div>
            {promoDiscount > 0 && (
              <div className="row green"><span>{t('cart.discount')}</span><span>−{formatPrice(promoDiscount, cur)}</span></div>
            )}
            <div className="row"><span>{t('cart.delivery')}</span><span>{delivery ? formatPrice(delivery, cur) : t('cart.free')}</span></div>
            <div className="row total"><span>{t('cart.total')}</span><strong>{formatPrice(total, cur)}</strong></div>
          </div>
          <button className="btn primary full big" onClick={() => navigate('/checkout')}>{t('cart.checkout')}</button>
        </aside>
      </div>
    </div>
  )
}

export default Cart
