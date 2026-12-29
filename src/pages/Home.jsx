import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import Banner from '../components/Banner'
import ProductGrid from '../components/ProductGrid'
import { useShop } from '../context/ShopContext'
import { useSettings } from '../context/SettingsContext'
import { categoryNames } from '../api'
import { TruckIcon, CardIcon, RefreshIcon, HeadsetIcon } from '../components/Icons'

function Home() {
  const { products, loading, viewed, getProduct } = useShop()
  const { t, lang } = useSettings()

  // Har bir kategoriya uchun birinchi mahsulot rasmi
  const categories = useMemo(() => {
    const map = new Map()
    products.forEach((p) => !map.has(p.category) && map.set(p.category, p.image))
    return [...map.entries()]
  }, [products])

  const popular = useMemo(() => [...products].sort((a, b) => b.rating - a.rating).slice(0, 10), [products])
  const deals = useMemo(() => [...products].sort((a, b) => b.discount - a.discount).slice(0, 5), [products])
  const recentlyViewed = viewed.map(getProduct).filter(Boolean).slice(0, 5)

  const imageOf = (cat) => products.find((p) => p.category === cat)?.images[0]
  const slides = [
    { key: 1, link: '/catalog?category=smartphones', color: 'linear-gradient(120deg,#6d28d9,#a855f7)', image: imageOf('smartphones') },
    { key: 2, link: '/catalog?category=laptops', color: 'linear-gradient(120deg,#0f766e,#14b8a6)', image: imageOf('laptops') },
    { key: 3, link: '/catalog?category=womens-bags', color: 'linear-gradient(120deg,#be123c,#f97316)', image: imageOf('womens-bags') },
  ]

  const features = [
    { icon: <TruckIcon />, title: 'feat.delivery', text: 'feat.deliveryText' },
    { icon: <CardIcon />, title: 'feat.payment', text: 'feat.paymentText' },
    { icon: <RefreshIcon />, title: 'feat.return', text: 'feat.returnText' },
    { icon: <HeadsetIcon />, title: 'feat.support', text: 'feat.supportText' },
  ]

  return (
    <div className="container">
      {loading ? <div className="banner skeleton-box" /> : <Banner slides={slides} />}

      <div className="features">
        {features.map((f) => (
          <div key={f.title} className="feature">
            <span className="feature-icon">{f.icon}</span>
            <div>
              <strong>{t(f.title)}</strong>
              <p>{t(f.text)}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">{t('home.categories')}</h2>
          <Link to="/catalog" className="see-all">{t('common.seeAll')} →</Link>
        </div>
        <div className="categories">
          {categories.map(([slug, image]) => (
            <Link key={slug} to={`/catalog?category=${slug}`} className="cat">
              <img className="cat-img" src={image} alt="" loading="lazy" decoding="async" />
              <span>{categoryNames[lang][slug] || slug}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">🔥 {t('home.deals')}</h2>
          <Link to="/catalog?sort=discount" className="see-all">{t('common.seeAll')} →</Link>
        </div>
        <ProductGrid products={deals} skeletons={5} />
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">⭐ {t('home.popular')}</h2>
          <Link to="/catalog?sort=rating" className="see-all">{t('common.seeAll')} →</Link>
        </div>
        <ProductGrid products={popular} />
      </section>

      {recentlyViewed.length > 0 && (
        <section className="section">
          <h2 className="section-title">{t('home.viewed')}</h2>
          <ProductGrid products={recentlyViewed} skeletons={5} />
        </section>
      )}
    </div>
  )
}

export default Home
