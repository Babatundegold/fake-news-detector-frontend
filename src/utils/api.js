import axios from 'axios'

const api = axios.create({
  baseURL: '/api/news',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.response.use(
  res => res.data,
  err => {
    const msg = err.response?.data?.error || err.response?.data?.message || 'Something went wrong'
    return Promise.reject(new Error(msg))
  }
)

export const analyzeNews = (data) => api.post('/analyze', data)
export const getHistory = (page = 0, size = 10) => api.get(`/history?page=${page}&size=${size}`)
export const getById = (id) => api.get(`/history/${id}`)
export const getByLabel = (label, page = 0) => api.get(`/history/label?label=${label}&page=${page}`)
export const submitFeedback = (id, data) => api.post(`/feedback/${id}`, data)
export const getStats = () => api.get('/stats')
export const healthCheck = () => api.get('/health')
