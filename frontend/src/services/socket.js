import { io } from 'socket.io-client'

const apiHost = typeof window === 'undefined' ? 'localhost' : window.location.hostname
const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL || `http://${apiHost}:5000/api`
const socketUrl = import.meta.env.VITE_SOCKET_URL ||
  new URL(apiBaseUrl, window.location.origin).origin

const socket = io(socketUrl, {
  autoConnect: false,
  withCredentials: true,
})

export default socket
