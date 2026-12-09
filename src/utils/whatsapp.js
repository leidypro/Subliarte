import { NEGOCIO } from '../data/tienda.js'
import { formatearPrecio } from './formato.js'

// Arma el enlace de WhatsApp con un mensaje ya escrito.
// encodeURIComponent convierte espacios, tildes y emojis en un formato
// que se puede poner dentro de una dirección web.
export function enlaceWhatsApp(mensaje) {
  return `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(mensaje)}`
}

// Datos del personalizador de una línea del carrito: { zonas, tecnica, fecha, notas }.
// Los pedidos guardados con una versión anterior traen una lista de textos:
// se separan las líneas de técnica, fecha y notas del resto (las zonas).
export function datosPersonalizacion(personalizacion) {
  if (!personalizacion) return null
  if (!Array.isArray(personalizacion)) return personalizacion
  const datos = { zonas: [], tecnica: '', fecha: '', notas: '' }
  personalizacion.forEach((linea) => {
    if (linea.startsWith('Técnica: ')) datos.tecnica = linea.slice(9)
    else if (linea.startsWith('Entrega deseada: ')) datos.fecha = linea.slice(17)
    else if (linea.startsWith('Notas: ')) datos.notas = linea.slice(7)
    else datos.zonas.push(linea)
  })
  return datos
}

// Id del diseño personalizado de una línea (los pedidos viejos lo tienen solo en la clave "…|p:id")
export const idDiseno = (item) => item.idPersonalizacion || item.clave?.split('|p:')[1] || ''

// Lo mismo, como lista de textos (para mostrar en el carrito)
export function textosPersonalizacion(personalizacion) {
  const p = datosPersonalizacion(personalizacion)
  if (!p) return []
  return [
    ...p.zonas,
    p.tecnica && `Técnica: ${p.tecnica}`,
    p.fecha && `Para el: ${p.fecha}`,
    p.notas && `Notas: ${p.notas}`,
  ].filter(Boolean)
}

const SEPARADOR = '━━━━━━━━━━━━━━'
// OJO: sin emojis "grandes" (👋 📎 💰…): WhatsApp para computador los muestra como "�"
// cuando llegan desde un enlace. Los símbolos de aquí (━ • ◦ ✔) sí se ven bien.

/* Arma el mensaje ordenado del pedido o la cotización.
   - items: líneas del carrito (las tallas de un mismo diseño se juntan en un bloque)
   - imagenes: { idPersonalizacion: { nombre, url } } de los PNG del diseño.
     Si la imagen se subió a internet (url), va su enlace; si no, el nombre del
     archivo que el cliente adjunta en el chat. */
export function mensajePedido(items, { imagenes = {} } = {}) {
  // Junta las líneas de un mismo diseño personalizado (una por talla)
  const grupos = []
  items.forEach((item) => {
    const llave = idDiseno(item) || item.clave
    let grupo = grupos.find((g) => g.llave === llave)
    if (!grupo) {
      grupo = { llave, items: [] }
      grupos.push(grupo)
    }
    grupo.items.push(item)
  })

  let unidadesTotales = 0
  let total = 0
  const bloques = grupos.map((grupo, i) => {
    const primero = grupo.items[0]
    const unidades = grupo.items.reduce((suma, item) => suma + item.cantidad, 0)
    const subtotal = grupo.items.reduce((suma, item) => suma + item.precio * item.cantidad, 0)
    unidadesTotales += unidades
    total += subtotal
    const tallas = grupo.items.filter((item) => item.talla && item.cantidad > 0)
    const p = datosPersonalizacion(primero.personalizacion)

    return [
      `*${i + 1}. ${primero.nombre}*${p ? ' (personalizado)' : ''}`,
      primero.color && `• Color: ${primero.color}`,
      tallas.length
        ? `• ${primero.nombreTalla || 'Talla'}: ${tallas.map((item) => `${item.talla} × ${item.cantidad}`).join('  ·  ')}`
        : `• Cantidad: ${unidades > 0 ? unidades : 'por definir'}`,
      p?.zonas.length && '• Diseño:',
      ...(p?.zonas || []).map((zona) => `    ◦ ${zona}`),
      p?.tecnica && `• Técnica: ${p.tecnica}`,
      p?.fecha && `• Lo necesito para el: ${p.fecha}`,
      p?.notas && `• Notas: ${p.notas}`,
      unidades > 0 && `• Valor: ${unidades} × ${formatearPrecio(primero.precio)} = *${formatearPrecio(subtotal)}*`,
      imagenes[grupo.llave]?.url
        ? `• Ver diseño: ${imagenes[grupo.llave].url}`
        : imagenes[grupo.llave] && `• Imagen del diseño: ${imagenes[grupo.llave].nombre}`,
    ]
      .filter(Boolean)
      .join('\n')
  })

  const cantidadImagenes = grupos.filter((g) => imagenes[g.llave]).length
  const todasConEnlace = cantidadImagenes > 0 && grupos.every((g) => !imagenes[g.llave] || imagenes[g.llave].url)
  const hayPersonalizados = grupos.some((g) => g.items[0].personalizacion)

  return [
    `¡Hola ${NEGOCIO.nombre}!`,
    grupos.length === 1 ? 'Quiero cotizar este producto:' : `Quiero cotizar estos ${grupos.length} productos:`,
    '',
    SEPARADOR,
    bloques.join(`\n${SEPARADOR}\n`),
    SEPARADOR,
    '',
    total > 0 && `*Total estimado: ${formatearPrecio(total)}* (${unidadesTotales} ${unidadesTotales === 1 ? 'unidad' : 'unidades'})`,
    total > 0 && '_El precio final me lo confirman por aquí._',
    total > 0 && '',
    todasConEnlace
      ? `✔ ${cantidadImagenes === 1 ? 'La imagen de mi diseño está en el enlace' : 'Las imágenes de mis diseños están en los enlaces'} "Ver diseño".`
      : cantidadImagenes > 0
      ? `✔ Te envío ${cantidadImagenes === 1 ? 'la imagen' : `las ${cantidadImagenes} imágenes`} del diseño por aquí.`
      : hayPersonalizados
        ? '✔ Te envío mi diseño por aquí.'
        : '¡Gracias!',
  ]
    .filter((linea) => linea !== false)
    .join('\n')
}
