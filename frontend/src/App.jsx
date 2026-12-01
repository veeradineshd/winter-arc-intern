import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import './App.css'
import SiteFooter from './components/SiteFooter.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Home from './pages/Home.jsx'
import ProductDetails from './pages/ProductDetails.jsx'
import Products from './pages/Products.jsx'
import Services from './pages/Services.jsx'
import Tasks from './pages/Tasks.jsx'

function NotFound() {
  return (
    <main className="container page">
      <h1>Page not found</h1>
      <p>Sorry, this page does not exist.</p>
      <Link className="button" to="/">
        Back to home
      </Link>
    </main>
  )
}

function App() {
  const [cartCount, setCartCount] = useState(0)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('http://localhost:5000/api/products')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Could not load products.')
        }

        return response.json()
      })
      .then((data) => setProducts(data))
      .catch((fetchError) => setError(fetchError.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <SiteHeader cartCount={cartCount} />
      <Routes>
        <Route
          element={
            <Home
              error={error}
              loading={loading}
              onAddToCart={() => setCartCount((count) => count + 1)}
              products={products}
            />
          }
          path="/"
        />
        <Route
          element={
            <Products
              error={error}
              loading={loading}
              onAddToCart={() => setCartCount((count) => count + 1)}
              products={products}
            />
          }
          path="/products"
        />
        <Route
          element={
            <ProductDetails
              error={error}
              loading={loading}
              onAddToCart={() => setCartCount((count) => count + 1)}
              products={products}
            />
          }
          path="/products/:productId"
        />
        <Route element={<About />} path="/about" />
        <Route element={<Services />} path="/services" />
        <Route element={<Contact />} path="/contact" />
        <Route element={<Tasks />} path="/tasks" />
        <Route element={<NotFound />} path="*" />
      </Routes>
      <SiteFooter />
    </div>
  )
}

export default App
