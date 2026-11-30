import ProductCard from '../components/ProductCard.jsx'

function Products({ error, loading, onAddToCart, products }) {
  if (loading) {
    return <main className="container page">Loading products...</main>
  }

  if (error) {
    return <main className="container page">{error}</main>
  }

  return (
    <main className="container page">
      <h1>Products</h1>
      <p>Here are all the products in our shop.</p>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.slug}
            onAddToCart={onAddToCart}
            product={product}
          />
        ))}
      </div>
      {products.length === 0 && <p>No products found.</p>}
    </main>
  )
}

export default Products
