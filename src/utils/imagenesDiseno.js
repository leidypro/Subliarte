import { NEGOCIO } from '../data/tienda.js'

/* =====================================================================
   IMÁGENES DEL DISEÑO (PNG)
   Convierte las maquetas del personalizador en una imagen PNG para que el
   cliente la adjunte en WhatsApp. Todo pasa en el navegador: nada se sube
   a internet (solo se descargan las fuentes de Google para el texto).
   ===================================================================== */

// Lee un archivo o una dirección "blob:" y la devuelve como texto "data:" (base64)
async function aDataURL(url) {
  const blob = await (await fetch(url)).blob()
  return new Promise((resolve) => {
    const lector = new FileReader()
    lector.onload = () => resolve(lector.result)
    lector.readAsDataURL(blob)
  })
}

/* Fuentes dentro del SVG.
   Un SVG convertido en imagen no puede cargar fuentes de internet: sin esto,
   el texto del cliente saldría en el PNG con una letra parecida a Arial.
   Se toman de Google Fonts (el mismo enlace de index.html) solo las letras
   que usa el texto (familia y grosor), en su versión "latin" (incluye tildes y ñ). */
const fuentesGuardadas = {} // "Poppins|700" → bloque @font-face listo (se pide una sola vez)

async function fuentesDelTexto(svg) {
  const enlace = document.querySelector('link[href*="fonts.googleapis.com/css"]')
  const usadas = new Set(
    [...svg.querySelectorAll('text')].map(
      (t) => `${(t.getAttribute('font-family') || '').split(',')[0].trim().replace(/['"]/g, '')}|${t.getAttribute('font-weight') || 400}`,
    ),
  )
  if (!enlace || usadas.size === 0) return ''
  try {
    const css = await (await fetch(enlace.href)).text()
    const bloques = [...css.matchAll(/\/\* latin \*\/\s*(@font-face\s*\{[^}]*\})/g)].map((m) => m[1])
    const partes = await Promise.all(
      bloques.map(async (bloque) => {
        const familia = bloque.match(/font-family:\s*'([^']+)'/)?.[1]
        const peso = bloque.match(/font-weight:\s*(\d+)/)?.[1]
        const clave = `${familia}|${peso}`
        if (!usadas.has(clave)) return ''
        if (!fuentesGuardadas[clave]) {
          const url = bloque.match(/url\(([^)]+)\)/)[1]
          fuentesGuardadas[clave] = bloque.replace(url, await aDataURL(url))
        }
        return fuentesGuardadas[clave]
      }),
    )
    return partes.join('\n')
  } catch {
    return '' // sin internet: el texto sale con la letra del sistema
  }
}

// Dibuja un <svg> de la página en un lienzo (canvas) del tamaño pedido.
// Las imágenes de adentro se copian como "data:" porque un SVG convertido
// en imagen no puede cargar archivos externos.
export async function svgALienzo(svg, tamano) {
  const copia = svg.cloneNode(true)
  copia.setAttribute('width', tamano)
  copia.setAttribute('height', tamano)
  for (const imagen of copia.querySelectorAll('image')) {
    imagen.setAttribute('href', await aDataURL(imagen.getAttribute('href')))
  }
  const fuentes = await fuentesDelTexto(copia)
  if (fuentes) {
    const estilo = document.createElementNS('http://www.w3.org/2000/svg', 'style')
    estilo.textContent = fuentes
    copia.prepend(estilo)
  }
  const texto = new XMLSerializer().serializeToString(copia)
  const url = URL.createObjectURL(new Blob([texto], { type: 'image/svg+xml' }))
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = reject
      i.src = url
    })
    const lienzo = document.createElement('canvas')
    lienzo.width = tamano
    lienzo.height = tamano
    lienzo.getContext('2d').drawImage(img, 0, 0, tamano, tamano)
    return lienzo
  } finally {
    URL.revokeObjectURL(url)
  }
}

// Arma la imagen final: encabezado con la marca y el producto, y las vistas
// (frente, espalda…) una al lado de la otra con su nombre debajo.
// vistas: [{ lienzo, nombre }]   →  devuelve un Blob PNG
export async function crearPNG({ vistas, titulo, detalle }) {
  const lado = 900
  const margen = 40
  const arriba = 150
  const abajo = 70
  const ancho = vistas.length * lado + (vistas.length + 1) * margen
  const alto = arriba + lado + abajo
  const lienzo = document.createElement('canvas')
  lienzo.width = ancho
  lienzo.height = alto
  const ctx = lienzo.getContext('2d')

  // Fondo blanco y una franja con los colores de la marca
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, ancho, alto)
  const franja = ctx.createLinearGradient(0, 0, ancho, 0)
  franja.addColorStop(0, '#E6007E')
  franja.addColorStop(0.5, '#00AEEF')
  franja.addColorStop(1, '#FFED00')
  ctx.fillStyle = franja
  ctx.fillRect(0, 0, ancho, 12)

  await document.fonts?.ready
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#B8006A'
  ctx.font = '700 30px Poppins, sans-serif'
  ctx.fillText(NEGOCIO.nombre, margen, 62)
  ctx.fillStyle = '#111111'
  ctx.font = '700 44px Poppins, sans-serif'
  ctx.fillText(titulo, margen, 118)
  if (detalle) {
    ctx.fillStyle = '#55565F'
    ctx.font = '600 28px Nunito, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(detalle, ancho - margen, 118)
    ctx.textAlign = 'left'
  }

  vistas.forEach((vista, i) => {
    const x = margen + i * (lado + margen)
    ctx.fillStyle = '#F7F8FC'
    ctx.beginPath()
    if (ctx.roundRect) ctx.roundRect(x, arriba, lado, lado, 28)
    else ctx.rect(x, arriba, lado, lado)
    ctx.fill()
    ctx.drawImage(vista.lienzo, x, arriba, lado, lado)
    ctx.fillStyle = '#111111'
    ctx.font = '700 30px Nunito, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(vista.nombre, x + lado / 2, arriba + lado + 48)
    ctx.textAlign = 'left'
  })

  return new Promise((resolve) => lienzo.toBlob(resolve, 'image/png'))
}

// Descarga un archivo (Blob) con el nombre dado
export function descargar(blob, nombre) {
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

/* ---------- Enviar las imágenes JUNTO con el mensaje ----------
   Un enlace de WhatsApp (wa.me) solo puede llevar texto. Para mandar las
   imágenes de una vez se usa el menú "Compartir" del celular (Web Share):
   el cliente toca WhatsApp, elige el chat de SUBLIARTE y se envían las
   imágenes con el mensaje. En el computador no hay ese menú con WhatsApp,
   así que allá las imágenes se descargan para adjuntarlas. */

// Convierte { blob, nombre } en un archivo que se puede compartir
const aArchivo = (imagen) => new File([imagen.blob], imagen.nombre, { type: 'image/png' })

// Todos los archivos de un diseño: la maqueta y las imágenes originales del cliente
const archivosDe = (imagen) => [
  aArchivo(imagen),
  ...(imagen.originales || []).map((o) => new File([o.blob], o.nombre, { type: o.blob.type })),
]

// ¿La página está abierta dentro de Instagram, Facebook, Messenger o TikTok?
// Esos navegadores internos suelen bloquear el menú "Compartir" con archivos y las pestañas nuevas.
export function navegadorDeApp() {
  const agente = navigator.userAgent || ''
  if (/Instagram/i.test(agente)) return 'Instagram'
  if (/FBAN|FBAV|FB_IAB|FBIOS|Messenger/i.test(agente)) return 'Facebook'
  if (/TikTok|musical_ly|BytedanceWebview/i.test(agente)) return 'TikTok'
  return ''
}

/* Revisa el fondo de una imagen ya cargada (<img>): la dibuja pequeña y mira
   si tiene partes transparentes y si su borde es casi todo blanco.
   Sirve para avisar que en una prenda oscura se imprimiría un recuadro blanco. */
export function tieneFondoBlanco(imagen) {
  try {
    const lado = 64
    const lienzo = document.createElement('canvas')
    lienzo.width = lienzo.height = lado
    const ctx = lienzo.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(imagen, 0, 0, lado, lado)
    const { data } = ctx.getImageData(0, 0, lado, lado)
    let borde = 0
    let blancos = 0
    for (let y = 0; y < lado; y++) {
      for (let x = 0; x < lado; x++) {
        const i = (y * lado + x) * 4
        if (data[i + 3] < 250) return false // tiene transparencia: no hay fondo que se imprima
        const enBorde = x < 2 || y < 2 || x >= lado - 2 || y >= lado - 2
        if (!enBorde) continue
        borde++
        if (data[i] > 235 && data[i + 1] > 235 && data[i + 2] > 235) blancos++
      }
    }
    return blancos / borde > 0.6
  } catch {
    return false
  }
}

// Archivos que se pueden compartir desde el celular (lista vacía si no se puede).
// Si el teléfono no acepta los originales, se comparten al menos las maquetas.
export function archivosParaCompartir(imagenes) {
  const todos = imagenes.flatMap(archivosDe)
  if (sePuedeCompartir(todos)) return todos
  const maquetas = imagenes.map(aArchivo)
  return sePuedeCompartir(maquetas) ? maquetas : []
}

// ¿Es un celular o una tableta? (pantalla táctil o el navegador dice que es móvil;
// el iPad se presenta como Mac, pero con pantalla táctil)
export function esCelular() {
  const agente = navigator.userAgent || ''
  return Boolean(
    navigator.userAgentData?.mobile ||
      /Android|iPhone|iPad|iPod/i.test(agente) ||
      (/Macintosh/.test(agente) && navigator.maxTouchPoints > 1) ||
      window.matchMedia?.('(pointer: coarse)').matches,
  )
}

// ¿Este equipo puede compartir estas imágenes con otras apps? (celulares y tabletas)
function sePuedeCompartir(archivos) {
  try {
    return archivos.length > 0 && esCelular() && Boolean(navigator.canShare?.({ files: archivos }))
  } catch {
    return false
  }
}

// Abre el menú "Compartir" con las imágenes y el mensaje.
// El mensaje también se copia, por si la app lo deja por fuera (se pega en el chat).
// Debe llamarse directo desde el clic (sin esperar nada antes).
// Devuelve: 'compartido', 'cancelado' o 'error'.
export function compartir(archivos, mensaje) {
  navigator.clipboard?.writeText(mensaje).catch(() => {})
  return navigator
    .share({ files: archivos, text: mensaje })
    .then(() => 'compartido')
    .catch((error) => (error.name === 'AbortError' ? 'cancelado' : 'error'))
}
