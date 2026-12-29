import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Field, PasswordInput, safeRedirect } from '../components/Common'
import { AuthAside } from './Login'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'
import { isEmail, passwordStrength } from '../utils'

const RESEND_AFTER = 60 // soniya

async function post(url, body) {
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    return { status: res.status, ...(await res.json()) }
  } catch {
    return { status: 0, ok: false, error: 'network' }
  }
}

// Parolni tiklash: 1) email → kod emailga keladi, 2) kod + yangi parol
function ForgotPassword() {
  const { t, lang, notify } = useSettings()
  const { emailExists, resetPassword } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = safeRedirect(params.get('redirect'))

  const [step, setStep] = useState(0)
  const [email, setEmail] = useState(params.get('email') || '')
  const [ticket, setTicket] = useState('')
  const [form, setForm] = useState({ code: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [wait, setWait] = useState(0)

  // "Kodni qayta yuborish" uchun teskari sanoq
  useEffect(() => {
    if (wait <= 0) return
    const id = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(id)
  }, [wait])

  const serverError = (r) =>
    r.status === 429 ? t('reset.tooMany') : r.status === 0 ? t('reset.network') : r.status === 500 ? t('reset.notConfigured') : t('reset.sendFailed')

  const sendCode = async (e) => {
    e?.preventDefault()
    if (!isEmail(email)) return setErrors({ email: t('err.email') })
    // Akkauntlar shu brauzerda saqlanadi — bu yerda yo'q emailga kod yuborishning ma'nosi yo'q
    if (!emailExists(email)) return setErrors({ notFound: true })
    setBusy(true)
    const r = await post('/api/reset-send', { email: email.trim().toLowerCase(), lang })
    setBusy(false)
    if (!r.ok) return setErrors({ form: serverError(r) })
    setTicket(r.ticket)
    setErrors({})
    setStep(1)
    setWait(RESEND_AFTER)
    notify(t('reset.sent'))
  }

  const confirm = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!/^\d{6}$/.test(form.code.trim())) errs.code = t('reset.codeFormat')
    if (form.password.length < 8 || !/\d/.test(form.password) || !/[a-zA-Z]/.test(form.password)) errs.password = t('err.password')
    if (form.confirm !== form.password) errs.confirm = t('err.match')
    setErrors(errs)
    if (Object.keys(errs).length) return

    setBusy(true)
    const r = await post('/api/reset-verify', { email: email.trim().toLowerCase(), code: form.code.trim(), ticket })
    if (!r.ok) {
      setBusy(false)
      const msg = { expired: t('reset.expired'), locked: t('reset.tooMany'), wrong: t('reset.wrongCode') }[r.error]
      return setErrors(msg ? { code: msg } : { form: serverError(r) })
    }
    const user = await resetPassword(email, form.password)
    setBusy(false)
    if (!user) return setErrors({ notFound: true })
    notify(t('reset.done'))
    navigate(redirect, { replace: true })
  }

  const strength = passwordStrength(form.password)
  const setF = (k) => (e) => setForm({ ...form, [k]: k === 'code' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value })

  return (
    <div className="auth-page">
      <AuthAside />
      <div className="auth-form-wrap">
        {step === 0 ? (
          <form className="auth-form" onSubmit={sendCode} noValidate>
            <h1>{t('reset.title')}</h1>
            <p className="muted">{t('reset.intro')}</p>
            {errors.form && <p className="error-box">{errors.form}</p>}
            {errors.notFound && (
              <div className="error-box">
                {t('auth.notFound')} <Link to="/register"><b>{t('auth.register')} →</b></Link>
              </div>
            )}
            <Field label={t('auth.email')} error={errors.email}>
              <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="example@gmail.com" autoFocus />
            </Field>
            <button className="btn primary full big" disabled={busy}>{busy ? t('common.loading') : t('reset.send')}</button>
            <p className="auth-switch"><Link to="/login">← {t('reset.backToLogin')}</Link></p>
          </form>
        ) : (
          <form className="auth-form" onSubmit={confirm} noValidate>
            <h1>{t('reset.title')}</h1>
            <p className="info-box">{t('reset.checkEmail', { email: email.trim().toLowerCase() })}</p>
            {errors.form && <p className="error-box">{errors.form}</p>}
            <Field label={t('reset.code')} error={errors.code} hint={t('reset.codeHint')}>
              <input className="code-input" value={form.code} onChange={setF('code')} inputMode="numeric" autoComplete="one-time-code" placeholder="••••••" autoFocus />
            </Field>
            <Field label={t('reset.newPassword')} error={errors.password}>
              <PasswordInput value={form.password} onChange={setF('password')} autoComplete="new-password" />
            </Field>
            {form.password && (
              <div className={`strength s${strength}`}>
                <div className="strength-bars">{[0, 1, 2, 3].map((i) => <span key={i} className={i < strength ? 'on' : ''} />)}</div>
                <span>{t(`reg.strength${strength}`)}</span>
              </div>
            )}
            <Field label={t('form.confirmPassword')} error={errors.confirm}>
              <PasswordInput value={form.confirm} onChange={setF('confirm')} autoComplete="new-password" />
            </Field>
            <button className="btn primary full big" disabled={busy}>{busy ? t('common.loading') : t('reset.save')}</button>
            <p className="auth-switch">
              {wait > 0 ? (
                <span className="muted">{t('reset.resendIn', { s: wait })}</span>
              ) : (
                <button type="button" className="link-btn" onClick={sendCode} disabled={busy}>{t('reset.resend')}</button>
              )}
              {' · '}
              <button type="button" className="link-btn" onClick={() => { setStep(0); setErrors({}) }}>{t('reset.changeEmail')}</button>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}

export default ForgotPassword
