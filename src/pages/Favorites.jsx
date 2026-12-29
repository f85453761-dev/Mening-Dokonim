import { Link } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'
import { Breadcrumbs, Empty } from '../components/Common'
import { useShop } from '../context/ShopContext'
import { useSettings } from '../context/SettingsContext'

function Favorites() {
  const { favorites, getProduct, loading } = useShop()
  const { t } = useSettings()
  const items = favorites.map(getProduct).filter(Boolean)

  return (
    <div className="container">
      <Breadcrumbs items={[{ to: '/', label: t('nav.home') }, { label: t('header.favorites') }]} />
      <h1 className="page-title">{t('fav.title')}</h1>
      {!loading && items.length === 0 ? (
        <Empty icon="🤍" text={t('fav.empty')} action={<Link to="/catalog" className="btn primary">{t('nav.catalog')}</Link>} />
      ) : (
        <ProductGrid products={items} skeletons={5} />
      )}
    </div>
  )
}

export default Favorites
