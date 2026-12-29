# Mening Do'konim — React onlayn do'kon

React + Vite + React Router bilan yaratilgan ko'p sahifali onlayn do'kon.
Mahsulotlar va rasmlar internetdan, [DummyJSON API](https://dummyjson.com/products) orqali yuklanadi
(194 ta mahsulot, 24 ta kategoriya).

## Ishga tushirish

```
npm install
npm run dev
```

Terminalda ko'rsatilgan manzilni oching (odatda `http://localhost:5173`). Internet ulangan bo'lishi kerak.

## Test akkauntlari

| Rol   | Email            | Parol         |
|-------|------------------|---------------|
| Admin | `admin@dokon.uz` | `admin123`    |

Admin akkaunti birinchi ishga tushirishda avtomatik yaratiladi. Oddiy foydalanuvchini
"Ro'yxatdan o'tish" sahifasi orqali yarating.

Promo-kodlar: `TALABA10` (−10%), `YANGIYIL20` (−20%).

## Buyurtmalar Telegram botga

Har bir yangi buyurtma (mijoz, telefon, manzil, mahsulotlar, jami summa) Telegram botga yuboriladi.

1. Telegram'da **@BotFather** → `/newbot` → bot tokenini oling.
2. O'z botingizga `/start` yozing.
3. Brauzerda oching: `https://api.telegram.org/bot<TOKEN>/getUpdates` — javobdagi `"chat":{"id": ...}` raqami sizning chat ID'ingiz.
4. Loyiha papkasidagi `.env` fayliga yozing:
   ```
   VITE_TELEGRAM_BOT_TOKEN=123456:ABC...
   VITE_TELEGRAM_CHAT_ID=123456789
   ```
5. Serverni qayta ishga tushiring (`Ctrl+C`, keyin `npm run dev`).

Kod: `src/telegram.js`. `.env` fayli `.gitignore`'da — GitHub'ga yuklanmaydi.
⚠️ `VITE_` o'zgaruvchilari saytning JS fayliga qo'shiladi, ya'ni token brauzerda ko'rinadi.
O'quv loyihasi uchun bu yetarli; haqiqiy do'konda xabar server orqali yuboriladi.

## Sahifalar

| Manzil            | Sahifa                                                        |
|-------------------|---------------------------------------------------------------|
| `/`               | Bosh sahifa: banner, afzalliklar, kategoriyalar, chegirmalar, ommabop, yaqinda ko'rilganlar |
| `/catalog`        | Katalog: kategoriya, narx, brend, reyting filtrlari, saralash, sahifalash |
| `/product/:id`    | Mahsulot: galereya, miqdor, tavsif, xususiyatlar, sharhlar (yozish ham mumkin), o'xshashlar |
| `/cart`           | Savatcha: miqdor, promo-kod, bepul yetkazib berish shkalasi |
| `/checkout`       | Rasmiylashtirish (4 qadam): qabul qiluvchi → yetkazib berish → to'lov → tasdiqlash 🔒 |
| `/order/:id`      | Buyurtma qabul qilindi 🔒 |
| `/favorites`      | Sevimlilar |
| `/compare`        | Mahsulotlarni solishtirish jadvali (4 tagacha) |
| `/login`          | Tizimga kirish |
| `/register`       | Ro'yxatdan o'tish (5 qadam): shaxsiy ma'lumot → aloqa → manzil → parol → tasdiqlash |
| `/profile`        | Profil: ma'lumotlarni tahrirlash, buyurtmalar tarixi va holati, parolni o'zgartirish 🔒 |
| `/admin`          | Admin panel: statistika, mahsulot qo'shish/tahrirlash/o'chirish, buyurtma holati, foydalanuvchilar 👑 |
| `/about`          | Biz haqimizda va aloqa formasi |
| `*`               | 404 sahifa |

🔒 — faqat tizimga kirganlar uchun, 👑 — faqat admin uchun.

## Qo'shimcha imkoniyatlar

- O'zbek va rus tillari (yuqoridagi "O'z / Ру")
- Kunduzgi va tungi rejim (🌙)
- Telefon uchun moslashgan dizayn va pastki menyu
- Barcha formalarda tekshiruv (validatsiya): email, telefon `+998 XX XXX XX XX`, yosh (16+), parol kuchi
- Parollar SHA-256 bilan xeshlanib saqlanadi
- Katalog filtrlari URL'da saqlanadi — havolani yuborsangiz, xuddi shu natija ochiladi
- Ma'lumotlar `localStorage`'da saqlanadi (savatcha, foydalanuvchilar, buyurtmalar va h.k.)

## Tuzilishi

```
src/
├── main.jsx                — BrowserRouter va Context provayderlari
├── App.jsx                 — marshrutlar (Routes)
├── api.js                  — API'dan mahsulotlarni yuklash
├── i18n.js                 — o'zbekcha va ruscha matnlar
├── utils.js                — formatlash, validatsiya, xeshlash
├── index.css               — stillar (kunduzgi/tungi ranglar)
├── context/
│   ├── SettingsContext.jsx — til, mavzu, bildirishnomalar
│   ├── AuthContext.jsx     — ro'yxatdan o'tish, kirish, profil
│   └── ShopContext.jsx     — mahsulotlar, savatcha, sevimlilar, buyurtmalar, admin amallari
├── components/             — Header, Footer, Layout, ProductCard, Banner, Common (Field, Stepper...)
└── pages/                  — har bir sahifa alohida fayl
```

## Ishlatilgan React tushunchalari

- **React Router**: `Routes`, `Route`, `Link`, `NavLink`, `useParams`, `useNavigate`, `useSearchParams`, `Navigate`, ichma-ich marshrut va `Outlet`
- **Context API**: `createContext`, `useContext`, ya'ni global state (props'ni pastga uzatib o'tirmasdan)
- **Himoyalangan sahifalar**: `RequireAuth` komponenti
- **Hook'lar**: `useState`, `useEffect`, `useMemo`, `useCallback`, `useRef` va o'zimiz yozgan `usePersistentState`
- **Formalar**: boshqariladigan inputlar, ko'p bosqichli forma, validatsiya
- **Shartli va ro'yxat render**, komponentlarni qayta ishlatish
