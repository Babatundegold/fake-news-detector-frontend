import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

api.interceptors.response.use(
  res => res.data,
  err => {
    const msg = err.response?.data?.error || err.response?.data?.message || err.message || 'Something went wrong'
    return Promise.reject(new Error(msg))
  }
)

export const newsApi = {
  analyze: (data) => api.post('/news/analyze', data),
  getHistory: (page = 0, size = 10) => api.get(`/news/history?page=${page}&size=${size}`),
  getById: (id) => api.get(`/news/history/${id}`),
  getByLabel: (label, page = 0, size = 10) => api.get(`/news/history/label?label=${label}&page=${page}&size=${size}`),
  submitFeedback: (id, data) => api.post(`/news/feedback/${id}`, data),
  getStats: () => api.get('/news/stats'),
  health: () => api.get('/news/health'),
}
