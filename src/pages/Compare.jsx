import { Link } from 'react-router-dom'
import { Breadcrumbs, Empty, Stars } from '../components/Common'
import { useShop } from '../context/ShopContext'
import { useSettings } from '../context/SettingsContext'
import { categoryNames } from '../api'
import { formatPrice } from '../utils'
import { CloseIcon } from '../components/Icons'

// Mahsulotlarni yonma-yon jadvalda solishtirish
function Compare() {
  const { compare, getProduct, toggleCompare, clearCompare, addToCart } = useShop()
  const { t, lang } = useSettings()
  const items = compare.map(getProduct).filter(Boolean)
  const cur = t('currency')

  if (items.length === 0) {
    return (
      <div className="container">
        <Empty icon="📊" text={t('compare.empty')} action={<Link to="/catalog" className="btn primary">{t('nav.catalog')}</Link>} />
      </div>
    )
  }

  // Eng yaxshi qiymatni yashil rang bilan belgilaymiz
  const minPrice = Math.min(...items.map((p) => p.price))
  const maxRating = Math.max(...items.map((p) => p.rating))
  const maxDiscount = Math.max(...items.map((p) => p.discount))

  const rows = [
    { label: t('compare.price'), render: (p) => <span className={p.price === minPrice ? 'best' : ''}>{formatPrice(p.price, cur)}</span> },
    { label: t('catalog.rating'), render: (p) => <span className={p.rating === maxRating ? 'best' : ''}><Stars value={p.rating} size={12} /> {Number(p.rating).toFixed(1)}</span> },
    { label: t('product.discount'), render: (p) => <span className={p.discount === maxDiscount ? 'best' : ''}>{p.discount}%</span> },
    { label: t('product.brand'), render: (p) => p.brand },
    { label: t('product.category'), render: (p) => categoryNames[lang][p.category] || p.category },
    { label: t('admin.stock'), render: (p) => `${p.stock} ${t('common.pcs')}` },
    { label: t('product.weight'), render: (p) => (p.weight ? `${p.weight} kg` : '—') },
    { label: t('product.warranty'), render: (p) => p.warranty || '—' },
    { label: t('product.reviewsTitle'), render: (p) => p.reviews.length },
  ]

  return (
    <div className="container">
      <Breadcrumbs items={[{ to: '/', label: t('nav.home') }, { label: t('header.compare') }]} />
      <div className="page-head">
        <h1 className="page-title">{t('compare.title')}</h1>
        <button className="link-btn danger" onClick={clearCompare}>{t('compare.clear')}</button>
      </div>

      <div className="table-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th />
              {items.map((p) => (
                <th key={p.id}>
                  <div className="compare-product">
                    <button className="icon-btn remove-x" onClick={() => toggleCompare(p.id)}><CloseIcon size={16} /></button>
                    <Link to={`/product/${p.id}`}><img loading="lazy" decoding="async" src={p.image} alt={p.name} /></Link>
                    <Link to={`/product/${p.id}`} className="card-title">{p.name}</Link>
                    <button className="btn primary small" disabled={p.stock <= 0} onClick={() => addToCart(p)}>{t('product.add')}</button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="row-label">{r.label}</td>
                {items.map((p) => <td key={p.id}>{r.render(p)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Compare
