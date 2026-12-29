import { useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Field } from '../components/Common'
import { useShop } from '../context/ShopContext'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'
import { categoryNames } from '../api'
import { formatPrice, formatDate } from '../utils'
import { EditIcon, TrashIcon, CloseIcon } from '../components/Icons'

const STATUSES = ['new', 'processing', 'shipped', 'delivered', 'cancelled']
const PAGE_SIZE = 15

// --- Statistika ---
function Dashboard() {
  const { t, lang } = useSettings()
  const { products, orders } = useShop()
  const { users } = useAuth()
  const cur = t('currency')

  const revenue = orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0)
  const byCategory = useMemo(() => {
    const counts = {}
    products.forEach((p) => (counts[p.category] = (counts[p.category] || 0) + 1))
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }, [products])
  const max = Math.max(1, ...byCategory.map((c) => c[1]))
  const lowStock = products.filter((p) => p.stock < 10).sort((a, b) => a.stock - b.stock).slice(0, 6)

  const stats = [
    { label: t('admin.revenue'), value: formatPrice(revenue, cur), color: 'purple' },
    { label: t('admin.totalOrders'), value: orders.length, color: 'blue' },
    { label: t('admin.totalUsers'), value: users.length, color: 'green' },
    { label: t('admin.totalProducts'), value: products.length, color: 'orange' },
  ]

  return (
    <>
      <div className="stats">
        {stats.map((s) => (
          <div key={s.label} className={`stat ${s.color}`}>
            <span>{s.label}</span>
            <strong>{s.value}</strong>
          </div>
        ))}
      </div>

      <div className="admin-grid">
        <div className="panel">
          <h3>{t('admin.byCategory')}</h3>
          <div className="bars">
            {byCategory.map(([slug, count]) => (
              <div key={slug} className="bar-row">
                <span>{categoryNames[lang][slug] || slug}</span>
                <div className="bar"><div style={{ width: (count / max) * 100 + '%' }} /></div>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <h3>{t('admin.lowStock')}</h3>
          {lowStock.map((p) => (
            <Link key={p.id} to={`/product/${p.id}`} className="mini-item">
              <img loading="lazy" decoding="async" src={p.image} alt="" />
              <span>{p.name}</span>
              <strong className={p.stock === 0 ? 'red' : 'orange'}>{p.stock} {t('common.pcs')}</strong>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

// --- Mahsulot qo'shish / tahrirlash oynasi ---
function ProductForm({ product, onClose }) {
  const { t, lang, notify } = useSettings()
  const { saveProduct, products } = useShop()
  const categories = [...new Set(products.map((p) => p.category))]
  const [form, setForm] = useState(
    product || { name: '', brand: '', category: categories[0] || 'smartphones', price: '', oldPrice: '', stock: 10, image: '', description: '' }
  )
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (form.name.trim().length < 2) errs.name = t('err.name')
    if (!(Number(form.price) > 0)) errs.price = t('err.required')
    if (!/^https?:\/\//.test(form.image)) errs.image = 'https://...'
    setErrors(errs)
    if (Object.keys(errs).length) return

    const price = Math.round(Number(form.price))
    const oldPrice = Number(form.oldPrice) > price ? Math.round(Number(form.oldPrice)) : price
    saveProduct({
      ...form,
      name: form.name.trim(),
      brand: form.brand.trim() || 'Boshqa',
      price,
      oldPrice,
      discount: Math.round((1 - price / oldPrice) * 100),
      stock: Number(form.stock) || 0,
      images: product && product.image === form.image ? product.images : [form.image],
    })
    notify(t('admin.saved'))
    onClose()
  }

  return (
    <div className="overlay center" onClick={onClose}>
      <form className="modal-form" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <h3>{product ? t('admin.editProduct') : t('admin.addProduct')}</h3>
          <button type="button" className="icon-btn" onClick={onClose}><CloseIcon /></button>
        </div>
        <div className="form-grid">
          <div className="span-2"><Field label={t('admin.name')} error={errors.name}><input value={form.name} onChange={set('name')} autoFocus /></Field></div>
          <Field label={t('product.brand')}><input value={form.brand} onChange={set('brand')} /></Field>
          <Field label={t('product.category')}>
            <select value={form.category} onChange={set('category')}>
              {categories.map((c) => <option key={c} value={c}>{categoryNames[lang][c] || c}</option>)}
            </select>
          </Field>
          <Field label={t('admin.price')} error={errors.price}><input type="number" min="0" value={form.price} onChange={set('price')} /></Field>
          <Field label={t('admin.oldPrice')}><input type="number" min="0" value={form.oldPrice} onChange={set('oldPrice')} /></Field>
          <Field label={t('admin.stock')}><input type="number" min="0" value={form.stock} onChange={set('stock')} /></Field>
          <Field label={t('admin.image')} error={errors.image}><input value={form.image} onChange={set('image')} placeholder="https://..." /></Field>
          {form.image && /^https?:\/\//.test(form.image) && <img className="preview-img span-2" src={form.image} alt="" />}
          <div className="span-2"><Field label={t('admin.description')}><textarea rows={3} value={form.description} onChange={set('description')} /></Field></div>
        </div>
        <div className="step-buttons">
          <button type="button" className="btn outline" onClick={onClose}>{t('common.cancel')}</button>
          <button className="btn primary">{t('common.save')}</button>
        </div>
      </form>
    </div>
  )
}

// --- Mahsulotlar jadvali ---
function ProductsTab() {
  const { t, lang, notify } = useSettings()
  const { products, deleteProduct } = useShop()
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null) // null | 'new' | product
  const cur = t('currency')

  const filtered = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()) || p.brand.toLowerCase().includes(query.toLowerCase()))
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const items = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const remove = (p) => {
    if (!window.confirm(`${t('admin.confirmDelete')}\n${p.name}`)) return
    deleteProduct(p.id)
    notify(t('admin.deleted'))
  }

  return (
    <div className="panel">
      <div className="panel-toolbar">
        <input className="table-search" placeholder={t('admin.search')} value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} />
        <button className="btn primary" onClick={() => setEditing('new')}>+ {t('admin.addProduct')}</button>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th /><th>{t('admin.name')}</th><th>{t('product.category')}</th><th>{t('admin.price')}</th><th>{t('admin.stock')}</th><th>{t('admin.actions')}</th></tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td><img loading="lazy" decoding="async" className="table-img" src={p.image} alt="" /></td>
                <td><Link to={`/product/${p.id}`}>{p.name}</Link><div className="muted small">{p.brand}</div></td>
                <td>{categoryNames[lang][p.category] || p.category}</td>
                <td className="nowrap">{formatPrice(p.price, cur)}</td>
                <td><span className={p.stock < 10 ? 'pill warn' : 'pill'}>{p.stock}</span></td>
                <td className="nowrap">
                  <button className="icon-btn" onClick={() => setEditing(p)} title={t('common.edit')}><EditIcon /></button>
                  <button className="icon-btn danger" onClick={() => remove(p)} title={t('common.delete')}><TrashIcon /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="pagination small">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>‹</button>
          <span>{page} / {pages}</span>
          <button disabled={page === pages} onClick={() => setPage(page + 1)}>›</button>
        </div>
      )}
      {editing && <ProductForm product={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

// --- Buyurtmalar ---
function OrdersTab() {
  const { t, lang } = useSettings()
  const { orders, setOrderStatus } = useShop()
  const cur = t('currency')

  if (orders.length === 0) return <div className="panel empty"><div className="empty-icon">📦</div><p>{t('profile.noOrders')}</p></div>

  return (
    <div className="panel table-wrap">
      <table className="table">
        <thead>
          <tr><th>№</th><th>{t('admin.customer')}</th><th>{t('admin.date')}</th><th>{t('admin.sum')}</th><th>{t('admin.status')}</th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td><strong>#{o.id}</strong></td>
              <td>{o.recipient.name}<div className="muted small">{o.recipient.phone}</div></td>
              <td className="nowrap">{formatDate(o.createdAt, lang)}</td>
              <td className="nowrap">{formatPrice(o.total, cur)}</td>
              <td>
                <select className={`status-select ${o.status}`} value={o.status} onChange={(e) => setOrderStatus(o.id, e.target.value)}>
                  {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// --- Foydalanuvchilar ---
function UsersTab() {
  const { t, lang } = useSettings()
  const { users } = useAuth()
  const { orders } = useShop()
  return (
    <div className="panel table-wrap">
      <table className="table">
        <thead>
          <tr><th>{t('form.fullName')}</th><th>{t('form.email')}</th><th>{t('form.phone')}</th><th>{t('form.region')}</th><th>{t('admin.totalOrders')}</th><th>{t('admin.role')}</th><th>{t('admin.date')}</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td><span className="avatar small">{u.firstName[0]}</span> {u.firstName} {u.lastName}</td>
              <td>{u.email}</td>
              <td className="nowrap">{u.phone}</td>
              <td>{u.region}</td>
              <td>{orders.filter((o) => o.userId === u.id).length}</td>
              <td><span className={u.role === 'admin' ? 'pill purple' : 'pill'}>{u.role}</span></td>
              <td className="nowrap">{formatDate(u.createdAt, lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Admin() {
  const { t } = useSettings()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'dashboard'
  const tabs = ['dashboard', 'products', 'orders', 'users']

  return (
    <div className="container">
      <h1 className="page-title">{t('admin.title')}</h1>
      <div className="tabs">
        {tabs.map((tb) => (
          <button key={tb} className={tab === tb ? 'tab active' : 'tab'} onClick={() => setParams({ tab: tb })}>{t(`admin.${tb}`)}</button>
        ))}
      </div>
      <div className="admin-content">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'products' && <ProductsTab />}
        {tab === 'orders' && <OrdersTab />}
        {tab === 'users' && <UsersTab />}
      </div>
    </div>
  )
}

export default Admin
