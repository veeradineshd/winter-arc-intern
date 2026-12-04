import { useEffect, useState } from 'react'
import socket from '../services/socket.js'

function Chat({ user }) {
  const [receiverId, setReceiverId] = useState('')
  const [content, setContent] = useState('')
  const [messages, setMessages] = useState([])
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) {
      return undefined
    }

    const handleConnect = () => {
      setConnected(true)
      setError('')
    }
    const handleDisconnect = () => setConnected(false)
    const handleConnectError = (connectionError) => {
      setConnected(false)
      setError(connectionError.message || 'Could not connect to chat.')
    }
    const handleReceiveMessage = (message) => {
      setMessages((currentMessages) => [...currentMessages, message])
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect_error', handleConnectError)
    socket.on('receive_msg', handleReceiveMessage)
    socket.connect()

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleConnectError)
      socket.off('receive_msg', handleReceiveMessage)
      socket.disconnect()
    }
  }, [user])

  const sendMessage = () => {
    const trimmedContent = content.trim()
    if (!receiverId.trim() || !trimmedContent || !connected) {
      return
    }

    setError('')
    socket.emit('chat_message', { receiverId: receiverId.trim(), content: trimmedContent }, (response) => {
      if (!response?.success) {
        setError(response?.message || 'Could not send your message.')
        return
      }

      setMessages((currentMessages) => [...currentMessages, response.message])
      setContent('')
    })
  }

  if (!user) {
    return (
      <main className="container page">
        <h1>One-to-one chat</h1>
        <p>Sign in to connect and send messages.</p>
      </main>
    )
  }

  return (
    <main className="container page chat-page">
      <h1>One-to-one chat</h1>
      <p className="chat-status" aria-live="polite">
        Status: {connected ? 'Connected' : 'Disconnected'}
      </p>
      <p>
        Your account ID: <code>{user.id}</code>
      </p>
      <label className="chat-field">
        Recipient account ID
        <input
          autoComplete="off"
          onChange={(event) => setReceiverId(event.target.value)}
          placeholder="Paste the recipient's account ID"
          value={receiverId}
        />
      </label>

      <section className="chat-messages" aria-label="Messages" aria-live="polite">
        {messages.length === 0 ? (
          <p className="chat-empty">Messages will appear here.</p>
        ) : (
          messages.map((message, index) => (
            <article className="chat-message" key={message._id || index}>
              <p>{message.content}</p>
            </article>
          ))
        )}
      </section>

      <form
        className="chat-compose"
        onSubmit={(event) => {
          event.preventDefault()
          sendMessage()
        }}
      >
        <label className="chat-field">
          Message
          <textarea
            maxLength={2000}
            onChange={(event) => setContent(event.target.value)}
            rows={3}
            value={content}
          />
        </label>
        <button className="button" disabled={!connected || !receiverId.trim() || !content.trim()} type="submit">
          Send message
        </button>
      </form>

      {error && <p className="task-error" role="alert">{error}</p>}
    </main>
  )
}

export default Chat
