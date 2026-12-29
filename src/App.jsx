import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import { RequireAuth } from './components/Common'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import Favorites from './pages/Favorites'
import Compare from './pages/Compare'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Admin from './pages/Admin'
import About from './pages/About'
import NotFound from './pages/NotFound'

// Sahifalar (marshrutlar) ro'yxati
function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/about" element={<About />} />

        {/* Faqat tizimga kirganlar uchun */}
        <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
        <Route path="/order/:id" element={<RequireAuth><OrderSuccess /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />

        {/* Faqat admin uchun */}
        <Route path="/admin" element={<RequireAuth adminOnly><Admin /></RequireAuth>} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
