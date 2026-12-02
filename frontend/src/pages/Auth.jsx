import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api.js'

function Auth({ mode, onAuthenticated }) {
  const isRegistering = mode === 'register'
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const endpoint = isRegistering ? '/auth/register' : '/auth/login'
      const response = await api.post(endpoint, form)
      const { user } = response.data
      if (!user || typeof user.email !== 'string') {
        throw new Error('The server returned an invalid authentication response.')
      }

      onAuthenticated(user)
      navigate('/')
    } catch (submitError) {
      const apiMessage = submitError.response?.data?.message
      setError(
        typeof apiMessage === 'string'
          ? apiMessage
          : submitError instanceof Error
            ? submitError.message
            : 'Authentication failed.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="container page auth-page">
      <section className="auth-card">
        <h1>{isRegistering ? 'Create your account' : 'Sign in'}</h1>
        <p>
          {isRegistering
            ? 'Register with your name, email, and password.'
            : 'Sign in with the email and password for your account.'}
        </p>
        <form className="contact-form auth-form" noValidate onSubmit={handleSubmit}>
          {isRegistering && (
            <label>
              Name
              <input
                autoComplete="name"
                maxLength={100}
                name="name"
                onChange={handleChange}
                required
                value={form.name}
              />
            </label>
          )}
          <label>
            Email
            <input
              autoComplete="email"
              name="email"
              onChange={handleChange}
              required
              type="email"
              value={form.email}
            />
          </label>
          <label>
            Password
            <input
              autoComplete={isRegistering ? 'new-password' : 'current-password'}
              maxLength={isRegistering ? 72 : 128}
              minLength={8}
              name="password"
              onChange={handleChange}
              required
              type="password"
              value={form.password}
            />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button" disabled={isSubmitting} type="submit">
            {isSubmitting
              ? 'Please wait...'
              : isRegistering
                ? 'Create account'
                : 'Sign in'}
          </button>
        </form>
        <p className="auth-switch">
          {isRegistering ? 'Already have an account? ' : "Don't have an account? "}
          <Link to={isRegistering ? '/login' : '/register'}>
            {isRegistering ? 'Sign in' : 'Register'}
          </Link>
        </p>
      </section>
    </main>
  )
}

export default Auth
