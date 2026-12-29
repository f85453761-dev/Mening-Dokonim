import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import { RequireAuth } from './components/Common'
// Birinchi ochiladigan sahifalar darhol yuklanadi
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'

// Qolganlari faqat kerak bo'lganda yuklanadi (code splitting) — sayt tezroq ochiladi
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const Catalog = lazy(() => import('./pages/Catalog'))
const Product = lazy(() => import('./pages/Product'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'))
const Favorites = lazy(() => import('./pages/Favorites'))
const Compare = lazy(() => import('./pages/Compare'))
const Profile = lazy(() => import('./pages/Profile'))
const Admin = lazy(() => import('./pages/Admin'))
const About = lazy(() => import('./pages/About'))
const NotFound = lazy(() => import('./pages/NotFound'))

const PageLoader = () => (
  <div className="container page-loader" aria-busy="true">
    <div className="spinner" />
  </div>
)

// Sahifalar (marshrutlar) ro'yxati
function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot" element={<ForgotPassword />} />

        {/* Do'kon faqat ro'yxatdan o'tganlar uchun: mehmon avval ro'yxatdan o'tish sahifasiga tushadi */}
        <Route element={<RequireAuth to="register"><Layout /></RequireAuth>}>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/about" element={<About />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<OrderSuccess />} />
          <Route path="/profile" element={<Profile />} />

          {/* Faqat admin uchun */}
          <Route path="/admin" element={<RequireAuth adminOnly><Admin /></RequireAuth>} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
