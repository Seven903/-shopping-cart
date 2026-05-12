import { motion, AnimatePresence } from 'framer-motion'
import { X, Trash2, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useCart } from '../hooks/useCart'
import { formatCurrency } from '../utils/formatCurrency'

/** Variantes de animação para o painel lateral (drawer) deslizar da direita */
const drawerVariants = {
  hidden: { x: '100%' },
  visible: {
    x: 0,
    transition: { type: 'spring', damping: 25, stiffness: 200 },
  },
  exit: {
    x: '100%',
    transition: { type: 'spring', damping: 25, stiffness: 200 },
  },
}

/** Variantes de animação para o overlay escuro atrás do drawer */
const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
}

/**
 * Drawer lateral do carrinho de compras.
 * Exibe a lista de itens adicionados, permite alterar quantidades,
 * remover itens e visualizar o total. Possui overlay para fechar ao clicar fora.
 *
 * @param {object} props
 * @param {boolean} props.open - Controla se o drawer está visível
 * @param {() => void} props.onClose - Função chamada ao fechar o drawer
 */
export function CartDrawer({ open, onClose }) {
  const { items, removeItem, updateQuantity, total } = useCart()

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="overlay"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          <motion.div
            key="drawer"
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white/80 backdrop-blur-xl border-l border-white/20 shadow-2xl z-50 flex flex-col"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/20">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-emerald-600" />
                <h2 className="text-lg font-semibold text-gray-800">
                  Carrinho ({items.length})
                </h2>
              </div>
              <motion.button
                onClick={onClose}
                whileTap={{ scale: 0.9 }}
                className="p-1 rounded-lg hover:bg-gray-100/50 transition-colors"
              >
                <X size={22} />
              </motion.button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {items.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center text-gray-400 mt-20"
                >
                  <ShoppingBag size={48} className="mx-auto mb-3 opacity-50" />
                  <p>Carrinho vazio</p>
                </motion.div>
              ) : (
                items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 50 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                    className="flex gap-3 bg-white/60 backdrop-blur-sm rounded-xl p-3 border border-white/20"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-20 h-20 rounded-lg object-cover"
                    />

                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-800 truncate">
                        {item.product.name}
                      </h4>
                      <p className="text-emerald-600 font-semibold text-sm mt-1">
                        {formatCurrency(item.product.price)}
                      </p>

                      <div className="flex items-center gap-2 mt-2">
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="p-1 rounded-md border border-gray-300 hover:bg-gray-200/50 disabled:opacity-40 transition-colors"
                        >
                          <Minus size={14} />
                        </motion.button>
                        <motion.span
                          key={item.quantity}
                          initial={{ scale: 1.3 }}
                          animate={{ scale: 1 }}
                          className="w-8 text-center text-sm font-medium"
                        >
                          {item.quantity}
                        </motion.span>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stock}
                          className="p-1 rounded-md border border-gray-300 hover:bg-gray-200/50 disabled:opacity-40 transition-colors"
                        >
                          <Plus size={14} />
                        </motion.button>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => removeItem(item.id)}
                        className="p-1 rounded-lg text-red-400 hover:bg-red-50/50 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={18} />
                      </motion.button>
                      <p className="text-sm font-semibold text-gray-700">
                        {formatCurrency(item.product.price * item.quantity)}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            <AnimatePresence>
              {items.length > 0 && (
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 50, opacity: 0 }}
                  className="border-t border-white/20 p-4 space-y-3 bg-white/60 backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between text-lg font-bold text-gray-800">
                    <span>Total</span>
                    <motion.span
                      key={total}
                      initial={{ scale: 1.2 }}
                      animate={{ scale: 1 }}
                      className="bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent"
                    >
                      {formatCurrency(total)}
                    </motion.span>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium py-3 rounded-xl transition-colors"
                  >
                    Finalizar Compra
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
