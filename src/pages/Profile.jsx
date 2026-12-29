import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Field, PasswordInput, Empty } from '../components/Common'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { useSettings } from '../context/SettingsContext'
import { regions } from '../i18n'
import { formatPrice, formatDate, formatPhone, isPhone } from '../utils'

const STATUS_STEPS = ['new', 'processing', 'shipped', 'delivered']

function ProfileInfo() {
  const { t, notify } = useSettings()
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({
    firstName: user.firstName, lastName: user.lastName, phone: user.phone || '+998 ',
    region: user.region || '', city: user.city || '', address: user.address || '',
  })
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setForm({ ...form, [k]: k === 'phone' ? formatPhone(e.target.value) : e.target.value })

  const save = (e) => {
    e.preventDefault()
    const errs = {}
    if (form.firstName.trim().length < 2) errs.firstName = t('err.name')
    if (!isPhone(form.phone)) errs.phone = t('err.phone')
    setErrors(errs)
    if (Object.keys(errs).length) return
    updateProfile(form)
    notify(t('profile.saved'))
  }

  return (
    <form className="panel form-grid" onSubmit={save}>
      <Field label={t('form.firstName')} error={errors.firstName}><input value={form.firstName} onChange={set('firstName')} /></Field>
      <Field label={t('form.lastName')}><input value={form.lastName} onChange={set('lastName')} /></Field>
      <Field label={t('form.email')}><input value={user.email} disabled /></Field>
      <Field label={t('form.phone')} error={errors.phone}><input value={form.phone} onChange={set('phone')} /></Field>
      <Field label={t('form.region')}>
        <select value={form.region} onChange={set('region')}>
          <option value="">{t('form.choose')}</option>
          {regions.map((r) => <option key={r}>{r}</option>)}
        </select>
      </Field>
      <Field label={t('form.city')}><input value={form.city} onChange={set('city')} /></Field>
      <div className="span-2"><Field label={t('form.address')}><input value={form.address} onChange={set('address')} /></Field></div>
      <div className="span-2"><button className="btn primary">{t('common.save')}</button></div>
    </form>
  )
}

function ProfileOrders() {
  const { t, lang } = useSettings()
  const { user } = useAuth()
  const { orders, setOrderStatus } = useShop()
  const mine = orders.filter((o) => o.userId === user.id)
  const cur = t('currency')

  if (mine.length === 0) {
    return <Empty icon="📦" text={t('profile.noOrders')} action={<Link to="/catalog" className="btn primary">{t('cart.startShopping')}</Link>} />
  }

  return (
    <div className="orders">
      {mine.map((o) => (
        <div key={o.id} className="order-card">
          <div className="order-head">
            <div>
              <strong>#{o.id}</strong>
              <span className="muted"> · {formatDate(o.createdAt, lang)}</span>
            </div>
            <span className={`status ${o.status}`}>{t(`status.${o.status}`)}</span>
          </div>

          {o.status !== 'cancelled' && (
            <div className="order-track">
              {STATUS_STEPS.map((s, i) => (
                <div key={s} className={i <= STATUS_STEPS.indexOf(o.status) ? 'track-step done' : 'track-step'}>
                  <span className="dot" />{t(`status.${s}`)}
                </div>
              ))}
            </div>
          )}

          <div className="order-items">
            {o.items.map((i) => (
              <Link key={i.id} to={`/product/${i.id}`} title={`${i.name} × ${i.qty}`}>
                <img loading="lazy" decoding="async" src={i.image} alt={i.name} />
              </Link>
            ))}
          </div>
          <div className="order-foot">
            <span className="muted">{t('profile.items', { n: o.items.reduce((s, i) => s + i.qty, 0) })} · {t(`delivery.${o.deliveryMethod}`)} · {t(`pay.${o.payment}`)}</span>
            <strong>{formatPrice(o.total, cur)}</strong>
          </div>
          {o.status === 'new' && (
            <button className="link-btn danger" onClick={() => setOrderStatus(o.id, 'cancelled')}>{t('profile.cancel')}</button>
          )}
        </div>
      ))}
    </div>
  )
}

function ProfileSecurity() {
  const { t, notify } = useSettings()
  const { changePassword } = useAuth()
  const [form, setForm] = useState({ old: '', next: '', confirm: '' })
  const [errors, setErrors] = useState({})

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.old) errs.old = t('err.required')
    if (form.next.length < 8 || !/\d/.test(form.next) || !/[a-zA-Z]/.test(form.next)) errs.next = t('err.password')
    if (form.confirm !== form.next) errs.confirm = t('err.match')
    setErrors(errs)
    if (Object.keys(errs).length) return
    if (!(await changePassword(form.old, form.next))) return setErrors({ old: t('profile.pwWrong') })
    setForm({ old: '', next: '', confirm: '' })
    notify(t('profile.pwChanged'))
  }

  return (
    <form className="panel form-grid one narrow" onSubmit={submit}>
      <Field label={t('profile.oldPassword')} error={errors.old}><PasswordInput value={form.old} onChange={(e) => setForm({ ...form, old: e.target.value })} autoComplete="current-password" /></Field>
      <Field label={t('profile.newPassword')} error={errors.next} hint={t('reg.pwRules')}><PasswordInput value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} autoComplete="new-password" /></Field>
      <Field label={t('form.confirmPassword')} error={errors.confirm}><PasswordInput value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} autoComplete="new-password" /></Field>
      <button className="btn primary">{t('profile.changePw')}</button>
    </form>
  )
}

// Profil sahifasi: ?tab=info | orders | security
function Profile() {
  const { t, lang, notify } = useSettings()
  const { user, logout, isAdmin } = useAuth()
  const { orders, favorites } = useShop()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const tab = params.get('tab') || 'info'
  const myOrders = orders.filter((o) => o.userId === user.id)

  const tabs = [
    { id: 'info', label: t('profile.info') },
    { id: 'orders', label: `${t('profile.orders')} (${myOrders.length})` },
    { id: 'security', label: t('profile.security') },
  ]

  return (
    <div className="container">
      <div className="profile-layout">
        <aside className="profile-side">
          <div className="profile-card">
            <span className="avatar big">{user.firstName[0]}{user.lastName?.[0]}</span>
            <strong>{user.firstName} {user.lastName}</strong>
            <span className="muted">{user.email}</span>
            <span className="muted small">{t('profile.memberSince', { d: formatDate(user.createdAt, lang) })}</span>
          </div>
          <div className="profile-stats">
            <div><strong>{myOrders.length}</strong><span>{t('profile.orders')}</span></div>
            <div><strong>{favorites.length}</strong><span>{t('header.favorites')}</span></div>
          </div>
          <nav className="side-nav">
            {tabs.map((tb) => (
              <button key={tb.id} className={tab === tb.id ? 'active' : ''} onClick={() => setParams({ tab: tb.id })}>{tb.label}</button>
            ))}
            <Link to="/favorites">{t('header.favorites')}</Link>
            {isAdmin && <Link to="/admin">{t('header.admin')}</Link>}
            <button className="danger" onClick={() => { navigate('/'); logout(); notify(t('auth.loggedOut')) }}>{t('header.logout')}</button>
          </nav>
        </aside>

        <section className="profile-main">
          <h1 className="page-title">{tabs.find((x) => x.id === tab)?.label}</h1>
          {tab === 'info' && <ProfileInfo />}
          {tab === 'orders' && <ProfileOrders />}
          {tab === 'security' && <ProfileSecurity />}
        </section>
      </div>
    </div>
  )
}

export default Profile
