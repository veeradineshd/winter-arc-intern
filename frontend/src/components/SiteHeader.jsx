import { Link } from 'react-router-dom'

function SiteHeader({ cartCount, user, onLogout }) {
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
          <Link to="/chat">Chat</Link>
          <Link to="/ai">AI Assistant</Link>
          <Link to="/contact">Contact</Link>
          {user ? (
            <>
              <span>{user.name}</span>
              <button className="auth-nav-button" onClick={onLogout} type="button">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
        <p className="cart-count">Bag: {cartCount}</p>
      </div>
    </header>
  )
}

export default SiteHeader
