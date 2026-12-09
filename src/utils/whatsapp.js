import { NEGOCIO } from '../data/tienda.js'
import { formatearPrecio } from './formato.js'

// Arma el enlace de WhatsApp con un mensaje ya escrito.
// encodeURIComponent convierte espacios, tildes y emojis en un formato
// que se puede poner dentro de una dirección web.
export function enlaceWhatsApp(mensaje) {
  return `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(mensaje)}`
}

// Arma el texto del pedido con cada producto del carrito y el total.
export function mensajePedido(items, total) {
  const lineas = items.map((item, i) => {
    const detalles = []
    if (item.talla) detalles.push(`${item.nombreTalla || 'Talla'}: ${item.talla}`)
    if (item.color) detalles.push(`Color: ${item.color}`)
    const subtotal = item.precio * item.cantidad
    return [
      `${i + 1}. *${item.nombre}*`,
      detalles.length ? `   ${detalles.join(' | ')}` : null,
      // Productos del personalizador: cada zona, técnica, fecha y notas
      ...(item.personalizacion || []).map((linea) => `   - ${linea}`),
      `   Cantidad: ${item.cantidad} x ${formatearPrecio(item.precio)} = ${formatearPrecio(subtotal)}`,
    ]
      .filter(Boolean)
      .join('\n')
  })

  return [
    `¡Hola ${NEGOCIO.nombre}! 👋 Quiero hacer este pedido:`,
    '',
    lineas.join('\n\n'),
    '',
    `*Total estimado: ${formatearPrecio(total)}*`,
    '',
    items.some((item) => item.personalizacion?.some((linea) => linea.includes('imagen "')))
      ? 'Ahora te envío mis imágenes por aquí. ¡Gracias!'
      : 'Ahora te envío mi diseño por aquí. ¡Gracias!',
  ].join('\n')
}
