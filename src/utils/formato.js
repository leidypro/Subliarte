// Convierte un número en precio colombiano. Ejemplo: 30000 → "$ 30.000"
const formateador = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

export function formatearPrecio(valor) {
  return formateador.format(valor)
}
