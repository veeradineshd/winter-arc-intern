import { Link, useParams } from 'react-router-dom'

function ProductDetails({ error, loading, onAddToCart, products }) {
  const { productId } = useParams()
  const product = products.find((item) => item.slug === productId)

  if (loading) {
    return <main className="container page">Loading product...</main>
  }

  if (error) {
    return <main className="container page">{error}</main>
  }

  if (!product) {
    return (
      <main className="container page">
        <h1>Product not found</h1>
        <Link to="/products">Back to products</Link>
      </main>
    )
  }

  return (
    <main className="container page">
      <div className="product-details">
        <img alt={product.name} src={product.image} />
        <div>
          <h1>{product.name}</h1>
          <p>Category: {product.category}</p>
          <p>Price: ${product.price}</p>
          <p>{product.description}</p>
          <button className="button" onClick={onAddToCart} type="button">
            Add to bag
          </button>
          <p><Link to="/products">Back to products</Link></p>
        </div>
      </div>
    </main>
  )
}

export default ProductDetails
