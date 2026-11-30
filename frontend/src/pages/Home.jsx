import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'

function Home({ error, loading, onAddToCart, products }) {
  if (loading) {
    return <main className="container page">Loading products...</main>
  }

  if (error) {
    return <main className="container page">{error}</main>
  }

  return (
    <main className="container">
      <section className="hero">
        <div>
          <h1>Welcome to My Shop</h1>
          <p>Find useful things for your home and everyday life.</p>
          <Link className="button" to="/products">See all products</Link>
        </div>
        <img
          alt="A comfortable living room"
          src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80"
        />
      </section>

      <section className="page">
        <h2>Popular products</h2>
        <div className="product-grid">
          {products.slice(0, 4).map((product) => (
            <ProductCard
              key={product.slug}
              onAddToCart={onAddToCart}
              product={product}
            />
          ))}
        </div>
      </section>
    </main>
  )
}

export default Home
