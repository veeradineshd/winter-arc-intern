import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import './App.css'
import Auth from './pages/Auth.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import About from './pages/About.jsx'
import AIChat from './pages/AIChat.jsx'
import Chat from './pages/Chat.jsx'
import Contact from './pages/Contact.jsx'
import Home from './pages/Home.jsx'
import ProductDetails from './pages/ProductDetails.jsx'
import Products from './pages/Products.jsx'
import Services from './pages/Services.jsx'
import Tasks from './pages/Tasks.jsx'
import api from './services/api.js'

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
  const [user, setUser] = useState(null)
  const [authError, setAuthError] = useState('')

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

  useEffect(() => {
    const controller = new AbortController()
    api
      .get('/auth/me', { signal: controller.signal })
      .then((response) => setUser(response.data.user))
      .catch((restoreError) => {
        if (controller.signal.aborted) {
          return
        }
        if (restoreError.response?.status === 401) {
          return
        }
        setAuthError('Could not restore your sign-in. Please refresh and try again.')
      })

    return () => controller.abort()
  }, [])

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout')
      setUser(null)
      setAuthError('')
    } catch {
      setAuthError('Could not sign out. Please try again.')
    }
  }

  return (
    <div>
      <SiteHeader cartCount={cartCount} onLogout={handleLogout} user={user} />
      {authError && <p className="container auth-error" role="alert">{authError}</p>}
      <Routes>
        <Route
          element={<Auth mode="register" onAuthenticated={(authenticatedUser) => {
            setUser(authenticatedUser)
            setAuthError('')
          }} />}
          path="/register"
        />
        <Route
          element={<Auth mode="login" onAuthenticated={(authenticatedUser) => {
            setUser(authenticatedUser)
            setAuthError('')
          }} />}
          path="/login"
        />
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
        <Route element={<Chat user={user} />} path="/chat" />
        <Route element={<AIChat />} path="/ai" />
        <Route element={<NotFound />} path="*" />
      </Routes>
      <SiteFooter />
    </div>
  )
}

export default App
