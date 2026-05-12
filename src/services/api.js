import axios from 'axios'

/** Chave usada no localStorage para armazenar o token de acesso JWT */
const TOKEN_KEY = '@shopping-cart:token'
/** Chave usada no localStorage para armazenar o refresh token */
const REFRESH_KEY = '@shopping-cart:refresh'

/**
 * Instância do Axios pré-configurada.
 * - baseURL: lida da variável de ambiente VITE_API_URL, com fallback para localhost:3000
 * - Content-Type: application/json por padrão
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: { 'Content-Type': 'application/json' },
})

/**
 * Interceptor de requisição.
 * Adiciona automaticamente o token JWT no header Authorization
 * de todas as requisições, se o token estiver salvo no localStorage.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let isRefreshing = false
let failedQueue = []

/**
 * Processa a fila de requisições que falharam enquanto o token
 * estava sendo renovado. Resolve ou rejeita cada promessa pendente.
 * @param {Error|null} error - Erro a ser repassado, ou null em caso de sucesso
 * @param {string|null} token - Novo token de acesso, ou null em caso de erro
 */
function processQueue(error, token = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error)
    } else {
      resolve(token)
    }
  })
  failedQueue = []
}

/**
 * Interceptor de resposta.
 * - Em caso de 401, tenta renovar o token automaticamente via /auth/refresh.
 * - Se a renovação falhar ou não houver refresh token, redireciona para /login.
 * - Enquanto um refresh está em andamento, as demais requisições 401 entram
 *   em uma fila e são reprocessadas quando o novo token chega.
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = localStorage.getItem(REFRESH_KEY)

      if (!refreshToken) {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(REFRESH_KEY)
        localStorage.removeItem('@shopping-cart:user')
        window.location.href = '/login'
        return Promise.reject(error)
      }

      try {
        const { data } = await api.post('/auth/refresh', { refreshToken })
        const newToken = data.data.accessToken
        const newRefresh = data.data.refreshToken

        localStorage.setItem(TOKEN_KEY, newToken)
        localStorage.setItem(REFRESH_KEY, newRefresh)

        processQueue(null, newToken)
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(REFRESH_KEY)
        localStorage.removeItem('@shopping-cart:user')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)

export { api, TOKEN_KEY, REFRESH_KEY }
export default api
