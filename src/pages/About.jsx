import { useState } from 'react'
import { Breadcrumbs, Field } from '../components/Common'
import { useSettings } from '../context/SettingsContext'
import { useShop } from '../context/ShopContext'
import { useAuth } from '../context/AuthContext'
import { isEmail } from '../utils'

function About() {
  const { t, notify } = useSettings()
  const { products } = useShop()
  const { user } = useAuth()
  const [form, setForm] = useState({ name: user ? user.firstName : '', email: user?.email || '', message: '' })
  const [errors, setErrors] = useState({})

  const categoriesCount = new Set(products.map((p) => p.category)).size
  const stats = [
    { value: products.length || '190+', label: t('about.stat1') },
    { value: categoriesCount || 24, label: t('about.stat2') },
    { value: 14, label: t('about.stat3') },
    { value: '24/7', label: t('about.stat4') },
  ]

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (form.name.trim().length < 2) errs.name = t('err.name')
    if (!isEmail(form.email)) errs.email = t('err.email')
    if (form.message.trim().length < 10) errs.message = t('err.required')
    setErrors(errs)
    if (Object.keys(errs).length) return
    setForm({ ...form, message: '' })
    notify(t('about.sent'))
  }

  return (
    <div className="container">
      <Breadcrumbs items={[{ to: '/', label: t('nav.home') }, { label: t('about.title') }]} />
      <section className="about-hero">
        <h1>{t('about.title')}</h1>
        <p>{t('about.text')}</p>
      </section>
      <div className="stats about-stats">
        {stats.map((s) => (
          <div key={s.label} className="stat">
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      <div className="about-grid">
        <form className="panel" onSubmit={submit} noValidate>
          <h3>{t('about.contact')}</h3>
          <Field label={t('form.firstName')} error={errors.name}><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label={t('form.email')} error={errors.email}><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label={t('form.message')} error={errors.message}><textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></Field>
          <button className="btn primary">{t('about.send')}</button>
        </form>
        <div className="panel contact-info">
          <h3>{t('footer.contacts')}</h3>
          <p>📍 Toshkent sh., Amir Temur ko'chasi, 1</p>
          <p>📞 +998 (71) 200-00-00</p>
          <p>✉️ info@mening-dokonim.uz</p>
          <p>🕘 09:00 – 21:00</p>
        </div>
      </div>
    </div>
  )
}

export default About
