/**
 * Formata um valor numérico para moeda brasileira (BRL).
 * Exemplo: 1234.50 → "R$ 1.234,50"
 *
 * @param {number} value - Valor a ser formatado
 * @returns {string} Valor formatado como moeda (pt-BR, BRL)
 */
export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}
