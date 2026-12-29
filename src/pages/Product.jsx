import { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'
import { Breadcrumbs, Stars, Empty } from '../components/Common'
import { useShop } from '../context/ShopContext'
import { useSettings } from '../context/SettingsContext'
import { useAuth } from '../context/AuthContext'
import { categoryNames } from '../api'
import { formatPrice, monthlyPayment, formatDate } from '../utils'
import { HeartIcon, CompareIcon, TruckIcon, ShieldIcon, StarIcon } from '../components/Icons'

// Mahsulot sahifasi: /product/:id
function Product() {
  const { id } = useParams()
  const { t, lang, notify } = useSettings()
  const { user } = useAuth()
  const { products, loading, getProduct, addToCart, isInCart, favorites, toggleFavorite, compare, toggleCompare, addViewed, addReview } = useShop()
  const product = getProduct(id)
  const cur = t('currency')

  const [activeImage, setActiveImage] = useState(null)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('description')
  const [review, setReview] = useState({ rating: 5, comment: '' })

  // Yangi mahsulot ochilganda holatni tozalash va "ko'rilganlar"ga qo'shish
  const productId = product?.id
  useEffect(() => {
    setActiveImage(null)
    setQty(1)
    if (productId) addViewed(productId)
  }, [productId, addViewed])

  const similar = useMemo(
    () => (product ? products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 5) : []),
    [products, product]
  )

  if (loading) return <div className="container"><div className="product-skeleton skeleton-box" /></div>
  if (!product) {
    return (
      <div className="container">
        <Empty icon="📦" text={t('product.notFound')} action={<Link to="/catalog" className="btn primary">{t('nav.catalog')}</Link>} />
      </div>
    )
  }

  const image = activeImage || product.images[0] || product.image
  const isFav = favorites.includes(product.id)

  const submitReview = (e) => {
    e.preventDefault()
    if (review.comment.trim().length < 3) return
    addReview(product.id, {
      name: `${user.firstName} ${user.lastName}`.trim(),
      rating: review.rating,
      comment: review.comment.trim(),
      date: new Date().toISOString(),
    })
    setReview({ rating: 5, comment: '' })
    notify(t('product.reviewAdded'))
  }

  // Reytinglar taqsimoti: nechta 5, 4, 3... yulduz
  const distribution = [5, 4, 3, 2, 1].map((n) => ({
    n,
    count: product.reviews.filter((r) => r.rating === n).length,
  }))

  return (
    <div className="container">
      <Breadcrumbs
        items={[
          { to: '/', label: t('nav.home') },
          { to: '/catalog', label: t('nav.catalog') },
          { to: `/catalog?category=${product.category}`, label: categoryNames[lang][product.category] || product.category },
          { label: product.name },
        ]}
      />

      <div className="product-page">
        <div className="gallery">
          <div className="thumbs vertical">
            {product.images.map((img) => (
              <img loading="lazy" decoding="async" key={img} src={img} alt="" className={img === image ? 'active' : ''} onClick={() => setActiveImage(img)} />
            ))}
          </div>
          <div className="main-image">
            <img src={image} alt={product.name} />
            {product.discount > 0 && <span className="discount big">−{product.discount}%</span>}
          </div>
        </div>

        <div className="product-info">
          <span className="muted">{product.brand}</span>
          <h1>{product.name}</h1>
          <div className="card-rating">
            <Stars value={product.rating} />
            <strong>{Number(product.rating).toFixed(1)}</strong>
            <span>· {t('product.reviews', { n: product.reviews.length })} · {t('product.inStock', { n: product.stock })}</span>
          </div>

          <div className="price-box">
            <div className="card-price big">
              <strong>{formatPrice(product.price, cur)}</strong>
              {product.oldPrice > product.price && <s>{formatPrice(product.oldPrice, cur)}</s>}
            </div>
            <span className="installment">{t('product.installment', { m: formatPrice(monthlyPayment(product.price), cur) })}</span>

            <div className="buy-row">
              <div className="qty">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} disabled={qty >= product.stock}>+</button>
              </div>
              {isInCart(product.id) ? (
                <Link to="/cart" className="btn soft grow">{t('product.inCart')} →</Link>
              ) : (
                <button className="btn primary grow" disabled={product.stock <= 0} onClick={() => addToCart(product, qty)}>
                  {product.stock <= 0 ? t('product.outOfStock') : t('product.addToCart')}
                </button>
              )}
              <button className={isFav ? 'square-btn fav-on' : 'square-btn'} onClick={() => toggleFavorite(product.id)} title={t('header.favorites')}>
                <HeartIcon filled={isFav} />
              </button>
              <button className={compare.includes(product.id) ? 'square-btn cmp-on' : 'square-btn'} onClick={() => toggleCompare(product.id)} title={t('product.compare')}>
                <CompareIcon />
              </button>
            </div>
          </div>

          <div className="perks">
            <div><TruckIcon /> <span>{t('product.delivery')}</span></div>
            <div><ShieldIcon /> <span>{t('product.return')}</span></div>
          </div>
        </div>
      </div>

      <div className="tabs">
        {['description', 'specs', 'reviews'].map((k) => (
          <button key={k} className={tab === k ? 'tab active' : 'tab'} onClick={() => setTab(k)}>
            {t(k === 'description' ? 'product.description' : k === 'specs' ? 'product.specs' : 'product.reviewsTitle')}
            {k === 'reviews' && ` (${product.reviews.length})`}
          </button>
        ))}
      </div>

      <div className="tab-panel">
        {tab === 'description' && <p className="desc">{product.description}</p>}

        {tab === 'specs' && (
          <table className="specs">
            <tbody>
              <tr><td>{t('product.brand')}</td><td>{product.brand}</td></tr>
              <tr><td>{t('product.category')}</td><td>{categoryNames[lang][product.category] || product.category}</td></tr>
              {product.weight && <tr><td>{t('product.weight')}</td><td>{product.weight} kg</td></tr>}
              {product.warranty && <tr><td>{t('product.warranty')}</td><td>{product.warranty}</td></tr>}
              <tr><td>{t('product.discount')}</td><td>{product.discount}%</td></tr>
              <tr><td>{t('admin.stock')}</td><td>{product.stock} {t('common.pcs')}</td></tr>
            </tbody>
          </table>
        )}

        {tab === 'reviews' && (
          <div className="reviews-layout">
            <div className="rating-summary">
              <div className="rating-big">{Number(product.rating).toFixed(1)}</div>
              <Stars value={product.rating} size={20} />
              <p className="muted">{t('product.reviews', { n: product.reviews.length })}</p>
              {distribution.map((d) => (
                <div key={d.n} className="dist-row">
                  <span>{d.n} <StarIcon size={12} /></span>
                  <div className="progress"><div style={{ width: product.reviews.length ? (d.count / product.reviews.length) * 100 + '%' : 0 }} /></div>
                  <span>{d.count}</span>
                </div>
              ))}
            </div>

            <div className="reviews-list">
              {user ? (
                <form className="review-form" onSubmit={submitReview}>
                  <h4>{t('product.addReview')}</h4>
                  <Stars value={review.rating} onChange={(rating) => setReview({ ...review, rating })} size={24} />
                  <textarea rows={3} placeholder={t('product.yourComment')} value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
                  <button className="btn primary" disabled={review.comment.trim().length < 3}>{t('product.send')}</button>
                </form>
              ) : (
                <Link to={`/login?redirect=/product/${product.id}`} className="login-hint">{t('product.loginToReview')} →</Link>
              )}

              {product.reviews.map((r, i) => (
                <div key={i} className="review">
                  <div className="review-head">
                    <span className="avatar small">{r.name[0]}</span>
                    <div>
                      <strong>{r.name}</strong>
                      <span className="muted">{formatDate(r.date, lang)}</span>
                    </div>
                    <Stars value={r.rating} size={14} />
                  </div>
                  <p>{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {similar.length > 0 && (
        <section className="section">
          <h2 className="section-title">{t('product.similar')}</h2>
          <ProductGrid products={similar} skeletons={5} />
        </section>
      )}
    </div>
  )
}

export default Product
