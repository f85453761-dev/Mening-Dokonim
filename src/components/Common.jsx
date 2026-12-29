import { useState } from 'react'
import { Navigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { StarIcon, EyeIcon, CheckIcon } from './Icons'

// Faqat tizimga kirganlar uchun sahifa (adminOnly — faqat admin uchun)
// Faqat ilova ichidagi manzilga qaytaramiz ("//boshqa-sayt.com" yoki "https://..." kabi tashqi havolalarga emas)
export function safeRedirect(value, fallback = '/') {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')
    ? value
    : fallback
}

// to="register" — mehmonni ro'yxatdan o'tishga, to="login" — kirish sahifasiga yuboradi
export function RequireAuth({ children, adminOnly = false, to = 'login' }) {
  const { user, isAdmin } = useAuth()
  const location = useLocation()
  if (!user) {
    const back = location.pathname + location.search
    return <Navigate to={back === '/' ? `/${to}` : `/${to}?redirect=${encodeURIComponent(back)}`} replace />
  }
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />
  return children
}

// Yulduzchalar: ko'rsatish yoki tanlash (onChange berilsa)
export function Stars({ value, onChange, size = 16 }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} className="star-btn">
          <StarIcon size={size} filled={n <= Math.round(value)} />
        </button>
      ))}
    </span>
  )
}

// Forma maydoni: label + input + xato matni
export function Field({ label, error, children, hint }) {
  return (
    <label className={error ? 'field has-error' : 'field'}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="field-error">{error}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

// Ko'rsatish/yashirish tugmali parol maydoni
export function PasswordInput(props) {
  const [show, setShow] = useState(false)
  return (
    <div className="password-input">
      <input type={show ? 'text' : 'password'} {...props} />
      <button type="button" onClick={() => setShow((v) => !v)} tabIndex={-1}>
        <EyeIcon off={show} />
      </button>
    </div>
  )
}

// Qadamlar ko'rsatkichi (ro'yxatdan o'tish va buyurtma uchun)
export function Stepper({ steps, current }) {
  return (
    <ol className="stepper">
      {steps.map((label, i) => (
        <li key={label} className={i < current ? 'done' : i === current ? 'current' : ''}>
          <span className="step-num">{i < current ? <CheckIcon size={14} /> : i + 1}</span>
          <span className="step-label">{label}</span>
        </li>
      ))}
    </ol>
  )
}

// Sahifa yo'li: Bosh sahifa / Katalog / ...
export function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs">
      {items.map((item, i) =>
        item.to && i < items.length - 1 ? (
          <span key={i}><Link to={item.to}>{item.label}</Link> / </span>
        ) : (
          <span key={i} className="current">{item.label}</span>
        )
      )}
    </nav>
  )
}

// Bo'sh holat
export function Empty({ icon, text, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <p>{text}</p>
      {action}
    </div>
  )
}
