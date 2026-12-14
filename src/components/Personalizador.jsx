import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PERSONALIZADOR, PRODUCTOS } from '../data/tienda.js'
import { useCarrito } from '../context/CarritoContext.jsx'
import { useDialogo } from '../hooks/useDialogo.js'
import { formatearPrecio } from '../utils/formato.js'
import { enlaceWhatsApp, mensajePedido } from '../utils/whatsapp.js'
import {
  archivosParaCompartir,
  compartir,
  crearPNG,
  esCelular,
  svgALienzo,
  navegadorDeApp,
  tieneFondoBlanco,
} from '../utils/imagenesDiseno.js'
import AvisoNavegadorApp from './AvisoNavegadorApp.jsx'
import { abrirPestanaEspera, subidaActiva, subirDiseno } from '../utils/subirImagen.js'
import EnviarDiseno from './EnviarDiseno.jsx'
import RecortarImagen from './RecortarImagen.jsx'
import { FORMAS, NOMBRES_VISTAS } from './formasProductos.js'
import Maqueta, {
  ajusteDe,
  colorLetra as colorLetraDe,
  ESCALA_MINIMA,
  esOscuro,
  fondoZona,
  letraDe,
  nuevoAjuste,
  prepararFoto,
  proporcionDe,
  tamanoDe,
  tieneDiseno,
} from './Maqueta.jsx'
import Pocillo3D, { cargarFotoPocillo, crearTextura, dibujarPocillo } from './Pocillo3D.jsx'
import Icono from './Icono.jsx'
import './Personalizador.css'

/* =====================================================================
   PERSONALIZADOR ("Diseña tu producto")
   El cliente arma su producto paso a paso y lo ve al instante:
   1. Producto y color   2. Diseño por zona (frente, espalda, mangas…)
   3. Técnica            4. Cantidades por talla   5. Detalles del pedido
   Se usa en dos lugares:
   - Dentro de la sección "Diseña tu producto" (PruebaDiseno.jsx).
   - En una ventana que se abre desde "Personalizar" en cada producto
     (VentanaPersonalizador, más abajo).
   Las imágenes NUNCA salen del navegador: se muestran con
   URL.createObjectURL y se liberan con URL.revokeObjectURL.
   Al agregar o cotizar se crea un PNG con la maqueta (frente, espalda…)
   para que el cliente lo adjunte en WhatsApp.
   El dibujo está en Maqueta.jsx (SVG) y el pocillo en 3D en Pocillo3D.jsx.
   ===================================================================== */

const { tamanos: TAMANOS, tecnicas: TECNICAS, ubicaciones: UBICACIONES, letras: LETRAS, coloresTexto: COLORES_TEXTO } =
  PERSONALIZADOR

// Productos que tienen dibujo (camisetas, buzos, pocillos, gorras y bolsos)
export const PRODUCTOS_PERSONALIZABLES = PRODUCTOS.filter((p) => FORMAS[p.categoria])
export const sePuedePersonalizar = (producto) => Boolean(FORMAS[producto.categoria])

// Si el producto tiene foto realista con zonas propias (ej. las mangas en otro lugar),
// se usa la forma con esas zonas movidas; si no, la forma tal cual
function formaCon(forma, fotos) {
  if (!fotos?.zonas) return forma
  const zonas = { ...forma.zonas }
  for (const [z, area] of Object.entries(fotos.zonas)) if (zonas[z]) zonas[z] = { ...zonas[z], area }
  return { ...forma, zonas }
}

// Fecha de hoy en formato AAAA-MM-DD (hora de Colombia del navegador), para el calendario
function hoyISO() {
  const hoy = new Date()
  hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset())
  return hoy.toISOString().slice(0, 10)
}

// "2026-12-20" → "20/12/2026"
const fechaLegible = (iso) => iso.split('-').reverse().join('/')

// Diseño vacío de una zona. colorTexto '' = automático (blanco o negro según la prenda)
// Cuánto se mueve el diseño con cada toque de las flechas (parte del área: 4 %)
const PASO_MOVER = 0.04
const DISENO_NUEVO = { modo: 'imagen', imagen: null, texto: '', letra: LETRAS[0].id, colorTexto: '', tamano: 'carta', ubicacion: 'centro' }


export default function Personalizador({ productoInicial, enVentana = false, alTerminar }) {
  const id = useId()
  const { agregar, guardarImagen } = useCarrito()

  const [producto, setProducto] = useState(productoInicial || PRODUCTOS_PERSONALIZABLES[0])
  const [color, setColor] = useState(producto.colores?.[0])
  const [vista, setVista] = useState('frente')
  const [zonaId, setZonaId] = useState('frente')
  const [disenos, setDisenos] = useState({}) // { frente: {...}, espalda: {...} }
  const [tecnica, setTecnica] = useState(FORMAS[producto.categoria].tecnicas[0])
  const [cantidades, setCantidades] = useState({}) // { S: 2, M: 1 }  o  { unica: 3 }
  const [fecha, setFecha] = useState('')
  const [notas, setNotas] = useState('')
  const [error, setError] = useState(null) // { donde: 'diseno' | 'cantidad', texto }
  const [arrastrando, setArrastrando] = useState(false)
  const [recortando, setRecortando] = useState(false) // ventana para recortar la imagen de la zona

  const refDiseno = useRef(null)
  const refCantidades = useRef(null)
  const refsExportar = useRef({}) // los SVG escondidos que se convierten en PNG
  const [procesando, setProcesando] = useState(false)
  // PNG del diseño actual, listo de antemano: así "Cotizar" puede compartirlo al instante
  // (el menú "Compartir" del celular solo se abre directo desde el clic). { id, blob, nombre }
  const [png, setPng] = useState(null)
  const refCrearImagen = useRef(null)
  const [envio, setEnvio] = useState(null) // { imagenes, enlace } para la guía "Último paso"

  // Al cerrar o salir de la página se liberan todas las imágenes de la memoria
  const refDisenos = useRef(disenos)
  refDisenos.current = disenos
  useEffect(
    () => () => Object.values(refDisenos.current).forEach((d) => d.imagen && URL.revokeObjectURL(d.imagen.url)),
    [],
  )

  // Cada vez que cambia el diseño, se rehace el PNG (medio segundo después de dejar de editar)
  useEffect(() => {
    setPng(null)
    const temporizador = setTimeout(() => {
      const crear = refCrearImagen.current
      if (!crear) return
      const id = Date.now().toString(36)
      crear(id)
        .then((imagen) => setPng({ id, ...imagen }))
        .catch(() => {}) // si falla, se intenta de nuevo al agregar o cotizar
    }, 500)
    return () => clearTimeout(temporizador)
  }, [disenos, color, producto, tecnica])

  if (!producto) return null
  const forma = formaCon(FORMAS[producto.categoria], producto.fotosMaqueta)
  const zona = forma.zonas[zonaId] || forma.zonas.frente
  const diseno = disenos[zonaId] || DISENO_NUEVO
  const fondo = color?.hex || '#FFFFFF'
  const colorLetra = (z, d) => colorLetraDe(z, d, fondo)

  const tieneTallas = producto.tallas?.length > 0
  const nombreTalla = producto.nombreTalla || 'Talla'
  const unidades = tieneTallas
    ? producto.tallas.reduce((suma, t) => suma + (cantidades[t] || 0), 0)
    : (cantidades.unica ?? 1)
  const zonasConDiseno = Object.keys(forma.zonas).filter((z) => tieneDiseno(disenos[z]))
  const tecnicaElegida = TECNICAS.find((t) => t.id === tecnica)
  // Aviso: la sublimación no sirve en prendas oscuras
  const avisoTecnica = tecnicaElegida?.soloClaras && forma.tecnicas.includes('dtf') && esOscuro(fondo)

  // ---------- Cambios ----------
  const cambiarDiseno = (cambios) => {
    setDisenos((prev) => {
      const actual = prev[zonaId] || DISENO_NUEVO
      // Si cambia el tamaño, la ubicación o la imagen, el diseño vuelve a su lugar normal (conserva su escala)
      const reubicar = 'tamano' in cambios || 'ubicacion' in cambios || 'imagen' in cambios
      const ajuste = reubicar ? { ...ajusteDe(actual), x: 0, y: 0 } : actual.ajuste
      return { ...prev, [zonaId]: { ...actual, ...cambios, ajuste } }
    })
    setError(null)
  }

  // Ajuste manual: cambia el tamaño o la posición del diseño de una zona (sin salirse del área)
  const ajustarDiseno = (z, calcular) => {
    setDisenos((prev) => {
      const d = prev[z]
      if (!d) return prev
      return { ...prev, [z]: { ...d, ajuste: nuevoAjuste(forma.zonas[z], d, calcular(ajusteDe(d))) } }
    })
  }
  const moverDiseno = (z, x, y) => ajustarDiseno(z, (a) => ({ x: a.x + x, y: a.y + y }))

  // ¿El diseño se puede mover en esa dirección? (si ya toca el borde o llena todo el ancho, no)
  const puedeMover = (z, x, y) => {
    const d = disenos[z]
    if (!tieneDiseno(d)) return false
    const a = ajusteDe(d)
    const n = nuevoAjuste(forma.zonas[z], d, { x: a.x + x, y: a.y + y })
    return Math.abs(n.x - a.x) > 0.0001 || Math.abs(n.y - a.y) > 0.0001
  }

  const quitarDiseno = (z) => {
    const d = disenos[z]
    if (d?.imagen) URL.revokeObjectURL(d.imagen.url)
    setDisenos(({ [z]: _quitado, ...resto }) => resto)
  }

  const elegirProducto = (p) => {
    const nuevaForma = FORMAS[p.categoria]
    // Se conservan los diseños de las zonas que el nuevo producto también tiene
    Object.entries(disenos).forEach(([z, d]) => {
      if (!nuevaForma.zonas[z] && d.imagen) URL.revokeObjectURL(d.imagen.url)
    })
    setDisenos((prev) => Object.fromEntries(Object.entries(prev).filter(([z]) => nuevaForma.zonas[z])))
    setProducto(p)
    setColor(p.colores?.[0])
    setVista('frente')
    setZonaId('frente')
    if (!nuevaForma.tecnicas.includes(tecnica)) setTecnica(nuevaForma.tecnicas[0])
    setCantidades({})
    setError(null)
  }

  const elegirZona = (z) => {
    setZonaId(z)
    setVista(forma.zonas[z].vista) // muestra el lado donde queda esa zona
    setError(null)
  }

  const elegirVista = (v) => {
    setVista(v)
    // Si la zona elegida no está en ese lado, se elige la primera que sí esté
    if (zona.vista !== v) setZonaId(Object.keys(forma.zonas).find((z) => forma.zonas[z].vista === v))
  }

  // Revisa el archivo y lo muestra (sin subirlo a ningún lado).
  // recorte: { base, corte } cuando el archivo es un recorte de la imagen original "base"
  const cargarArchivo = async (archivo, recorte = {}) => {
    if (!archivo) return
    if (!archivo.type.startsWith('image/')) {
      setError({ donde: 'diseno', texto: 'Ese archivo no es una imagen. Usa una foto o logo en JPG o PNG.' })
      return
    }
    if (!recorte.base && archivo.size > PERSONALIZADOR.pesoMaximoMB * 1024 * 1024) {
      setError({ donde: 'diseno', texto: `La imagen pesa más de ${PERSONALIZADOR.pesoMaximoMB} MB. Prueba con una más liviana.` })
      return
    }
    const url = URL.createObjectURL(archivo)
    // Mide la imagen (ancho y alto en píxeles) para revisar su calidad
    const medida = new Image()
    medida.src = url
    try {
      await medida.decode()
    } catch {
      // El navegador no la puede abrir (por ejemplo, fotos HEIC de iPhone en un computador)
      URL.revokeObjectURL(url)
      setError({
        donde: 'diseno',
        texto: 'No pudimos abrir esa imagen. Si es una foto de iPhone (HEIC), guárdala o envíatela como JPG y vuelve a subirla.',
      })
      return
    }
    if (diseno.imagen) URL.revokeObjectURL(diseno.imagen.url)
    // "archivo" es el original del cliente: se envía tal cual, con su calidad completa, para imprimir
    cambiarDiseno({
      modo: 'imagen',
      imagen: {
        url,
        nombre: archivo.name,
        archivo,
        ancho: medida.naturalWidth,
        alto: medida.naturalHeight,
        fondoBlanco: tieneFondoBlanco(medida), // para avisar en prendas oscuras
        ...recorte, // base: imagen original sin recortar; corte: parte elegida (para volver a recortar)
      },
    })
  }

  // Recorte listo (RecortarImagen.jsx): se usa la parte elegida, o la original si eligió toda la imagen.
  // El recorte se hace siempre sobre la original, así se puede cambiar o quitar después.
  const aplicarRecorte = ({ archivo, corte }) => {
    setRecortando(false)
    const base = diseno.imagen.base || diseno.imagen.archivo
    cargarArchivo(archivo || base, archivo ? { base, corte } : {})
  }

  /* Calidad de la imagen de una zona al estamparla en su tamaño real.
     La imagen se ajusta dentro del área (sin recortarse), así que sus puntos
     por pulgada (ppp) dependen del lado que más se estira.
     Devuelve null si no hay imagen o no se conoce su medida. */
  const calidadDe = (z) => {
    const d = disenos[z]
    const zn = forma.zonas[z]
    if (d?.modo !== 'imagen' || !d.imagen.ancho) return null
    const medida = medidaDe(z)
    if (!medida) return null
    const { ancho, alto } = d.imagen
    const ppp = 2.54 * Math.max(ancho / medida.ancho, alto / medida.alto)
    const falta = PERSONALIZADOR.pppMinimo / ppp // cuántas veces más grande debería ser
    return {
      baja: ppp < PERSONALIZADOR.pppMinimo,
      ancho,
      alto,
      minimo: `${Math.ceil(ancho * falta)} × ${Math.ceil(alto * falta)} px`,
      donde: `el tamaño en que va (unos ${medida.texto})`,
      // Se puede sugerir hacerla más pequeña si todavía se puede
      hayMenor: ajusteDe(d).escala > ESCALA_MINIMA || (Boolean(medida.tamano) && TAMANOS.indexOf(medida.tamano) > 0),
    }
  }

  /* Medida real aproximada del diseño estampado, en cm: la del marco (tamaño elegido
     o la zona) por la parte que ocupa el diseño (ajuste manual y forma de la imagen). */
  const medidaDe = (z) => {
    const d = disenos[z]
    const zn = forma.zonas[z]
    if (!tieneDiseno(d)) return null
    const tamano = zn.conTamano ? TAMANOS.find((t) => t.id === tamanoDe(d)) : null
    const cm = tamano?.cm || zn.cm
    if (!cm) return null
    // El marco en cm por la escala, con la forma de la imagen o del texto (entra completo, sin deformarse)
    const escala = ajusteDe(d).escala
    let ancho = cm.ancho * escala
    let alto = cm.alto * escala
    const proporcion = proporcionDe(d) // forma de la imagen o del texto escrito
    if (proporcion) {
      if (ancho / alto > proporcion) ancho = alto * proporcion
      else alto = ancho / proporcion
    }
    return { ancho, alto, tamano, texto: `${Math.round(ancho)} × ${Math.round(alto)} cm` }
  }

  const cambiarCantidad = (clave, valor) => {
    const minimo = tieneTallas ? 0 : 1
    const numero = Math.min(999, Math.max(minimo, Math.round(Number(valor) || 0)))
    setCantidades((prev) => ({ ...prev, [clave]: numero }))
    if (error?.donde === 'cantidad') setError(null)
  }

  // ---------- Resumen (sirve para el carrito y para WhatsApp) ----------
  const calidadZona = calidadDe(zonaId) // calidad de la imagen de la zona que se está editando
  const medidaZona = medidaDe(zonaId) // medida real aproximada del diseño de esa zona
  const ajusteDiseno = ajusteDe(diseno)

  // ¿Imagen con fondo blanco sobre una prenda oscura? (se imprimiría un recuadro blanco)
  const fondoBlancoEnOscuro = (z) => disenos[z]?.modo === 'imagen' && disenos[z].imagen.fondoBlanco && esOscuro(fondoZona(forma.zonas[z], fondo))

  const describirZona = (z) => {
    const zn = forma.zonas[z]
    const d = disenos[z]
    const partes = []
    if (zn.conUbicacion) partes.push(UBICACIONES.find((u) => u.id === d.ubicacion).nombre.toLowerCase())
    if (zn.conTamano) partes.push(`tamaño ${TAMANOS.find((t) => t.id === tamanoDe(d)).nombre.toLowerCase()}`)
    // Medida real con el ajuste manual y si el cliente lo movió (la posición se ve en la imagen)
    const medidaReal = medidaDe(z)
    const ajuste = ajusteDe(d)
    if (medidaReal) partes.push(`unos ${medidaReal.texto}`)
    if (ajuste.x || ajuste.y) partes.push('posición ajustada, ver imagen')
    const calidad = calidadDe(z)
    const notas = [
      calidad && `${calidad.ancho} × ${calidad.alto} px`,
      calidad?.baja && 'baja calidad para este tamaño',
      fondoBlancoEnOscuro(z) && 'tiene fondo blanco',
    ].filter(Boolean)
    const medida = notas.length ? ` (${notas.join(', ')})` : ''
    const que =
      d.modo === 'imagen'
        ? `imagen "${d.imagen.nombre}"${medida}`
        : `texto "${d.texto.trim()}" (letra ${letraDe(d).nombre.toLowerCase()}, color ${colorLetra(zn, d).nombre.toLowerCase()})`
    return `${zn.nombre}${partes.length ? ` (${partes.join(', ')})` : ''}: ${que}`
  }

  // Lo que se guarda en el carrito y sale en el mensaje
  const personalizacion = {
    zonas: zonasConDiseno.map(describirZona),
    tecnica: tecnicaElegida.nombre,
    fecha: fecha ? fechaLegible(fecha) : '',
    notas: notas.trim(),
  }

  // Las líneas que tendría en el carrito (una por talla con unidades)
  const lineasPedido = (idPersonalizacion) => {
    const base = {
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      nombreTalla: producto.nombreTalla,
      color: color?.nombre || '',
      personalizacion,
      idPersonalizacion,
    }
    if (!tieneTallas) return [{ ...base, talla: '', cantidad: unidades }]
    const conUnidades = producto.tallas.filter((t) => cantidades[t] > 0)
    // Para cotizar sin cantidades todavía: una sola línea "por definir"
    if (conUnidades.length === 0) return [{ ...base, talla: '', cantidad: 0 }]
    return conUnidades.map((t) => ({ ...base, talla: t, cantidad: cantidades[t] }))
  }

  // ---------- PNG con la maqueta (frente, espalda…) ----------
  const vistasConDiseno = Object.keys(forma.vistas).filter((v) =>
    zonasConDiseno.some((z) => forma.zonas[z].vista === v),
  )
  const crearImagen = async (idPersonalizacion) => {
    const vistas = []
    if (forma.en3d) {
      // Pocillo: se dibuja de frente en un lienzo grande
      const lienzo = document.createElement('canvas')
      lienzo.width = lienzo.height = 900
      const luz = await cargarFotoPocillo(fondo)
      dibujarPocillo(lienzo, await crearTextura(fondo, disenos.frente, forma.zonas.frente), fondo, 0, luz)
      vistas.push({ lienzo, nombre: 'Frente' })
    } else {
      // Si la foto de la camiseta todavía se está pintando del color, se espera (y un momento
      // más para que la página la ponga en el dibujo) antes de convertirlo en imagen
      const fotos = producto.fotosMaqueta
      if (fotos) {
        await Promise.all(vistasConDiseno.map((v) => fotos[v] && prepararFoto(fotos[v].imagen, fondo)))
        await new Promise((r) => setTimeout(r, 50))
      }
      for (const v of vistasConDiseno) {
        vistas.push({ lienzo: await svgALienzo(refsExportar.current[v], 900), nombre: NOMBRES_VISTAS[v] || v })
      }
    }
    const blob = await crearPNG({
      vistas,
      titulo: producto.nombre,
      detalle: [color?.nombre, tecnicaElegida.nombre].filter(Boolean).join(' · '),
    })
    // Archivos originales del cliente (uno por zona con imagen), sin cambios
    const originales = zonasConDiseno
      .filter((z) => disenos[z].modo === 'imagen' && disenos[z].imagen.archivo)
      .map((z) => ({
        zona: forma.zonas[z].nombre,
        blob: disenos[z].imagen.archivo,
        nombre: `original-${z}-${disenos[z].imagen.nombre}`,
      }))
    return { blob, nombre: `subliarte-${producto.id}-${idPersonalizacion}.png`, originales }
  }

  refCrearImagen.current = zonasConDiseno.length > 0 ? crearImagen : null

  // ---------- Validar, agregar y cotizar ----------
  const validar = (conCantidad) => {
    if (zonasConDiseno.length === 0) {
      setError({ donde: 'diseno', texto: 'Agrega tu diseño (una imagen o un texto) en al menos una zona.' })
      refDiseno.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      refDiseno.current?.querySelector('input')?.focus({ preventScroll: true })
      return false
    }
    if (conCantidad && unidades === 0) {
      setError({ donde: 'cantidad', texto: `Indica cuántas unidades quieres de cada ${nombreTalla.toLowerCase()}.` })
      refCantidades.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      refCantidades.current?.querySelector('input')?.focus({ preventScroll: true })
      return false
    }
    return true
  }

  // El PNG listo o, si todavía no está, uno nuevo
  const imagenActual = async () => {
    if (png) return png
    const id = Date.now().toString(36)
    return { id, ...(await crearImagen(id)) }
  }

  const alAgregar = async () => {
    if (!validar(true) || procesando) return
    setProcesando(true)
    let idPersonalizacion = Date.now().toString(36)
    try {
      const imagen = await imagenActual()
      // Mismo id para todas las tallas de este diseño (así no se mezcla con otros)
      idPersonalizacion = imagen.id
      const { id: _id, ...paraGuardar } = imagen
      guardarImagen(idPersonalizacion, paraGuardar)
      // Se sube a internet sin esperar: así, al cotizar desde el carrito, los enlaces ya están listos
      if (subidaActiva) {
        subirDiseno(paraGuardar)
          .then((subido) => guardarImagen(idPersonalizacion, subido))
          .catch(() => {})
      }
    } catch {
      // Si el PNG no se pudo crear, el pedido igual se agrega (el cliente envía su diseño por el chat)
    }
    lineasPedido(idPersonalizacion).forEach((linea) =>
      agregar(producto, linea.talla, linea.color, { cantidad: linea.cantidad, personalizacion, idPersonalizacion }),
    )
    setProcesando(false)
    alTerminar?.()
  }

  // Cotizar solo este diseño
  const alCotizar = async () => {
    if (!validar(false) || procesando) return

    // Celular sin subida configurada: imágenes + mensaje de una vez (menú "Compartir")
    if (png && !subidaActiva) {
      const archivos = archivosParaCompartir([png])
      if (archivos.length > 0) {
        const mensaje = mensajePedido(lineasPedido(png.id), { imagenes: { [png.id]: png } })
        const resultado = await compartir(archivos, mensaje)
        if (resultado !== 'error') return
      }
    }

    // Con la subida configurada, la imagen se sube y su enlace va en el mensaje: se abre
    // directo el chat de SUBLIARTE (celular y computador). En el computador la pestaña se
    // abre ya (dentro del clic) para que el navegador no la bloquee; en el celular,
    // WhatsApp se abre desde esta misma página.
    const pestana = subidaActiva && !esCelular() ? abrirPestanaEspera() : null
    setProcesando(true)
    try {
      const imagen = await imagenActual()
      const lineas = lineasPedido(imagen.id)
      try {
        if (!subidaActiva) throw new Error('Sin subida')
        const subido = await subirDiseno(imagen)
        const enlace = enlaceWhatsApp(mensajePedido(lineas, { imagenes: { [imagen.id]: subido } }))
        if (pestana) pestana.location.href = enlace
        else window.location.href = enlace
      } catch {
        pestana?.close()
        // Si no se pudo subir: en el celular, menú "Compartir"
        const archivos = archivosParaCompartir([imagen])
        const resultado = archivos.length > 0 ? await compartir(archivos, mensajePedido(lineas, { imagenes: { [imagen.id]: imagen } })) : 'error'
        // Si tampoco: guía para copiar la imagen, abrir el chat y pegarla
        if (resultado === 'error') {
          setEnvio({ imagenes: [imagen, ...imagen.originales], enlace: enlaceWhatsApp(mensajePedido(lineas, { imagenes: { [imagen.id]: imagen } })) })
        }
      }
    } catch {
      // Sin imagen: se abre el chat solo con el mensaje
      const enlace = enlaceWhatsApp(mensajePedido(lineasPedido(Date.now().toString(36))))
      if (pestana) pestana.location.href = enlace
      else window.open(enlace, '_blank', 'noopener')
    }
    setProcesando(false)
  }

  // ---------- Vista previa ----------
  const nombresVistas = forma.en3d ? [] : Object.keys(forma.vistas)
  const zonasDeLaVista = Object.entries(forma.zonas).filter(([, z]) => z.vista === vista)
  const descripcion = `Vista previa: ${producto.nombre.toLowerCase()}${color ? ` color ${color.nombre.toLowerCase()}` : ''}, ${(
    NOMBRES_VISTAS[vista] || vista
  ).toLowerCase()}. ${
    zonasDeLaVista.filter(([z]) => tieneDiseno(disenos[z])).map(([z]) => describirZona(z)).join('. ') || 'Sin diseño todavía.'
  }`

  // ¿Celular o tableta? Ahí las imágenes se comparten junto con el mensaje
  // (dentro de Instagram o Facebook no se puede compartir: se usa el enlace o la guía)
  const esTactil = esCelular() && !navegadorDeApp()

  // Número de cada paso (el paso de producto solo sale fuera de la ventana)
  let paso = 0
  const siguientePaso = () => ++paso

  return (
    <div className={`perso ${enVentana ? 'perso--ventana' : ''}`}>
      {/* ================= Vista previa ================= */}
      <div className="perso__vista">
        {nombresVistas.length > 1 && (
          <div className="perso__lados" role="group" aria-label="Lado del producto">
            {nombresVistas.map((v) => (
              <button key={v} type="button" aria-pressed={vista === v} onClick={() => elegirVista(v)}>
                {NOMBRES_VISTAS[v] || v}
              </button>
            ))}
          </div>
        )}

        {forma.en3d ? (
          <Pocillo3D fondo={fondo} diseno={disenos.frente} zona={forma.zonas.frente} descripcion={descripcion} />
        ) : (
          <Maqueta
            forma={forma}
            fotos={producto.fotosMaqueta}
            vista={vista}
            fondo={fondo}
            disenos={disenos}
            idBase={id}
            zonaGuia={zona}
            descripcion={descripcion}
            alMover={moverDiseno}
            className="perso__svg"
            alErrorImagen={(z) => {
              quitarDiseno(z)
              setError({ donde: 'diseno', texto: 'No pudimos mostrar esa imagen. Prueba con una en JPG o PNG.' })
            }}
          />
        )}

        {/* Copias escondidas de cada lado con diseño, sin el marco punteado: se convierten en el PNG */}
        <div hidden>
          {!forma.en3d &&
            vistasConDiseno.map((v) => (
              <div key={v} ref={(el) => (refsExportar.current[v] = el?.firstChild)}>
                <Maqueta forma={forma} fotos={producto.fotosMaqueta} vista={v} fondo={fondo} disenos={disenos} idBase={`${id}-png-${v}`} />
              </div>
            ))}
        </div>
        <p className="perso__aviso">Vista previa aproximada. El resultado final lo confirmamos por WhatsApp.</p>
      </div>

      {/* ================= Opciones ================= */}
      <div className="perso__controles">
        {/* ---------- Producto y color ---------- */}
        {(!enVentana || producto.colores?.length > 1) && (
          <section className="perso__paso" aria-labelledby={`${id}-p-producto`}>
            <h3 id={`${id}-p-producto`} className="perso__titulo-paso">
              <span aria-hidden="true">{siguientePaso()}</span> {enVentana ? 'Color' : 'Producto y color'}
            </h3>

            {!enVentana && (
              <fieldset className="perso__grupo">
                <legend className="solo-lector">Producto</legend>
                <div className="perso__chips perso__chips--productos">
                  {PRODUCTOS_PERSONALIZABLES.map((p) => (
                    <label key={p.id} className="perso__chip">
                      <input type="radio" name={`${id}-producto`} checked={producto.id === p.id} onChange={() => elegirProducto(p)} />
                      <span className="perso__chip-caja">
                        <Icono nombre={FORMAS[p.categoria].icono} tamano={18} />
                        {p.nombre}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {producto.colores?.length > 1 && (
              <fieldset className="perso__grupo">
                <legend className="perso__etiqueta">
                  Color: <span className="perso__elegido">{color?.nombre}</span>
                </legend>
                <div className="producto__muestras">
                  {producto.colores.map((c) => (
                    <label key={c.nombre} className="muestra" title={c.nombre}>
                      <input type="radio" name={`${id}-color`} checked={color?.nombre === c.nombre} onChange={() => setColor(c)} />
                      <span className="muestra__circulo" style={{ backgroundColor: c.hex }} />
                      <span className="solo-lector">{c.nombre}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </section>
        )}

        {/* ---------- Diseño por zona ---------- */}
        <section className="perso__paso" aria-labelledby={`${id}-p-diseno`} ref={refDiseno}>
          <h3 id={`${id}-p-diseno`} className="perso__titulo-paso">
            <span aria-hidden="true">{siguientePaso()}</span> Tu diseño
          </h3>

          {Object.keys(forma.zonas).length > 1 && (
            <fieldset className="perso__grupo">
              <legend className="perso__etiqueta">
                Zona <span className="perso__ayuda">· puedes usar varias, por ejemplo frente y espalda</span>
              </legend>
              <div className="perso__chips perso__chips--zonas">
                {Object.entries(forma.zonas).map(([z, zn]) => (
                  <label key={z} className="perso__chip">
                    <input type="radio" name={`${id}-zona`} checked={zonaId === z} onChange={() => elegirZona(z)} />
                    <span className="perso__chip-caja">
                      {zn.nombre}
                      {tieneDiseno(disenos[z]) && (
                        <span className="perso__listo">
                          <Icono nombre="listo" tamano={14} />
                          <span className="solo-lector"> (con diseño)</span>
                        </span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="perso__editor">
            <fieldset className="perso__grupo">
              <legend className="solo-lector">Tipo de diseño para {zona.nombre.toLowerCase()}</legend>
              <div className="perso__pestanas">
                {[
                  { valor: 'imagen', texto: 'Subir imagen', icono: 'foto' },
                  { valor: 'texto', texto: 'Escribir texto', icono: 'magia' },
                ].map((m) => (
                  <label key={m.valor} className="perso__chip">
                    <input
                      type="radio"
                      name={`${id}-modo`}
                      checked={diseno.modo === m.valor}
                      onChange={() => cambiarDiseno({ modo: m.valor })}
                    />
                    <span className="perso__chip-caja">
                      <Icono nombre={m.icono} tamano={18} />
                      {m.texto}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {diseno.modo === 'imagen' ? (
              <>
                {/* Zona para tocar o arrastrar la imagen. El input real está dentro (accesible con teclado). */}
                <label
                  className={`perso__subir ${arrastrando ? 'perso__subir--encima' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setArrastrando(true)
                  }}
                  onDragLeave={() => setArrastrando(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setArrastrando(false)
                    cargarArchivo(e.dataTransfer.files[0])
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="perso__archivo"
                    onChange={(e) => {
                      cargarArchivo(e.target.files[0])
                      e.target.value = '' // permite volver a elegir la misma imagen
                    }}
                    aria-describedby={error?.donde === 'diseno' ? `${id}-error-diseno` : undefined}
                  />
                  <span className="perso__subir-icono" aria-hidden="true">
                    <Icono nombre={diseno.imagen ? 'listo' : 'foto'} tamano={24} />
                  </span>
                  <span className="perso__subir-texto">
                    {diseno.imagen ? (
                      <>
                        <strong>Cambiar imagen ({zona.nombre.toLowerCase()})</strong>
                        <span className="perso__archivo-nombre">{diseno.imagen.nombre}</span>
                      </>
                    ) : (
                      <>
                        <strong>Sube tu foto o logo ({zona.nombre.toLowerCase()})</strong>
                        <span>JPG o PNG (mejor con fondo transparente) · hasta {PERSONALIZADOR.pesoMaximoMB} MB</span>
                        {/* Parece un botón, pero es parte de la misma zona (el input de arriba hace el trabajo) */}
                        <span className="perso__subir-acciones" aria-hidden="true">
                          <span className="perso__subir-boton">
                            <Icono nombre="foto" tamano={16} /> Seleccionar archivo
                          </span>
                          <span className="perso__subir-o">o</span>
                          <span className="perso__subir-boton">Arrastra aquí tu diseño</span>
                        </span>
                        <span className="perso__subir-sello">
                          <Icono nombre="magia" tamano={14} /> Alta resolución recomendada
                        </span>
                      </>
                    )}
                  </span>
                </label>
                {diseno.imagen && (
                  <button type="button" className="perso__recortar" onClick={() => setRecortando(true)}>
                    <Icono nombre="recortar" tamano={18} />
                    {diseno.imagen.corte ? 'Cambiar recorte' : 'Recortar imagen'}
                  </button>
                )}
                {recortando && diseno.imagen && (
                  <RecortarImagen
                    archivo={diseno.imagen.base || diseno.imagen.archivo}
                    corte={diseno.imagen.corte}
                    alAplicar={aplicarRecorte}
                    alCerrar={() => setRecortando(false)}
                  />
                )}
                {/* Aviso si la imagen es pequeña para el tamaño elegido (no impide pedir) */}
                <div role="status">
                  {calidadZona?.baja && (
                    <div className="perso__alerta">
                      <p>
                        Tu imagen ({calidadZona.ancho} × {calidadZona.alto} px) es pequeña para {calidadZona.donde} y puede
                        verse borrosa al estamparla. Para que quede nítida, súbela de al menos{' '}
                        <strong>{calidadZona.minimo}</strong>
                        {calidadZona.hayMenor ? ' o hazla más pequeña.' : '.'}
                      </p>
                    </div>
                  )}
                  {fondoBlancoEnOscuro(zonaId) && (
                    <div className="perso__alerta">
                      <p>
                        Tu imagen tiene <strong>fondo blanco</strong>: en una prenda de color {color.nombre.toLowerCase()} se imprimiría
                        un recuadro blanco alrededor del diseño. Si puedes, súbela en PNG sin fondo (transparente); si no,
                        escríbelo en las notas y lo revisamos contigo.
                      </p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="perso__texto">
                <label htmlFor={`${id}-texto`} className="perso__etiqueta">
                  Texto para {zona.nombre.toLowerCase()}
                </label>
                <input
                  id={`${id}-texto`}
                  type="text"
                  value={diseno.texto}
                  maxLength={zona.area.w < 60 ? 8 : 28}
                  placeholder={zona.area.w < 60 ? 'Ej: 10' : 'Ej: Feliz cumple, Ana'}
                  onChange={(e) => cambiarDiseno({ texto: e.target.value })}
                  aria-describedby={error?.donde === 'diseno' ? `${id}-error-diseno` : undefined}
                />

                <fieldset className="perso__grupo">
                  <legend className="perso__etiqueta">Tipo de letra</legend>
                  <div className="perso__chips perso__chips--tres">
                    {LETRAS.map((l) => (
                      <label key={l.id} className="perso__chip">
                        <input type="radio" name={`${id}-letra`} checked={diseno.letra === l.id} onChange={() => cambiarDiseno({ letra: l.id })} />
                        <span className="perso__chip-caja" style={{ fontFamily: l.familia, fontWeight: l.peso }}>
                          {l.nombre}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="perso__grupo">
                  <legend className="perso__etiqueta">
                    Color de la letra: <span className="perso__elegido">{colorLetra(zona, diseno).nombre}</span>
                  </legend>
                  <div className="producto__muestras">
                    {COLORES_TEXTO.map((c) => (
                      <label key={c.nombre} className="muestra" title={c.nombre}>
                        <input
                          type="radio"
                          name={`${id}-color-texto`}
                          checked={colorLetra(zona, diseno).nombre === c.nombre}
                          onChange={() => cambiarDiseno({ colorTexto: c.nombre })}
                        />
                        <span className="muestra__circulo" style={{ backgroundColor: c.hex }} />
                        <span className="solo-lector">{c.nombre}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            )}

            {/* Ubicación rápida (solo frente de camisetas y buzos) */}
            {zona.conUbicacion && (
              <fieldset className="perso__grupo">
                <legend className="perso__etiqueta">Ubicación</legend>
                <div className="perso__chips perso__chips--tres">
                  {UBICACIONES.map((u) => (
                    <label key={u.id} className="perso__chip">
                      <input
                        type="radio"
                        name={`${id}-ubicacion`}
                        checked={diseno.ubicacion === u.id}
                        onChange={() => cambiarDiseno({ ubicacion: u.id })}
                      />
                      <span className="perso__chip-caja">
                        {u.nombre}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {/* Tamaño del estampado */}
            {zona.conTamano && (
              <fieldset className="perso__grupo">
                <legend className="perso__etiqueta">Tamaño del estampado</legend>
                <div className="perso__tarjetas perso__tarjetas--tres">
                  {TAMANOS.map((t) => {
                    // En el pecho solo cabe el tamaño bolsillo: los otros se desactivan
                    const soloBolsillo = zona.conUbicacion && UBICACIONES.find((u) => u.id === diseno.ubicacion)?.bolsillo && t.id !== 'bolsillo'
                    return (
                      <label key={t.id} className="perso__tarjeta">
                        <input
                          type="radio"
                          name={`${id}-tamano`}
                          checked={tamanoDe(diseno) === t.id}
                          disabled={soloBolsillo}
                          onChange={() => cambiarDiseno({ tamano: t.id })}
                        />
                        <span className="perso__tarjeta-caja">
                          {/* Dibujito del tamaño: un cuadro más grande o más pequeño */}
                          <span className="perso__tamano-dibujo" aria-hidden="true">
                            <span style={{ width: `${t.escala * 100}%`, height: `${t.escala * 100}%` }} />
                          </span>
                          <strong>{t.nombre}</strong>
                          <small>{t.detalle}</small>
                        </span>
                      </label>
                    )
                  })}
                </div>
                {zona.conUbicacion && UBICACIONES.find((u) => u.id === diseno.ubicacion)?.bolsillo && (
                  <p className="perso__nota-campo">En el pecho el diseño va en tamaño bolsillo.</p>
                )}
              </fieldset>
            )}

            {/* Ajuste manual: tamaño (deslizador) y posición (flechas o arrastrando en la vista previa) */}
            {tieneDiseno(diseno) && (
              <fieldset className="perso__grupo">
                <legend className="perso__etiqueta">Ajustar tamaño y posición</legend>
                <div className="perso__ajuste">
                  <label className="perso__ajuste-tamano">
                    <span>Tamaño</span>
                    <input
                      type="range"
                      min={ESCALA_MINIMA * 100}
                      max="100"
                      step="5"
                      value={Math.round(ajusteDiseno.escala * 100)}
                      onChange={(e) => ajustarDiseno(zonaId, () => ({ escala: Number(e.target.value) / 100 }))}
                      aria-valuetext={`${Math.round(ajusteDiseno.escala * 100)} %${medidaZona ? `, unos ${medidaZona.texto}` : ''}`}
                    />
                    <output>{medidaZona ? medidaZona.texto : `${Math.round(ajusteDiseno.escala * 100)} %`}</output>
                  </label>
                  <div className="perso__flechas" role="group" aria-label="Mover el diseño">
                    {[
                      { icono: 'arriba', texto: 'Mover arriba', x: 0, y: -1 },
                      { icono: 'izquierda', texto: 'Mover a la izquierda', x: -1, y: 0 },
                      { icono: 'derecha', texto: 'Mover a la derecha', x: 1, y: 0 },
                      { icono: 'abajo', texto: 'Mover abajo', x: 0, y: 1 },
                    ].map((f) => {
                      const puede = puedeMover(zonaId, f.x * PASO_MOVER, f.y * PASO_MOVER)
                      return (
                      <button
                        key={f.icono}
                        type="button"
                        className={`perso__flecha perso__flecha--${f.icono}`}
                        // aria-disabled (y no disabled): el botón se ve apagado pero no pierde el foco del teclado
                        aria-disabled={!puede}
                        onClick={() => puede && moverDiseno(zonaId, f.x * PASO_MOVER, f.y * PASO_MOVER)}
                      >
                        <Icono nombre={f.icono} tamano={18} />
                        <span className="solo-lector">{f.texto}</span>
                      </button>
                      )
                    })}
                    <button
                      type="button"
                      className="perso__flecha perso__flecha--centro"
                      onClick={() => ajustarDiseno(zonaId, () => ({ escala: 1, x: 0, y: 0 }))}
                    >
                      Restablecer
                    </button>
                  </div>
                </div>
                <p className="perso__nota-campo">
                  {forma.en3d ? 'Usa las flechas para moverlo.' : 'También puedes arrastrar el diseño en la vista previa.'}
                  {/* Si llena todo el ancho, no hay espacio para moverlo de lado: se explica cómo hacerlo */}
                  {!puedeMover(zonaId, -PASO_MOVER, 0) && !puedeMover(zonaId, PASO_MOVER, 0) &&
                    ' Para moverlo de lado, primero hazlo más pequeño con «Tamaño».'}
                  {zona.conTamano && tamanoDe(diseno) !== TAMANOS[TAMANOS.length - 1].id && ' ¿Más grande? Elige un tamaño mayor arriba.'}
                </p>
              </fieldset>
            )}

            {tieneDiseno(disenos[zonaId]) && (
              <button type="button" className="perso__quitar" onClick={() => quitarDiseno(zonaId)}>
                <Icono nombre="basura" tamano={16} />
                Quitar diseño de {zona.nombre.toLowerCase()}
              </button>
            )}
          </div>

          {error?.donde === 'diseno' && (
            <p id={`${id}-error-diseno`} className="producto__error perso__error" role="alert">
              {error.texto}
            </p>
          )}
        </section>

        {/* ---------- Técnica ---------- */}
        <section className="perso__paso" aria-labelledby={`${id}-p-tecnica`}>
          <h3 id={`${id}-p-tecnica`} className="perso__titulo-paso">
            <span aria-hidden="true">{siguientePaso()}</span> Técnica de estampado
          </h3>
          {forma.tecnicas.length > 1 ? (
            <fieldset className="perso__grupo">
              <legend className="solo-lector">Técnica de estampado</legend>
              <div className="perso__tarjetas">
                {forma.tecnicas.map((tid) => {
                  const t = TECNICAS.find((x) => x.id === tid)
                  return (
                    <label key={t.id} className="perso__tarjeta perso__tarjeta--fila">
                      <input type="radio" name={`${id}-tecnica`} checked={tecnica === t.id} onChange={() => setTecnica(t.id)} />
                      <span className="perso__tarjeta-caja">
                        <strong>{t.nombre}</strong>
                        <small>{t.detalle}</small>
                      </span>
                    </label>
                  )
                })}
              </div>
              {avisoTecnica && (
                <div className="perso__alerta" role="status">
                  <p>
                    La sublimación no se ve en telas oscuras. Para el color <strong>{color.nombre.toLowerCase()}</strong> te
                    recomendamos DTF.
                  </p>
                  <button type="button" className="perso__alerta-boton" onClick={() => setTecnica('dtf')}>
                    Cambiar a DTF
                  </button>
                </div>
              )}
            </fieldset>
          ) : (
            <p className="perso__nota-campo perso__nota-campo--caja">
              Este producto se estampa con <strong>{tecnicaElegida.nombre.toLowerCase()}</strong>: colores vivos que no se
              borran con el uso.
            </p>
          )}
        </section>

        {/* ---------- Cantidades ---------- */}
        <section className="perso__paso" aria-labelledby={`${id}-p-cantidad`} ref={refCantidades}>
          <h3 id={`${id}-p-cantidad`} className="perso__titulo-paso">
            <span aria-hidden="true">{siguientePaso()}</span> {tieneTallas ? `Cantidad por ${nombreTalla.toLowerCase()}` : 'Cantidad'}
          </h3>
          <div className={`perso__cantidades ${error?.donde === 'cantidad' ? 'perso__cantidades--error' : ''}`}>
            {(tieneTallas ? producto.tallas : ['unica']).map((t) => {
              const valor = tieneTallas ? cantidades[t] || 0 : unidades
              const nombre = tieneTallas ? `${nombreTalla} ${t}` : 'Unidades'
              return (
                <div key={t} className={`perso__cantidad ${valor > 0 && tieneTallas ? 'perso__cantidad--activa' : ''}`}>
                  <label htmlFor={`${id}-cant-${t}`} className="perso__cantidad-nombre">
                    {tieneTallas ? t : 'Unidades'}
                  </label>
                  <div className="perso__stepper">
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(t, valor - 1)}
                      disabled={valor <= (tieneTallas ? 0 : 1)}
                      aria-label={`Quitar una (${nombre})`}
                    >
                      <Icono nombre="menos" tamano={16} />
                    </button>
                    <input
                      id={`${id}-cant-${t}`}
                      type="number"
                      inputMode="numeric"
                      min={tieneTallas ? 0 : 1}
                      max="999"
                      value={valor}
                      onChange={(e) => cambiarCantidad(t, e.target.value)}
                      onFocus={(e) => e.target.select()}
                      aria-label={tieneTallas ? `Cantidad ${nombre}` : undefined}
                      aria-describedby={error?.donde === 'cantidad' ? `${id}-error-cantidad` : undefined}
                    />
                    <button type="button" onClick={() => cambiarCantidad(t, valor + 1)} aria-label={`Agregar una (${nombre})`}>
                      <Icono nombre="mas" tamano={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          {error?.donde === 'cantidad' && (
            <p id={`${id}-error-cantidad`} className="producto__error perso__error" role="alert">
              {error.texto}
            </p>
          )}
        </section>

        {/* ---------- Detalles del pedido ---------- */}
        <section className="perso__paso" aria-labelledby={`${id}-p-detalles`}>
          <h3 id={`${id}-p-detalles`} className="perso__titulo-paso">
            <span aria-hidden="true">{siguientePaso()}</span> Detalles del pedido <span className="perso__opcional">(opcional)</span>
          </h3>
          <div className="perso__detalles">
            <div className="perso__campo">
              <label htmlFor={`${id}-fecha`} className="perso__etiqueta">
                ¿Para cuándo lo necesitas?
              </label>
              <input id={`${id}-fecha`} type="date" min={hoyISO()} value={fecha} onChange={(e) => setFecha(e.target.value)} />
            </div>
            <div className="perso__campo">
              <label htmlFor={`${id}-notas`} className="perso__etiqueta">
                Notas para el diseñador
              </label>
              <textarea
                id={`${id}-notas`}
                rows="3"
                maxLength={300}
                value={notas}
                placeholder={PERSONALIZADOR.ejemploNotas[producto.categoria] || PERSONALIZADOR.ejemploNotas.otro}
                onChange={(e) => setNotas(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* ---------- Resumen y botones ---------- */}
        <div className="perso__pie">
          <div className="perso__total">
            {/* Sin cantidades todavía se muestra el precio por unidad */}
            <div>
              <span className="perso__total-etiqueta">{unidades > 0 ? 'Total estimado' : 'Precio desde'}</span>
              <span className="perso__total-detalle">
                {unidades > 0
                  ? `${unidades} ${unidades === 1 ? 'unidad' : 'unidades'} × ${formatearPrecio(producto.precio)}`
                  : 'por unidad'}
              </span>
            </div>
            <strong aria-live="polite">{formatearPrecio(producto.precio * Math.max(unidades, 1))}</strong>
          </div>
          <div className="perso__acciones">
            <button type="button" className="boton boton--principal" onClick={alAgregar} aria-busy={procesando}>
              <Icono nombre="carrito" tamano={20} />
              Agregar al pedido
            </button>
            <button type="button" className="boton boton--whatsapp" onClick={alCotizar} aria-busy={procesando}>
              <Icono nombre="whatsapp" tamano={20} />
              {/* Un solo bloque de texto (en el celular se ve solo "Cotizar") */}
              <span>
                Cotizar<span className="perso__solo-grande"> por WhatsApp</span>
              </span>
            </button>
          </div>
          {envio && <EnviarDiseno imagenes={envio.imagenes} enlace={envio.enlace} alCerrar={() => setEnvio(null)} />}
          <p className="perso__nota">
            {subidaActiva
              ? 'Al cotizar, la imagen de tu diseño se guarda en línea y su enlace va en el mensaje de WhatsApp.'
              : esTactil
                ? 'Al cotizar, tu diseño se envía como imagen junto con el mensaje.'
                : 'Al cotizar te mostramos cómo enviar la imagen de tu diseño por WhatsApp.'}{' '}
            Las zonas extra pueden cambiar el precio. {PERSONALIZADOR.avisoPrivacidad}
          </p>
          <AvisoNavegadorApp />
        </div>
      </div>
    </div>
  )
}

/* Ventana a pantalla completa con el personalizador de un producto.
   Se abre desde el botón "Personalizar" en la ventana del producto. */
export function VentanaPersonalizador({ producto, alCerrar, alAgregado }) {
  const ref = useDialogo(true, alCerrar)
  const idTitulo = `perso-titulo-${producto.id}`

  return createPortal(
    <div className="ventana-perso" onClick={alCerrar}>
      <div
        ref={ref}
        className="ventana-perso__caja"
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ventana-perso__cabeza">
          <div>
            <p className="ventana-perso__antetitulo">Personaliza tu</p>
            <h2 id={idTitulo} className="ventana-perso__titulo">
              {producto.nombre}
            </h2>
          </div>
          <button type="button" className="ventana-perso__cerrar" onClick={alCerrar}>
            <Icono nombre="cerrar" />
            <span className="solo-lector">Cerrar</span>
          </button>
        </div>
        <Personalizador
          productoInicial={producto}
          enVentana
          alTerminar={() => {
            alAgregado?.()
            alCerrar()
          }}
        />
      </div>
    </div>,
    document.body,
  )
}
