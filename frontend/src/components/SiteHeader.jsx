import { Link } from 'react-router-dom'

function SiteHeader({ cartCount }) {
  return (
    <header className="site-header">
      <div className="container header-row">
        <Link className="logo" to="/">My Shop</Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/services">Services</Link>
          <Link to="/products">Products</Link>
          <Link to="/tasks">Tasks</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <p className="cart-count">Bag: {cartCount}</p>
      </div>
    </header>
  )
}

export default SiteHeader
