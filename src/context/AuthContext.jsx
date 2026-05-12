import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api, { TOKEN_KEY, REFRESH_KEY } from '../services/api'

/** Chave usada no localStorage para armazenar os dados do usuário logado */
const USER_KEY = '@shopping-cart:user'

/** Contexto de autenticação exposto para consumo por hooks */
export const AuthContext = createContext()

/**
 * Provider de autenticação.
 * Gerencia o estado global do usuário logado, incluindo:
 * - Restauração automática da sessão ao recarregar a página
 * - Login, cadastro, logout e atualização de perfil
 * - Upload de avatar
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Ao montar, verifica se há token salvo e tenta restaurar a sessão
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY)
    const savedUser = localStorage.getItem(USER_KEY)
    if (savedToken && savedUser) {
      api
        .get('/auth/me')
        .then((res) => setUser(res.data.data))
        .catch(() => {
          localStorage.removeItem(TOKEN_KEY)
          localStorage.removeItem(REFRESH_KEY)
          localStorage.removeItem(USER_KEY)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  /**
   * Realiza login com email e senha.
   * Salva token de acesso, refresh token e dados do usuário no localStorage.
   * @param {string} email
   * @param {string} password
   * @returns {Promise<object>} Dados do usuário logado
   */
  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { user: userData, accessToken, refreshToken } = res.data.data
    localStorage.setItem(TOKEN_KEY, accessToken)
    localStorage.setItem(REFRESH_KEY, refreshToken)
    localStorage.setItem(USER_KEY, JSON.stringify(userData))
    setUser(userData)
    return userData
  }, [])

  /**
   * Cadastra um novo usuário.
   * Salva token de acesso, refresh token e dados do usuário no localStorage.
   * @param {{ name: string, email: string, password: string }} data
   * @returns {Promise<object>} Dados do usuário cadastrado
   */
  const register = useCallback(async ({ name, email, password }) => {
    const res = await api.post('/auth/register', { name, email, password })
    const { user: userData, accessToken, refreshToken } = res.data.data
    localStorage.setItem(TOKEN_KEY, accessToken)
    localStorage.setItem(REFRESH_KEY, refreshToken)
    localStorage.setItem(USER_KEY, JSON.stringify(userData))
    setUser(userData)
    return userData
  }, [])

  /**
   * Desloga o usuário: notifica o backend e limpa localStorage + estado.
   */
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // Falha no logout remoto não impede o logout local
    } finally {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(REFRESH_KEY)
      localStorage.removeItem(USER_KEY)
      setUser(null)
    }
  }, [])

  /**
   * Atualiza o nome do perfil do usuário no backend e no estado local.
   * @param {{ name: string }} data - Novos dados do perfil
   * @returns {Promise<object>} Dados atualizados
   */
  const updateProfile = useCallback(async ({ name }) => {
    const res = await api.put('/users/profile', { name })
    const updated = res.data.data
    setUser((prev) => {
      const next = { ...prev, ...updated }
      localStorage.setItem(USER_KEY, JSON.stringify(next))
      return next
    })
    return updated
  }, [])

  /**
   * Faz upload de uma imagem de avatar para o backend.
   * Atualiza o usuário local com os dados retornados.
   * @param {File} file - Arquivo de imagem (JPG, PNG ou WebP)
   * @returns {Promise<object>} Dados atualizados (incluindo nova URL do avatar)
   */
  const uploadAvatar = useCallback(async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    const res = await api.post('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    const updated = res.data.data
    setUser((prev) => {
      const next = { ...prev, ...updated }
      localStorage.setItem(USER_KEY, JSON.stringify(next))
      return next
    })
    return updated
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateProfile,
        uploadAvatar,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

/** Hook para consumir o AuthContext (exportado também para uso direto) */
export const useAuth = () => useContext(AuthContext)
