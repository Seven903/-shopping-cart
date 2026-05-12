import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { ShoppingCart } from 'lucide-react'
import { formatCurrency } from '../utils/formatCurrency'
import { useCart } from '../hooks/useCart'

/** Imagem SVG de fallback exibida quando a imagem do produto não carrega */
const FALLBACK_IMAGE = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect fill="#f1f5f9" width="400" height="400"/><text x="200" y="200" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="14" fill="#94a3b8">Sem Imagem</text></svg>'
)

/**
 * Card de produto com efeito de inclinação (tilt) 3D ao passar o mouse.
 * Exibe imagem (com fallback), nome, descrição, preço, estoque e botão de adicionar ao carrinho.
 *
 * @param {object} props
 * @param {object} props.product - Dados do produto { id, name, image, description, price, stock, category }
 * @param {number} [props.index=0] - Índice do produto na lista (usado no delay da animação)
 */
export function ProductCard({ product, index = 0 }) {
  const { addItem } = useCart()
  const [imgError, setImgError] = useState(false)
  const cardRef = useRef(null)
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 })

  /** Calcula o ângulo de inclinação do card baseado na posição do mouse */
  function handleMouseMove(e) {
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    setTilt({
      rotateX: ((y - centerY) / centerY) * -8,
      rotateY: ((x - centerX) / centerX) * 8,
    })
  }

  /** Restaura a inclinação do card para zero ao sair com o mouse */
  function handleMouseLeave() {
    setTilt({ rotateX: 0, rotateY: 0 })
  }

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4, delay: (index || 0) * 0.08 }}
      whileHover={{ zIndex: 10, transition: { duration: 0.2 } }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: tilt.rotateX,
        rotateY: tilt.rotateY,
        transformStyle: 'preserve-3d',
        perspective: 1000,
      }}
      className="relative bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 transition-shadow duration-300"
    >
      <div className="overflow-hidden">
        <motion.img
          src={imgError ? FALLBACK_IMAGE : product.image}
          alt={product.name}
          onError={() => setImgError(true)}
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.4 }}
          className="w-full h-48 object-cover"
          loading="lazy"
        />
      </div>

      <div className="p-4 flex flex-col flex-1">
        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 rounded-full px-2 py-0.5 self-start mb-1">
          {product.category}
        </span>
        <h3 className="font-semibold text-gray-800 text-lg">{product.name}</h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.description}</p>
        <p className="text-emerald-600 font-bold text-xl mt-2">{formatCurrency(product.price)}</p>
        <p className="text-sm text-gray-400 mt-1">
          {product.stock > 0 ? `${product.stock} em estoque` : 'Fora de estoque'}
        </p>

        <motion.button
          onClick={() => addItem(product)}
          disabled={product.stock === 0}
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.02 }}
          className="mt-auto flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:from-gray-300 disabled:to-gray-300 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          <ShoppingCart size={18} />
          Adicionar
        </motion.button>
      </div>
    </motion.div>
  )
}
