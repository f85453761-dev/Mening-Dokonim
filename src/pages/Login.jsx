import { useState } from 'react'
import { Link, useNavigate, useSearchParams, Navigate } from 'react-router-dom'
import { Field, PasswordInput, safeRedirect } from '../components/Common'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'
import { isEmail } from '../utils'

// Auth sahifalari uchun chap tomondagi bezak paneli
export function AuthAside() {
  const { t } = useSettings()
  return (
    <div className="auth-aside">
      <Link to="/" className="logo light">
        <span className="logo-mark">M</span>
        <span className="logo-text">Mening Do'konim</span>
      </Link>
      <div>
        <h2>{t('auth.subtitle')}</h2>
        <ul>
          <li>🚚 {t('feat.deliveryText')}</li>
          <li>💳 {t('feat.paymentText')}</li>
          <li>↩️ {t('feat.returnText')}</li>
        </ul>
      </div>
      <span className="muted-light">© 2026</span>
    </div>
  )
}

function Login() {
  const { t, notify } = useSettings()
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = safeRedirect(params.get('redirect'))

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  if (user && !submitting) return <Navigate to={redirect} replace />

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!isEmail(form.email)) errs.email = t('err.email')
    if (!form.password) errs.password = t('err.required')
    setErrors(errs)
    if (Object.keys(errs).length) return

    setSubmitting(true)
    const { user: found, error, wait } = await login(form.email, form.password)
    if (!found) {
      setSubmitting(false)
      if (error === 'notfound') return setErrors({ notFound: true })
      return setErrors({ form: error === 'locked' ? t('auth.locked', { s: wait }) : t('auth.wrong') })
    }
    notify(t('auth.welcome', { name: found.firstName }))
    navigate(redirect, { replace: true })
  }

  return (
    <div className="auth-page">
      <AuthAside />
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit} noValidate>
          <h1>{t('auth.login')}</h1>
          {params.get('redirect') && <p className="info-box">{t('auth.needLogin')}</p>}
          {errors.form && <p className="error-box">{errors.form}</p>}
          {errors.notFound && (
            <div className="error-box">
              {t('auth.notFound')}{' '}
              <Link to={`/register${params.get('redirect') ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}>
                <b>{t('auth.register')} →</b>
              </Link>
            </div>
          )}

          <Field label={t('auth.email')} error={errors.email}>
            <input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="example@mail.uz" />
          </Field>
          <Field label={t('auth.password')} error={errors.password}>
            <PasswordInput autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </Field>

          <Link className="forgot-link" to={`/forgot?${new URLSearchParams({ ...(form.email ? { email: form.email } : {}), ...(params.get('redirect') ? { redirect } : {}) })}`}>
            {t('auth.forgot')}
          </Link>

          <button className="btn primary full big" disabled={submitting}>
            {submitting ? t('common.loading') : t('auth.loginBtn')}
          </button>

          <p className="auth-switch">
            {t('auth.noAccount')} <Link to={`/register${params.get('redirect') ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}>{t('auth.register')}</Link>
          </p>
          <p className="demo-hint">{t('auth.demo')} <code>admin@dokon.uz</code> / <code>admin123</code></p>
        </form>
      </div>
    </div>
  )
}

export default Login
