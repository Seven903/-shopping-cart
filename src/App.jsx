import { lazy, Suspense, useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, LogOut, LogIn } from 'lucide-react'
import { CartDrawer } from './components/CartDrawer'
import { useCart } from './hooks/useCart'
import { useAuth } from './hooks/useAuth'

// Carregamento preguiçoso (lazy loading) das páginas para dividir o bundle
const Home = lazy(() => import('./pages/Home').then(m => ({ default: m.Home })))
const Login = lazy(() => import('./components/Login').then(m => ({ default: m.Login })))
const Profile = lazy(() => import('./components/Profile').then(m => ({ default: m.Profile })))
const RegisterPage = lazy(() => import('./pages/RegisterPage').then(m => ({ default: m.RegisterPage })))

/**
 * Rota privada que redireciona para /login se o usuário não estiver autenticado.
 * Enquanto o estado de autenticação está sendo carregado (loading), não renderiza nada.
 */
function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return null
  return isAuthenticated ? children : <Navigate to="/login" />
}

/** Variantes de animação de transição entre páginas (framer-motion) */
const pageVariants = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 20 },
}

/**
 * Envolve o conteúdo de uma página com animação de entrada/saída.
 * @param {object} props
 * @param {React.ReactNode} props.children - Conteúdo a ser animado
 */
function AnimatedPage({ children }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Componente principal da aplicação.
 * Gerencia:
 * - Estado do carrinho (aberto/fechado) e efeito de scroll no header
 * - Navegação entre páginas com lazy loading e animações
 * - Exibição do ícone do carrinho com badge de itens
 * - Autenticação (avatar, nome, botão de login/logout)
 */
function App() {
  const [cartOpen, setCartOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { items, clearCart } = useCart()
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0)

  // Aplica efeito de backdrop blur no header ao rolar a página
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /** Limpa o carrinho e desloga o usuário, redirecionando para a home */
  function handleLogout() {
    clearCart()
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <motion.header
        initial={false}
        animate={{
          backdropFilter: scrolled ? 'blur(12px)' : 'blur(0px)',
          backgroundColor: scrolled
            ? 'rgba(255,255,255,0.75)'
            : 'rgba(255,255,255,1)',
        }}
        transition={{ duration: 0.3 }}
        className="sticky top-0 z-30 border-b border-gray-200/50"
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-gray-800 hover:text-emerald-600 transition-colors">
            Loja Online
          </Link>

          <div className="flex items-center gap-4">
            <motion.button
              onClick={() => setCartOpen(true)}
              whileTap={{ scale: 0.9 }}
              className="relative p-2 rounded-lg hover:bg-gray-100/50 transition-colors"
            >
              <ShoppingCart size={24} className="text-gray-700" />
              {totalItems > 0 && (
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.4, 1] }}
                  transition={{ duration: 0.35 }}
                  className="absolute -top-1 -right-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center"
                >
                  {totalItems}
                </motion.span>
              )}
            </motion.button>

            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200/50">
                <Link to="/profile" className="flex items-center gap-2 group">
                  {user?.avatar ? (
                    <motion.img
                      whileHover={{ scale: 1.1 }}
                      src={
                        user.avatar.startsWith('/uploads')
                          ? `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${user.avatar}`
                          : user.avatar
                      }
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center border border-gray-200">
                      <span className="text-sm font-bold text-emerald-600">
                        {user.name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <span className="hidden sm:inline text-sm font-medium text-gray-700 group-hover:text-emerald-600 transition-colors">
                    {user.name?.split(' ')[0]}
                  </span>
                </Link>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50/50 transition-colors"
                  title="Sair"
                >
                  <LogOut size={18} />
                </motion.button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <LogIn size={18} />
                Entrar
              </Link>
            )}
          </div>
        </div>
      </motion.header>

      <main>
        <Suspense
          fallback={
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <AnimatedPage>
                    <Home />
                  </AnimatedPage>
                }
              />
              <Route
                path="/login"
                element={
                  <AnimatedPage>
                    <Login />
                  </AnimatedPage>
                }
              />
              <Route
                path="/register"
                element={
                  <AnimatedPage>
                    <RegisterPage />
                  </AnimatedPage>
                }
              />
              <Route
                path="/profile"
                element={
                  <PrivateRoute>
                    <AnimatedPage>
                      <Profile />
                    </AnimatedPage>
                  </PrivateRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  )
}

export default App
