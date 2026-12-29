import axios from 'axios'
import summeryApi, { baseURL } from '../common/summeryApi.js'

export const Axios = axios.create({
  baseURL,
  withCredentials: true,
})

let accessToken = null

export const setAccessToken = (token) => {
  accessToken = token
}
export const getAccessToken = () => accessToken
export const clearAccessToken = () => {
  accessToken = null
}

Axios.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

/* ---------- Shared refresh promise (prevents race conditions) ---------- */
let refreshing = null

// resolves to { user, accessToken }, or null
export const refreshSession = () => {
  refreshing ??= Axios.post(summeryApi.refreshToken.url)
    .then((res) => {
      setAccessToken(res.data.accessToken)
      return res.data
    })
    .catch(() => {
      clearAccessToken()
      return null
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

/* ---------- Response interceptor ---------- */
const skipRefresh = [
  summeryApi.login.url,
  summeryApi.register.url,
  summeryApi.logout.url,
  summeryApi.refreshToken.url,
]

Axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !skipRefresh.includes(originalRequest.url)
    ) {
      originalRequest._retry = true

      const session = await refreshSession()
      if (session) {
        originalRequest.headers.Authorization = `Bearer ${session.accessToken}`
        return Axios(originalRequest)
      }
    }

    return Promise.reject(error)
  }
)

export default Axios