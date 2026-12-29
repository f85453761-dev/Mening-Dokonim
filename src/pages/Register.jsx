import { useState } from 'react'
import { Link, useNavigate, useSearchParams, Navigate } from 'react-router-dom'
import { Field, PasswordInput, Stepper, safeRedirect } from '../components/Common'
import { AuthAside } from './Login'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'
import { regions } from '../i18n'
import { categoryNames } from '../api'
import { isEmail, isPhone, formatPhone, passwordStrength } from '../utils'

const INTERESTS = ['smartphones', 'laptops', 'fragrances', 'beauty', 'mens-shoes', 'womens-bags', 'furniture', 'sports-accessories', 'groceries']

const initialForm = {
  firstName: '', lastName: '', birthDate: '', gender: '',
  email: '', phone: '+998 ',
  region: '', city: '', address: '', zip: '',
  password: '', confirmPassword: '',
  interests: [], newsletter: true, terms: false,
}

// Yoshni hisoblash
const ageOf = (date) => {
  const b = new Date(date)
  const now = new Date()
  let age = now.getFullYear() - b.getFullYear()
  if (now < new Date(now.getFullYear(), b.getMonth(), b.getDate())) age--
  return age
}

// Ko'p bosqichli ro'yxatdan o'tish: 5 qadam
function Register() {
  const { t, lang, notify } = useSettings()
  const { register, emailExists, user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = safeRedirect(params.get('redirect'))

  const [step, setStep] = useState(0)
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  if (user && !submitting) return <Navigate to="/profile" replace />

  const steps = [t('reg.s1'), t('reg.s2'), t('reg.s3'), t('reg.s4'), t('reg.s5')]
  const set = (k) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : k === 'phone' ? formatPhone(e.target.value) : e.target.value
    setForm({ ...form, [k]: value })
    if (errors[k]) setErrors({ ...errors, [k]: '' })
  }

  // Har bir qadam uchun tekshiruv
  const validateStep = (s) => {
    const e = {}
    if (s === 0) {
      if (form.firstName.trim().length < 2) e.firstName = t('err.name')
      if (form.lastName.trim().length < 2) e.lastName = t('err.name')
      if (!form.birthDate) e.birthDate = t('err.required')
      else if (ageOf(form.birthDate) < 16) e.birthDate = t('err.age')
      if (!form.gender) e.gender = t('err.required')
    }
    if (s === 1) {
      if (!isEmail(form.email)) e.email = t('err.email')
      else if (emailExists(form.email)) e.email = t('err.emailTaken')
      if (!isPhone(form.phone)) e.phone = t('err.phone')
    }
    if (s === 2) {
      if (!form.region) e.region = t('err.required')
      if (!form.city.trim()) e.city = t('err.required')
      if (form.address.trim().length < 5) e.address = t('err.address')
    }
    if (s === 3) {
      if (form.password.length < 8 || !/\d/.test(form.password) || !/[a-zA-Z]/.test(form.password)) e.password = t('err.password')
      if (form.confirmPassword !== form.password) e.confirmPassword = t('err.match')
    }
    if (s === 4 && !form.terms) e.terms = t('err.terms')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => validateStep(step) && setStep((s) => s + 1)
  const back = () => setStep((s) => s - 1)

  const submit = async (e) => {
    e.preventDefault()
    if (step < 4) return next()
    if (!validateStep(4)) return
    setSubmitting(true)
    const { terms, ...data } = form
    await register({ ...data, firstName: data.firstName.trim(), lastName: data.lastName.trim(), termsAccepted: terms })
    notify(t('reg.done'))
    navigate(redirect, { replace: true })
  }

  const toggleInterest = (slug) =>
    setForm({ ...form, interests: form.interests.includes(slug) ? form.interests.filter((i) => i !== slug) : [...form.interests, slug] })

  const strength = passwordStrength(form.password)
  const maxDate = new Date().toISOString().slice(0, 10)

  return (
    <div className="auth-page">
      <AuthAside />
      <div className="auth-form-wrap">
        <form className="auth-form wide" onSubmit={submit} noValidate>
          <h1>{t('auth.register')}</h1>
          <Stepper steps={steps} current={step} />
          <div className="step-head">
            <span className="muted">{t('reg.stepOf', { a: step + 1, b: steps.length })}</span>
            <h3>{steps[step]}</h3>
            <p className="muted">{t(`reg.s${step + 1}Text`)}</p>
          </div>

          {step === 0 && (
            <div className="form-grid">
              <Field label={t('form.firstName')} error={errors.firstName}>
                <input value={form.firstName} onChange={set('firstName')} autoComplete="given-name" autoFocus />
              </Field>
              <Field label={t('form.lastName')} error={errors.lastName}>
                <input value={form.lastName} onChange={set('lastName')} autoComplete="family-name" />
              </Field>
              <Field label={t('form.birthDate')} error={errors.birthDate}>
                <input type="date" max={maxDate} value={form.birthDate} onChange={set('birthDate')} />
              </Field>
              <Field label={t('form.gender')} error={errors.gender}>
                <div className="segmented">
                  {['male', 'female'].map((g) => (
                    <button type="button" key={g} className={form.gender === g ? 'active' : ''} onClick={() => setForm({ ...form, gender: g })}>
                      {t(`gender.${g}`)}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          )}

          {step === 1 && (
            <div className="form-grid one">
              <Field label={t('form.email')} error={errors.email}>
                <input type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="example@mail.uz" autoFocus />
              </Field>
              <Field label={t('form.phone')} error={errors.phone}>
                <input value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" />
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="form-grid">
              <Field label={t('form.region')} error={errors.region}>
                <select value={form.region} onChange={set('region')}>
                  <option value="">{t('form.choose')}</option>
                  {regions.map((r) => <option key={r}>{r}</option>)}
                </select>
              </Field>
              <Field label={t('form.city')} error={errors.city}>
                <input value={form.city} onChange={set('city')} />
              </Field>
              <div className="span-2">
                <Field label={t('form.address')} error={errors.address}>
                  <input value={form.address} onChange={set('address')} autoComplete="street-address" />
                </Field>
              </div>
              <Field label={t('form.zip')}>
                <input value={form.zip} onChange={set('zip')} inputMode="numeric" maxLength={6} />
              </Field>
            </div>
          )}

          {step === 3 && (
            <div className="form-grid one">
              <Field label={t('form.password')} error={errors.password} hint={t('reg.pwRules')}>
                <PasswordInput value={form.password} onChange={set('password')} autoComplete="new-password" autoFocus />
              </Field>
              {form.password && (
                <div className={`strength s${strength}`}>
                  <div className="strength-bars">{[0, 1, 2, 3].map((i) => <span key={i} className={i < strength ? 'on' : ''} />)}</div>
                  <span>{t(`reg.strength${strength}`)}</span>
                </div>
              )}
              <Field label={t('form.confirmPassword')} error={errors.confirmPassword}>
                <PasswordInput value={form.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" />
              </Field>
            </div>
          )}

          {step === 4 && (
            <div className="review-step">
              <div className="review-grid">
                <div><span>{t('form.fullName')}</span><strong>{form.firstName} {form.lastName}</strong></div>
                <div><span>{t('form.birthDate')}</span><strong>{form.birthDate}</strong></div>
                <div><span>{t('form.email')}</span><strong>{form.email}</strong></div>
                <div><span>{t('form.phone')}</span><strong>{form.phone}</strong></div>
                <div className="span-2"><span>{t('form.address')}</span><strong>{form.region}, {form.city}, {form.address}</strong></div>
              </div>

              <h4>{t('reg.interests')}</h4>
              <div className="chips">
                {INTERESTS.map((slug) => (
                  <button type="button" key={slug} className={form.interests.includes(slug) ? 'chip active' : 'chip'} onClick={() => toggleInterest(slug)}>
                    {categoryNames[lang][slug]}
                  </button>
                ))}
              </div>

              <label className="check">
                <input type="checkbox" checked={form.newsletter} onChange={set('newsletter')} />
                {t('reg.newsletter')}
              </label>
              <label className={errors.terms ? 'check has-error' : 'check'}>
                <input type="checkbox" checked={form.terms} onChange={set('terms')} />
                {t('reg.terms')}
              </label>
              {errors.terms && <span className="field-error">{errors.terms}</span>}
            </div>
          )}

          <div className="step-buttons">
            {step > 0 ? <button type="button" className="btn outline" onClick={back}>← {t('common.back')}</button> : <span />}
            {step < 4 ? (
              <button type="submit" className="btn primary">{t('common.next')} →</button>
            ) : (
              <button type="submit" className="btn success" disabled={submitting}>{submitting ? t('common.loading') : t('reg.create')}</button>
            )}
          </div>

          <p className="auth-switch">
            {t('auth.haveAccount')} <Link to={params.get('redirect') ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'}>{t('auth.loginBtn')}</Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default Register
