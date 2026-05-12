import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

/**
 * Hook personalizado para acessar o contexto de autenticação.
 * Deve ser usado dentro de um <AuthProvider> para funcionar corretamente.
 *
 * @returns {{
 *   user: object|null,
 *   loading: boolean,
 *   isAuthenticated: boolean,
 *   login: (email: string, password: string) => Promise<object>,
 *   register: (data: object) => Promise<object>,
 *   logout: () => Promise<void>,
 *   updateProfile: (data: object) => Promise<object>,
 *   uploadAvatar: (file: File) => Promise<object>
 * }}
 * @throws {Error} Se usado fora de um AuthProvider
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
