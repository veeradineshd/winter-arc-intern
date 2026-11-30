import { useState } from 'react'

function Contact() {
  const [isSent, setIsSent] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    setIsSent(true)
  }

  return (
    <main className="container page">
      <h1>Contact Us</h1>
      <p>Email us at <a href="mailto:hello@example.com">hello@example.com</a></p>
      <form className="contact-form" onSubmit={handleSubmit}>
        <label>
          Your name
          <input name="name" required />
        </label>
        <label>
          Your email
          <input name="email" required type="email" />
        </label>
        <label>
          Message
          <textarea name="message" required rows="5" />
        </label>
        <button className="button" type="submit">Send message</button>
        {isSent && <p role="status">Thanks! Your message has been received.</p>}
        <p className="form-note">This example form does not send a real message.</p>
      </form>
    </main>
  )
}

export default Contact
