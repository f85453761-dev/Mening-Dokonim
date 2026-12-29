import ProductCard from './ProductCard'
import { useShop } from '../context/ShopContext'
import { useSettings } from '../context/SettingsContext'

// Mahsulotlar to'ri: yuklanish skeleti, xatolik va bo'sh holatlar bilan
function ProductGrid({ products, skeletons = 10, emptyText, emptyIcon = '🔍' }) {
  const { loading, error, loadProducts } = useShop()
  const { t } = useSettings()

  if (error) {
    return (
      <div className="empty">
        <div className="empty-icon">📡</div>
        <p>{t('common.error')}</p>
        <button className="btn primary" onClick={loadProducts}>{t('common.retry')}</button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="grid">
        {Array.from({ length: skeletons }).map((_, i) => (
          <div key={i} className="card skeleton">
            <div className="skeleton-box img" />
            <div className="skeleton-box line" />
            <div className="skeleton-box line short" />
          </div>
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="empty">
        <div className="empty-icon">{emptyIcon}</div>
        <p>{emptyText || t('catalog.nothing')}</p>
      </div>
    )
  }

  return (
    <div className="grid">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  )
}

export default ProductGrid
