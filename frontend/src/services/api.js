import axios from 'axios'

const apiHost = typeof window === 'undefined' ? 'localhost' : window.location.hostname

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || `http://${apiHost}:5000/api`,
  withCredentials: true,
})

export default api
