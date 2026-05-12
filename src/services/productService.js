import api from './api'

/**
 * Serviço de produtos com métodos para consumir a API REST.
 * Encapsula as chamadas HTTP relacionadas a produtos.
 */
export const productService = {
  /**
   * Busca a lista de todos os produtos cadastrados.
   * @returns {Promise<Array>} Lista de produtos
   */
  async getProducts() {
    const res = await api.get('/products')
    return res.data.data
  },

  /**
   * Busca um produto específico pelo seu ID.
   * @param {string|number} id - Identificador do produto
   * @returns {Promise<object>} Dados do produto
   */
  async getProductById(id) {
    const res = await api.get(`/products/${id}`)
    return res.data.data
  },
}

/**
 * Retorna a configuração de query para o React Query,
 * permitindo que os componentes usem useQuery com a chave ['products'].
 * @returns {{ queryKey: string[], queryFn: Function }}
 */
export function getProductsQuery() {
  return {
    queryKey: ['products'],
    queryFn: () => productService.getProducts(),
  }
}
