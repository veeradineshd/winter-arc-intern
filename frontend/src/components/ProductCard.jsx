import { Link } from 'react-router-dom'

function ProductCard({ onAddToCart, product }) {
  return (
    <article className="product-card">
      <Link to={`/products/${product.slug}`}>
        <img alt={product.name} src={product.image} />
        <h2>{product.name}</h2>
      </Link>
      <p>{product.category}</p>
      <p>${product.price}</p>
      <button className="button" onClick={onAddToCart} type="button">
        Add to bag
      </button>
    </article>
  )
}

export default ProductCard
