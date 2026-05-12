import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import App from './App'
import './index.css'

/**
 * Configuração do cliente React Query.
 * - staleTime: 5 minutos antes de considerar os dados obsoletos
 * - retry: apenas 1 tentativa adicional em caso de falha
 * - refetchOnWindowFocus: desativado para evitar requisições indesejadas
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

/**
 * Ponto de entrada da aplicação.
 * Renderiza a árvore de componentes com os providers necessários:
 * - StrictMode: modo estrito do React para detectar problemas
 * - QueryClientProvider: disponibiliza o React Query em toda a app
 * - BrowserRouter: habilita navegação baseada em rota no navegador
 * - AuthProvider: gerencia estado de autenticação globalmente
 * - CartProvider: gerencia estado do carrinho globalmente
 */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
)
