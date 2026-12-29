import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'
import { Breadcrumbs } from '../components/Common'
import { useShop } from '../context/ShopContext'
import { useSettings } from '../context/SettingsContext'
import { categoryNames } from '../api'
import { FilterIcon, CloseIcon, StarIcon } from '../components/Icons'

const PAGE_SIZE = 20

// Katalog: barcha filtrlar URL'da saqlanadi (?category=...&sort=...&page=2)
// Shuning uchun havolani nusxalab yuborsangiz, xuddi shu natija ochiladi
function Catalog() {
  const { products, loading } = useShop()
  const { t, lang } = useSettings()
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const sort = params.get('sort') || 'popular'
  const page = Number(params.get('page')) || 1
  const minPrice = params.get('min') || ''
  const maxPrice = params.get('max') || ''
  const brandsParam = params.get('brands') || ''
  const brands = useMemo(() => (brandsParam ? brandsParam.split(',') : []), [brandsParam])
  const minRating = Number(params.get('rating')) || 0
  const inStock = params.get('stock') === '1'
  const onSale = params.get('sale') === '1'

  // URL parametrini o'zgartirish (sahifa raqami 1 ga qaytadi)
  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v === '' || v === null || v === false ? next.delete(k) : next.set(k, v)))
    if (!('page' in changes)) next.delete('page')
    setParams(next)
  }

  const categories = useMemo(() => {
    const counts = {}
    products.forEach((p) => (counts[p.category] = (counts[p.category] || 0) + 1))
    return Object.entries(counts)
  }, [products])

  // Tanlangan kategoriyadagi brendlar
  const brandList = useMemo(() => {
    const set = new Set(products.filter((p) => !category || p.category === category).map((p) => p.brand))
    return [...set].sort()
  }, [products, category])

  const filtered = useMemo(() => {
    const query = q.toLowerCase()
    let list = products.filter(
      (p) =>
        (!category || p.category === category) &&
        (!query || p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query) || p.category.includes(query)) &&
        (!minPrice || p.price >= Number(minPrice)) &&
        (!maxPrice || p.price <= Number(maxPrice)) &&
        (brands.length === 0 || brands.includes(p.brand)) &&
        p.rating >= minRating &&
        (!inStock || p.stock > 0) &&
        (!onSale || p.discount >= 10)
    )
    const sorters = {
      cheap: (a, b) => a.price - b.price,
      expensive: (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      discount: (a, b) => b.discount - a.discount,
    }
    if (sorters[sort]) list = [...list].sort(sorters[sort])
    return list
  }, [products, q, category, minPrice, maxPrice, brands, minRating, inStock, onSale, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const goToPage = (n) => {
    update({ page: n === 1 ? '' : n })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleBrand = (b) =>
    update({ brands: (brands.includes(b) ? brands.filter((x) => x !== b) : [...brands, b]).join(',') })

  const title = q ? t('catalog.searchFor', { q }) : category ? categoryNames[lang][category] : t('catalog.all')
  const hasFilters = minPrice || maxPrice || brands.length || minRating || inStock || onSale

  return (
    <div className="container">
      <Breadcrumbs items={[{ to: '/', label: t('nav.home') }, { to: '/catalog', label: t('nav.catalog') }, ...(category ? [{ label: categoryNames[lang][category] }] : [])]} />

      <div className="catalog">
        <aside className={filtersOpen ? 'sidebar open' : 'sidebar'}>
          <div className="sidebar-head">
            <h3>{t('catalog.filters')}</h3>
            <button className="icon-btn mobile-only" onClick={() => setFiltersOpen(false)}><CloseIcon /></button>
          </div>

          <div className="filter-block">
            <h4>{t('catalog.categories')}</h4>
            <button className={!category ? 'cat-link active' : 'cat-link'} onClick={() => update({ category: '', brands: '' })}>
              {t('catalog.all')} <span>{products.length}</span>
            </button>
            {categories.map(([slug, count]) => (
              <button key={slug} className={category === slug ? 'cat-link active' : 'cat-link'} onClick={() => update({ category: slug, brands: '' })}>
                {categoryNames[lang][slug] || slug} <span>{count}</span>
              </button>
            ))}
          </div>

          <div className="filter-block">
            <h4>{t('catalog.price')}</h4>
            <div className="price-inputs">
              <input type="number" min="0" placeholder={t('catalog.from')} value={minPrice} onChange={(e) => update({ min: e.target.value })} />
              <span>—</span>
              <input type="number" min="0" placeholder={t('catalog.to')} value={maxPrice} onChange={(e) => update({ max: e.target.value })} />
            </div>
          </div>

          <div className="filter-block">
            <h4>{t('catalog.rating')}</h4>
            {[4.5, 4, 3].map((r) => (
              <label key={r} className="check">
                <input type="radio" name="rating" checked={minRating === r} onChange={() => update({ rating: r })} />
                <StarIcon /> {r} {t('catalog.andUp')}
              </label>
            ))}
          </div>

          <div className="filter-block">
            <label className="check">
              <input type="checkbox" checked={inStock} onChange={(e) => update({ stock: e.target.checked ? '1' : '' })} />
              {t('catalog.inStockOnly')}
            </label>
            <label className="check">
              <input type="checkbox" checked={onSale} onChange={(e) => update({ sale: e.target.checked ? '1' : '' })} />
              {t('catalog.discountOnly')}
            </label>
          </div>

          {brandList.length > 1 && (
            <div className="filter-block">
              <h4>{t('catalog.brands')}</h4>
              <div className="brand-list">
                {brandList.map((b) => (
                  <label key={b} className="check">
                    <input type="checkbox" checked={brands.includes(b)} onChange={() => toggleBrand(b)} />
                    {b}
                  </label>
                ))}
              </div>
            </div>
          )}

          {hasFilters && (
            <button className="btn outline full" onClick={() => update({ min: '', max: '', brands: '', rating: '', stock: '', sale: '' })}>
              {t('catalog.reset')}
            </button>
          )}
          <button className="btn primary full mobile-only" onClick={() => setFiltersOpen(false)}>
            {t('catalog.show')} ({filtered.length})
          </button>
        </aside>

        <section className="catalog-main">
          <div className="toolbar">
            <div>
              <h1 className="page-title">{title}</h1>
              {!loading && <p className="muted">{t('catalog.found', { n: filtered.length })}</p>}
            </div>
            <div className="toolbar-right">
              <button className="btn outline mobile-only" onClick={() => setFiltersOpen(true)}>
                <FilterIcon /> {t('catalog.filters')}
              </button>
              <select value={sort} onChange={(e) => update({ sort: e.target.value === 'popular' ? '' : e.target.value })}>
                <option value="popular">{t('sort.popular')}</option>
                <option value="cheap">{t('sort.cheap')}</option>
                <option value="expensive">{t('sort.expensive')}</option>
                <option value="rating">{t('sort.rating')}</option>
                <option value="discount">{t('sort.discount')}</option>
              </select>
            </div>
          </div>

          <ProductGrid products={pageItems} skeletons={12} />

          {totalPages > 1 && (
            <div className="pagination">
              <button disabled={page === 1} onClick={() => goToPage(page - 1)}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button key={n} className={n === page ? 'active' : ''} onClick={() => goToPage(n)}>{n}</button>
              ))}
              <button disabled={page === totalPages} onClick={() => goToPage(page + 1)}>›</button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Catalog
