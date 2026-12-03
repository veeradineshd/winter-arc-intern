import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import api from '../services/api.js'

function AIChat() {
  const [prompt, setPrompt] = useState('')
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt || loading) return

    setError('')
    setAnswer('')
    setLoading(true)

    try {
      const { data } = await api.post('/ai/ask', { prompt: trimmedPrompt })
      setAnswer(data.answer)
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not get an AI response. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container page ai-page">
      <h1>AI Assistant</h1>
      <p>Ask a question and get a response from the AI assistant.</p>

      <form className="ai-form" onSubmit={handleSubmit}>
        <label htmlFor="ai-prompt">Your prompt</label>
        <textarea
          id="ai-prompt"
          maxLength={2000}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="What would you like to ask?"
          required
          rows={5}
          value={prompt}
        />
        <div className="ai-form-footer">
          <span>{prompt.length}/2000 characters</span>
          <button className="button" disabled={loading || !prompt.trim()} type="submit">
            {loading ? 'Thinking...' : 'Ask AI'}
          </button>
        </div>
      </form>

      {error && <p className="task-error" role="alert">{error}</p>}
      {answer && (
        <section aria-live="polite" className="ai-answer">
          <h2>AI response</h2>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{answer}</ReactMarkdown>
        </section>
      )}
    </main>
  )
}

export default AIChat
