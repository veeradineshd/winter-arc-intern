import { Link } from 'react-router-dom'

function About() {
  return (
    <main className="container page">
      <h1>About My Shop</h1>
      <p>
        My Shop is a small online store for everyday products. We want to make
        it easy to find useful things for your home and daily life.
      </p>
      <p>
        We have products in a few different categories. Browse the product page
        to see what is available.
      </p>
      <Link to="/products">View our products</Link>
    </main>
  )
}

export default About
