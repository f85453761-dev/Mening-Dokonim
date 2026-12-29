// Mahsulotlar internetdan (DummyJSON API) olinadi: https://dummyjson.com/products
const API_URL = 'https://dummyjson.com/products?limit=0'

// API narxlari dollarda — so'mga aylantiramiz
const USD_RATE = 12800
const roundTo1000 = (n) => Math.round(n / 1000) * 1000

export async function fetchProducts() {
  const res = await fetch(API_URL)
  if (!res.ok) throw new Error('Server javob bermadi')
  const data = await res.json()

  return data.products.map((p) => {
    const price = roundTo1000(p.price * USD_RATE)
    return {
      id: p.id,
      name: p.title,
      brand: p.brand || 'Boshqa',
      category: p.category,
      description: p.description,
      price,
      oldPrice: roundTo1000(price / (1 - p.discountPercentage / 100)),
      discount: Math.round(p.discountPercentage),
      rating: p.rating,
      stock: p.stock,
      image: p.thumbnail,
      images: p.images,
      weight: p.weight,
      warranty: p.warrantyInformation,
      reviews: (p.reviews || []).map((r) => ({
        name: r.reviewerName,
        rating: r.rating,
        comment: r.comment,
        date: r.date,
      })),
    }
  })
}

// Kategoriyalar nomi ikki tilda
export const categoryNames = {
  uz: {
    smartphones: 'Smartfonlar', laptops: 'Noutbuklar', tablets: 'Planshetlar',
    'mobile-accessories': 'Aksessuarlar', 'mens-shirts': "Erkaklar ko'ylagi",
    'mens-shoes': 'Erkaklar poyabzali', 'mens-watches': 'Erkaklar soati', tops: 'Ayollar kiyimi',
    'womens-dresses': "Ko'ylaklar", 'womens-shoes': 'Ayollar poyabzali', 'womens-bags': 'Sumkalar',
    'womens-watches': 'Ayollar soati', 'womens-jewellery': 'Zargarlik', sunglasses: "Ko'zoynaklar",
    beauty: "Go'zallik", fragrances: 'Atirlar', 'skin-care': 'Teri parvarishi', groceries: 'Oziq-ovqat',
    furniture: 'Mebel', 'home-decoration': 'Uy dekori', 'kitchen-accessories': 'Oshxona',
    'sports-accessories': 'Sport', motorcycle: 'Mototsikllar', vehicle: 'Avtomobillar',
  },
  ru: {
    smartphones: 'Смартфоны', laptops: 'Ноутбуки', tablets: 'Планшеты',
    'mobile-accessories': 'Аксессуары', 'mens-shirts': 'Мужские рубашки',
    'mens-shoes': 'Мужская обувь', 'mens-watches': 'Мужские часы', tops: 'Женская одежда',
    'womens-dresses': 'Платья', 'womens-shoes': 'Женская обувь', 'womens-bags': 'Сумки',
    'womens-watches': 'Женские часы', 'womens-jewellery': 'Украшения', sunglasses: 'Очки',
    beauty: 'Красота', fragrances: 'Парфюмерия', 'skin-care': 'Уход за кожей', groceries: 'Продукты',
    furniture: 'Мебель', 'home-decoration': 'Декор', 'kitchen-accessories': 'Кухня',
    'sports-accessories': 'Спорт', motorcycle: 'Мотоциклы', vehicle: 'Автомобили',
  },
}
