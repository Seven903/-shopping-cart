import { useContext } from 'react'
import { CartContext } from '../context/CartContext'

/**
 * Hook personalizado para acessar o contexto do carrinho de compras.
 * Deve ser usado dentro de um <CartProvider> para funcionar corretamente.
 *
 * @returns {{
 *   items: Array,
 *   addItem: (product: object) => void,
 *   removeItem: (id: string|number) => void,
 *   updateQuantity: (id: string|number, quantity: number) => void,
 *   clearCart: () => void,
 *   total: number
 * }}
 * @throws {Error} Se usado fora de um CartProvider
 */
export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart deve ser usado dentro de um CartProvider')
  }
  return context
}
