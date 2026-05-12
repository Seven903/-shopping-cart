import { createContext, useReducer, useEffect } from 'react'

export const CartContext = createContext()

const STORAGE_KEY = '@shopping-cart:items'

/**
 * Reducer do carrinho de compras.
 * Gerencia as operações: adicionar, remover, atualizar quantidade e limpar.
 * @param {Array} state - Lista atual de itens no carrinho
 * @param {object} action - { type: string, payload }
 * @returns {Array} Novo estado do carrinho
 */
function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.find((item) => item.id === action.product.id)
      if (existing) {
        return state.map((item) =>
          item.id === action.product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, action.product.stock) }
            : item
        )
      }
      return [...state, { id: action.product.id, product: action.product, quantity: 1 }]
    }

    case 'REMOVE_ITEM':
      return state.filter((item) => item.id !== action.id)

    case 'UPDATE_QUANTITY':
      return state.map((item) =>
        item.id === action.id
          ? { ...item, quantity: Math.max(1, Math.min(action.quantity, item.product.stock)) }
          : item
      )

    case 'CLEAR_CART':
      return []

    default:
      return state
  }
}

/**
 * Provider do carrinho de compras.
 * - Mantém o estado dos itens via useReducer com persistência em localStorage
 * - Expõe funções para adicionar, remover, atualizar quantidade e limpar
 * - Calcula automaticamente o total do carrinho
 */
export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, [], () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  // Persiste o carrinho no localStorage sempre que os itens mudam
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Storage cheio ou indisponivel — ignora silenciosamente
    }
  }, [items])

  /** Adiciona um produto ao carrinho (ou incrementa a quantidade se já existir) */
  const addItem = (product) => dispatch({ type: 'ADD_ITEM', product })
  /** Remove um item do carrinho pelo ID do produto */
  const removeItem = (id) => dispatch({ type: 'REMOVE_ITEM', id })
  /** Atualiza a quantidade de um item (limitada entre 1 e o estoque disponível) */
  const updateQuantity = (id, quantity) => dispatch({ type: 'UPDATE_QUANTITY', id, quantity })
  /** Remove todos os itens do carrinho */
  const clearCart = () => dispatch({ type: 'CLEAR_CART' })

  const total = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, total }}>
      {children}
    </CartContext.Provider>
  )
}
