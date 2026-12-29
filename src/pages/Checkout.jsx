import { useState, useRef } from 'react'
import { Navigate, useNavigate, Link } from 'react-router-dom'
import { Stepper, Field } from '../components/Common'
import { useShop } from '../context/ShopContext'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'
import { regions } from '../i18n'
import { formatPrice, formatPhone, isPhone, monthlyPayment } from '../utils'
import { sendOrderToTelegram } from '../telegram'

// Buyurtmani rasmiylashtirish: 4 qadam
function Checkout() {
  const { t } = useSettings()
  const { user } = useAuth()
  const { cartItems, subtotal, promoDiscount, deliveryPrice, placeOrder, loading } = useShop()
  const navigate = useNavigate()
  const cur = t('currency')

  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [recipient, setRecipient] = useState({
    name: `${user.firstName} ${user.lastName}`.trim(),
    phone: user.phone || '+998 ',
    region: user.region || '',
    city: user.city || '',
    address: user.address || '',
    comment: '',
  })
  const [deliveryMethod, setDeliveryMethod] = useState('courier')
  const [payment, setPayment] = useState('cash')
  const placedRef = useRef(false)

  if (loading) return <div className="container"><div className="product-skeleton skeleton-box" /></div>
  // Buyurtma berilgach savatcha bo'shaydi — o'shanda savatchaga qaytarmaymiz
  if (cartItems.length === 0 && !placedRef.current) return <Navigate to="/cart" replace />

  const delivery = deliveryPrice(deliveryMethod)
  const total = subtotal - promoDiscount + delivery
  const set = (k) => (e) => setRecipient({ ...recipient, [k]: k === 'phone' ? formatPhone(e.target.value) : e.target.value })

  const validate = () => {
    const e = {}
    if (recipient.name.trim().length < 2) e.name = t('err.name')
    if (!isPhone(recipient.phone)) e.phone = t('err.phone')
    if (deliveryMethod !== 'pickup') {
      if (!recipient.region) e.region = t('err.required')
      if (!recipient.city.trim()) e.city = t('err.required')
      if (recipient.address.trim().length < 5) e.address = t('err.address')
    }
    if (deliveryMethod === 'express' && recipient.region && recipient.region !== 'Toshkent shahri') e.region = t('delivery.expressText')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => {
    if (step === 0 && !validate()) return
    if (step === 1 && !validate()) return setStep(0)
    setStep((s) => s + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const confirm = () => {
    placedRef.current = true
    const order = placeOrder({ userId: user.id, recipient, deliveryMethod, payment })
    // Do'kon egasiga Telegram orqali xabar (mijoz kutib qolmasligi uchun fonda yuboriladi)
    sendOrderToTelegram(order, user)
    navigate(`/order/${order.id}`, { replace: true })
  }

  const deliveryOptions = [
    { id: 'courier', price: deliveryPrice('courier') },
    { id: 'pickup', price: 0 },
    { id: 'express', price: deliveryPrice('express') },
  ]
  const paymentOptions = ['cash', 'terminal', 'installment']

  return (
    <div className="container narrow-wide">
      <h1 className="page-title">{t('checkout.title')}</h1>
      <Stepper steps={[t('checkout.s1'), t('checkout.s2'), t('checkout.s3'), t('checkout.s4')]} current={step} />

      <div className="cart-layout">
        <div className="panel">
          {step === 0 && (
            <div className="form-grid">
              <Field label={t('form.fullName')} error={errors.name}>
                <input value={recipient.name} onChange={set('name')} />
              </Field>
              <Field label={t('form.phone')} error={errors.phone}>
                <input value={recipient.phone} onChange={set('phone')} inputMode="tel" />
              </Field>
              <Field label={t('form.region')} error={errors.region}>
                <select value={recipient.region} onChange={set('region')}>
                  <option value="">{t('form.choose')}</option>
                  {regions.map((r) => <option key={r}>{r}</option>)}
                </select>
              </Field>
              <Field label={t('form.city')} error={errors.city}>
                <input value={recipient.city} onChange={set('city')} />
              </Field>
              <div className="span-2">
                <Field label={t('form.address')} error={errors.address}>
                  <input value={recipient.address} onChange={set('address')} />
                </Field>
              </div>
              <div className="span-2">
                <Field label={t('checkout.comment')}>
                  <textarea rows={2} value={recipient.comment} onChange={set('comment')} />
                </Field>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="options">
              {deliveryOptions.map((o) => (
                <label key={o.id} className={deliveryMethod === o.id ? 'option active' : 'option'}>
                  <input type="radio" name="delivery" checked={deliveryMethod === o.id} onChange={() => setDeliveryMethod(o.id)} />
                  <div>
                    <strong>{t(`delivery.${o.id}`)}</strong>
                    <span className="muted">{t(`delivery.${o.id}Text`)}</span>
                  </div>
                  <span className="option-price">{o.price ? formatPrice(o.price, cur) : t('cart.free')}</span>
                </label>
              ))}
              {errors.region && <p className="field-error">{errors.region}</p>}
            </div>
          )}

          {step === 2 && (
            <div className="options">
              {paymentOptions.map((p) => (
                <label key={p} className={payment === p ? 'option active' : 'option'}>
                  <input type="radio" name="payment" checked={payment === p} onChange={() => setPayment(p)} />
                  <div>
                    <strong>{t(`pay.${p}`)}</strong>
                    <span className="muted">{t(`pay.${p}Text`, { m: formatPrice(monthlyPayment(total), cur) })}</span>
                  </div>
                </label>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="confirm">
              <div className="confirm-block">
                <h4>{t('checkout.recipient')} <button className="link-btn" onClick={() => setStep(0)}>{t('common.edit')}</button></h4>
                <p>{recipient.name}, {recipient.phone}</p>
                {deliveryMethod !== 'pickup' && <p className="muted">{recipient.region}, {recipient.city}, {recipient.address}</p>}
              </div>
              <div className="confirm-block">
                <h4>{t('checkout.s2')} <button className="link-btn" onClick={() => setStep(1)}>{t('common.edit')}</button></h4>
                <p>{t(`delivery.${deliveryMethod}`)} — {t(`delivery.${deliveryMethod}Text`)}</p>
              </div>
              <div className="confirm-block">
                <h4>{t('checkout.s3')} <button className="link-btn" onClick={() => setStep(2)}>{t('common.edit')}</button></h4>
                <p>{t(`pay.${payment}`)}</p>
              </div>
              <div className="confirm-block">
                <h4>{t('checkout.summary')}</h4>
                {cartItems.map((i) => (
                  <div key={i.id} className="mini-item">
                    <img loading="lazy" decoding="async" src={i.image} alt="" />
                    <span>{i.name} × {i.qty}</span>
                    <strong>{formatPrice(i.price * i.qty, cur)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="step-buttons">
            {step > 0 ? (
              <button className="btn outline" onClick={() => setStep((s) => s - 1)}>← {t('common.back')}</button>
            ) : (
              <Link to="/cart" className="btn outline">← {t('cart.title')}</Link>
            )}
            {step < 3 ? (
              <button className="btn primary" onClick={next}>{t('common.next')} →</button>
            ) : (
              <button className="btn success" onClick={confirm}>{t('checkout.confirm')}</button>
            )}
          </div>
        </div>

        <aside className="summary">
          <h4>{t('checkout.summary')}</h4>
          <div className="summary-thumbs">
            {cartItems.map((i) => <img loading="lazy" decoding="async" key={i.id} src={i.image} alt="" title={i.name} />)}
          </div>
          <div className="summary-rows">
            <div className="row"><span>{t('cart.items', { n: cartItems.reduce((s, i) => s + i.qty, 0) })}</span><span>{formatPrice(subtotal, cur)}</span></div>
            {promoDiscount > 0 && <div className="row green"><span>{t('cart.discount')}</span><span>−{formatPrice(promoDiscount, cur)}</span></div>}
            <div className="row"><span>{t('cart.delivery')}</span><span>{delivery ? formatPrice(delivery, cur) : t('cart.free')}</span></div>
            <div className="row total"><span>{t('cart.total')}</span><strong>{formatPrice(total, cur)}</strong></div>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default Checkout
