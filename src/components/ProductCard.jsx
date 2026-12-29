import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext'
import { useSettings } from '../context/SettingsContext'
import { formatPrice, monthlyPayment } from '../utils'
import { HeartIcon, StarIcon, CartIcon, CompareIcon } from './Icons'

// Bitta mahsulot kartochkasi
function ProductCard({ product }) {
  const { t } = useSettings()
  const { addToCart, isInCart, favorites, toggleFavorite, compare, toggleCompare } = useShop()
  const cur = t('currency')
  const inCart = isInCart(product.id)
  const isFav = favorites.includes(product.id)
  const outOfStock = product.stock <= 0

  return (
    <div className="card">
      <Link to={`/product/${product.id}`} className="card-image">
        <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
        {product.discount > 0 && <span className="discount">−{product.discount}%</span>}
      </Link>
      <div className="card-tools">
        <button className={isFav ? 'tool active' : 'tool'} onClick={() => toggleFavorite(product.id)} title={t('header.favorites')}>
          <HeartIcon filled={isFav} size={18} />
        </button>
        <button className={compare.includes(product.id) ? 'tool active-blue' : 'tool'} onClick={() => toggleCompare(product.id)} title={t('product.compare')}>
          <CompareIcon size={18} />
        </button>
      </div>

      <div className="card-body">
        <div className="card-price">
          <strong>{formatPrice(product.price, cur)}</strong>
          {product.oldPrice > product.price && <s>{formatPrice(product.oldPrice, cur)}</s>}
        </div>
        <span className="installment">{formatPrice(monthlyPayment(product.price), cur)}{t('product.perMonth')}</span>
        <Link to={`/product/${product.id}`} className="card-title">{product.name}</Link>
        <div className="card-rating">
          <StarIcon /> {Number(product.rating).toFixed(1)}
          <span>({t('product.reviews', { n: product.reviews.length })})</span>
        </div>

        {inCart ? (
          <Link to="/cart" className="add-btn in-cart"><CartIcon size={18} /> {t('product.inCart')}</Link>
        ) : (
          <button className="add-btn" disabled={outOfStock} onClick={() => addToCart(product)}>
            <CartIcon size={18} /> {outOfStock ? t('product.outOfStock') : t('product.add')}
          </button>
        )}
      </div>
    </div>
  )
}

export default ProductCard
