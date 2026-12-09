import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { NEGOCIO, PERSONALIZADOR, PRODUCTOS } from '../data/tienda.js'
import { useCarrito } from '../context/CarritoContext.jsx'
import { useDialogo } from '../hooks/useDialogo.js'
import { formatearPrecio } from '../utils/formato.js'
import { enlaceWhatsApp } from '../utils/whatsapp.js'
import { FORMAS, NOMBRES_VISTAS } from './formasProductos.js'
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
   ===================================================================== */

const { tamanos: TAMANOS, tecnicas: TECNICAS, ubicaciones: UBICACIONES, letras: LETRAS, coloresTexto: COLORES_TEXTO } =
  PERSONALIZADOR

// Productos que tienen dibujo (camisetas, buzos, pocillos, gorras y bolsos)
export const PRODUCTOS_PERSONALIZABLES = PRODUCTOS.filter((p) => FORMAS[p.categoria])
export const sePuedePersonalizar = (producto) => Boolean(FORMAS[producto.categoria])

// ¿El color es oscuro? (para poner letra blanca o negra y avisar sobre la sublimación)
function esOscuro(hex) {
  const n = parseInt(hex.slice(1), 16)
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 140
}

// Parte un texto largo en dos líneas, cortando en el espacio más cercano a la mitad
function partirTexto(texto) {
  if (texto.length <= 12 || !texto.includes(' ')) return [texto]
  const mitad = texto.length / 2
  let corte = -1
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] === ' ' && (corte === -1 || Math.abs(i - mitad) < Math.abs(corte - mitad))) corte = i
  }
  return [texto.slice(0, corte), texto.slice(corte + 1)]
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
const DISENO_NUEVO = { modo: 'imagen', imagen: null, texto: '', letra: LETRAS[0].id, colorTexto: '', tamano: 'carta', ubicacion: 'centro' }

const tieneDiseno = (d) => Boolean(d && (d.modo === 'imagen' ? d.imagen : d.texto.trim()))

// La ubicación "pecho" solo admite tamaño bolsillo
const tamanoDe = (d) => (UBICACIONES.find((u) => u.id === d.ubicacion)?.bolsillo ? 'bolsillo' : d.tamano)

// Rectángulo donde se dibuja el diseño dentro del área de impresión de la zona
function rectDiseno(zona, d) {
  const a = zona.area
  const escala = zona.conTamano ? TAMANOS.find((t) => t.id === tamanoDe(d))?.escala || 1 : 1
  const w = a.w * escala
  const h = a.h * escala
  // Pecho izquierdo de quien la usa = lado derecho del dibujo (la vemos de frente)
  if (zona.conUbicacion && d.ubicacion === 'pecho-izquierdo') return { x: a.x + a.w - w, y: a.y, w, h }
  if (zona.conUbicacion && d.ubicacion === 'pecho-derecho') return { x: a.x, y: a.y, w, h }
  // Centrado de lado a lado y un poco hacia arriba (como se estampa normalmente)
  return { x: a.x + (a.w - w) / 2, y: a.y + (a.h - h) * 0.3, w, h }
}

export default function Personalizador({ productoInicial, enVentana = false, alTerminar }) {
  const id = useId()
  const { agregar } = useCarrito()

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

  const refDiseno = useRef(null)
  const refCantidades = useRef(null)

  // Al cerrar o salir de la página se liberan todas las imágenes de la memoria
  const refDisenos = useRef(disenos)
  refDisenos.current = disenos
  useEffect(
    () => () => Object.values(refDisenos.current).forEach((d) => d.imagen && URL.revokeObjectURL(d.imagen.url)),
    [],
  )

  if (!producto) return null
  const forma = FORMAS[producto.categoria]
  const zona = forma.zonas[zonaId] || forma.zonas.frente
  const diseno = disenos[zonaId] || DISENO_NUEVO
  const fondo = color?.hex || '#FFFFFF'
  // El fondo donde va el diseño (en la gorra trucker siempre es el panel blanco)
  const fondoZona = (z) => (z.sobreBlanco ? '#FFFFFF' : fondo)
  const colorLetra = (z, d) =>
    COLORES_TEXTO.find((c) => c.nombre === d.colorTexto) || (esOscuro(fondoZona(z)) ? COLORES_TEXTO[1] : COLORES_TEXTO[0])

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
    setDisenos((prev) => ({ ...prev, [zonaId]: { ...(prev[zonaId] || DISENO_NUEVO), ...cambios } }))
    setError(null)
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

  // Revisa el archivo y lo muestra (sin subirlo a ningún lado)
  const cargarArchivo = (archivo) => {
    if (!archivo) return
    if (!archivo.type.startsWith('image/')) {
      setError({ donde: 'diseno', texto: 'Ese archivo no es una imagen. Usa una foto o logo en JPG o PNG.' })
      return
    }
    if (archivo.size > PERSONALIZADOR.pesoMaximoMB * 1024 * 1024) {
      setError({ donde: 'diseno', texto: `La imagen pesa más de ${PERSONALIZADOR.pesoMaximoMB} MB. Prueba con una más liviana.` })
      return
    }
    if (diseno.imagen) URL.revokeObjectURL(diseno.imagen.url)
    cambiarDiseno({ modo: 'imagen', imagen: { url: URL.createObjectURL(archivo), nombre: archivo.name } })
  }

  const cambiarCantidad = (clave, valor) => {
    const minimo = tieneTallas ? 0 : 1
    const numero = Math.min(999, Math.max(minimo, Math.round(Number(valor) || 0)))
    setCantidades((prev) => ({ ...prev, [clave]: numero }))
    if (error?.donde === 'cantidad') setError(null)
  }

  // ---------- Resumen (sirve para el carrito y para WhatsApp) ----------
  const describirZona = (z) => {
    const zn = forma.zonas[z]
    const d = disenos[z]
    const partes = []
    if (zn.conUbicacion) partes.push(UBICACIONES.find((u) => u.id === d.ubicacion).nombre.toLowerCase())
    if (zn.conTamano) partes.push(`tamaño ${TAMANOS.find((t) => t.id === tamanoDe(d)).nombre.toLowerCase()}`)
    const que =
      d.modo === 'imagen'
        ? `imagen "${d.imagen.nombre}"`
        : `texto "${d.texto.trim()}" (letra ${LETRAS.find((l) => l.id === d.letra).nombre.toLowerCase()}, color ${colorLetra(zn, d).nombre.toLowerCase()})`
    return `${zn.nombre}${partes.length ? ` (${partes.join(', ')})` : ''}: ${que}`
  }

  const lineasPersonalizacion = [
    ...zonasConDiseno.map(describirZona),
    `Técnica: ${tecnicaElegida.nombre}`,
    fecha && `Entrega deseada: ${fechaLegible(fecha)}`,
    notas.trim() && `Notas: ${notas.trim()}`,
  ].filter(Boolean)

  const hayImagenes = zonasConDiseno.some((z) => disenos[z].modo === 'imagen')
  const detalleCantidades = tieneTallas
    ? producto.tallas.filter((t) => cantidades[t] > 0).map((t) => `${t} × ${cantidades[t]}`).join(', ')
    : String(unidades)

  const mensaje = [
    `¡Hola ${NEGOCIO.nombre}! Diseñé esto en la página y quiero cotizarlo:`,
    '',
    `• Producto: ${producto.nombre}`,
    color && `• Color: ${color.nombre}`,
    unidades > 0 && `• Cantidad: ${detalleCantidades}${tieneTallas ? ` (${unidades} en total)` : ''}`,
    ...lineasPersonalizacion.map((l) => `• ${l}`),
    '',
    unidades > 0 && `Precio de referencia: ${formatearPrecio(producto.precio * unidades)} (desde ${formatearPrecio(producto.precio)} c/u)`,
    hayImagenes && 'Ahora te envío mis imágenes por este chat.',
  ]
    .filter((linea) => linea !== false && linea !== undefined)
    .join('\n')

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

  const alAgregar = () => {
    if (!validar(true)) return
    // Mismo id para todas las tallas de este diseño (así no se mezcla con otros)
    const extra = { personalizacion: lineasPersonalizacion, idPersonalizacion: Date.now().toString(36) }
    if (tieneTallas) {
      producto.tallas
        .filter((t) => cantidades[t] > 0)
        .forEach((t) => agregar(producto, t, color?.nombre || '', { ...extra, cantidad: cantidades[t] }))
    } else {
      agregar(producto, '', color?.nombre || '', { ...extra, cantidad: unidades })
    }
    alTerminar?.()
  }

  // ---------- Vista previa ----------
  const vistaActual = forma.vistas[vista]
  const nombresVistas = Object.keys(forma.vistas)
  const zonasDeLaVista = Object.entries(forma.zonas).filter(([, z]) => z.vista === vista)
  const descripcion = `Vista previa: ${producto.nombre.toLowerCase()}${color ? ` color ${color.nombre.toLowerCase()}` : ''}, ${(
    NOMBRES_VISTAS[vista] || vista
  ).toLowerCase()}. ${
    zonasDeLaVista.filter(([z]) => tieneDiseno(disenos[z])).map(([z]) => describirZona(z)).join('. ') || 'Sin diseño todavía.'
  }`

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

        <svg viewBox="0 0 400 400" role="img" aria-label={descripcion} className="perso__svg">
          <defs>
            {/* Para la luz: la silueta completa del producto */}
            <clipPath id={`${id}-cuerpo`}>
              {vistaActual.cuerpo.map((parte, i) => (
                <path key={i} d={parte.d} />
              ))}
            </clipPath>
            {zonasDeLaVista.map(([z, zn]) => (
              <clipPath key={z} id={`${id}-zona-${z}`}>
                <rect x={zn.area.x} y={zn.area.y} width={zn.area.w} height={zn.area.h} />
              </clipPath>
            ))}
            {/* Sombra suave a los lados para dar volumen */}
            <linearGradient id={`${id}-luz`} x1="0" x2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0.16" />
              <stop offset="0.25" stopColor="#fff" stopOpacity="0.14" />
              <stop offset="0.7" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.18" />
            </linearGradient>
            {/* Puntitos de la malla de la gorra */}
            <pattern id={`${id}-malla`} width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="4" r="1.6" fill="#fff" fillOpacity="0.35" />
            </pattern>
          </defs>

          {/* Sombra en el piso */}
          <ellipse cx="200" cy="364" rx="130" ry="10" fill="#000" opacity="0.08" />

          {vistaActual.malla && (
            <>
              <path d={vistaActual.malla} fill={fondo} stroke="#000" strokeOpacity="0.14" strokeWidth="2" />
              <path d={vistaActual.malla} fill={`url(#${id}-malla)`} />
            </>
          )}

          {/* Asa (pocillo y bolso) */}
          {vistaActual.asa && (
            <>
              <path d={vistaActual.asa} fill="none" stroke={fondo} strokeWidth="18" strokeLinecap="round" />
              <path d={vistaActual.asa} fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="18" strokeLinecap="round" />
            </>
          )}

          {/* Cuerpo del producto */}
          {vistaActual.cuerpo.map((parte, i) => (
            <g key={i}>
              <path
                d={parte.d}
                fill={parte.blanco ? '#FFFFFF' : fondo}
                stroke="#000"
                strokeOpacity="0.14"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {parte.sombra && <path d={parte.d} fill="#000" fillOpacity="0.12" />}
            </g>
          ))}

          {/* Interior (cuello de la camiseta, capota) un poco más oscuro */}
          {vistaActual.interior && (
            <>
              <path d={vistaActual.interior} fill={fondo} />
              <path d={vistaActual.interior} fill="#000" fillOpacity="0.2" />
            </>
          )}
          {vistaActual.boca && (
            <>
              <ellipse {...vistaActual.boca} fill={fondo} stroke="#000" strokeOpacity="0.14" strokeWidth="2" />
              <ellipse {...vistaActual.boca} rx={vistaActual.boca.rx - 8} ry={vistaActual.boca.ry - 4} fill="#000" fillOpacity="0.22" />
            </>
          )}

          {/* Diseños del cliente, cada uno recortado a su zona */}
          {zonasDeLaVista.map(([z, zn]) => {
            const d = disenos[z]
            if (!tieneDiseno(d)) return null
            const r = rectDiseno(zn, d)
            if (d.modo === 'imagen') {
              return (
                <g key={z} clipPath={`url(#${id}-zona-${z})`}>
                  <image
                    href={d.imagen.url}
                    x={r.x}
                    y={r.y}
                    width={r.w}
                    height={r.h}
                    preserveAspectRatio="xMidYMid meet"
                    onError={() => {
                      quitarDiseno(z)
                      setError({ donde: 'diseno', texto: 'No pudimos mostrar esa imagen. Prueba con una en JPG o PNG.' })
                    }}
                  />
                </g>
              )
            }
            // Texto: en una o dos líneas, con la letra tan grande como quepa
            const lineas = partirTexto(d.texto.trim())
            const masLarga = Math.max(...lineas.map((l) => l.length), 3)
            const letra = LETRAS.find((l) => l.id === d.letra)
            const tamanoLetra = Math.min(r.h / (lineas.length * 1.25), (r.w * 1.75) / masLarga)
            return (
              <g key={z} clipPath={`url(#${id}-zona-${z})`}>
                <text
                  x={r.x + r.w / 2}
                  y={r.y + r.h / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontFamily={letra.familia}
                  fontWeight={letra.peso}
                  fontSize={tamanoLetra}
                  fill={colorLetra(zn, d).hex}
                >
                  {lineas.map((linea, i) => (
                    <tspan key={i} x={r.x + r.w / 2} dy={i === 0 ? `${-(lineas.length - 1) * 0.55}em` : '1.1em'}>
                      {linea}
                    </tspan>
                  ))}
                </text>
              </g>
            )
          })}

          {/* Luz y sombra encima de todo (también sobre el diseño, para que se vea "puesto") */}
          <rect x="0" y="0" width="400" height="400" fill={`url(#${id}-luz)`} clipPath={`url(#${id}-cuerpo)`} />
          {vistaActual.lineas && (
            <path d={vistaActual.lineas} fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="3" strokeLinecap="round" />
          )}
          {vistaActual.boton && <circle {...vistaActual.boton} fill={fondo} stroke="#000" strokeOpacity="0.2" strokeWidth="2" />}

          {/* Marco punteado: muestra dónde va la zona que se está editando */}
          {zona.vista === vista && (
            <g className="perso__guia" aria-hidden="true">
              <rect
                x={zona.area.x - 3}
                y={zona.area.y - 3}
                width={zona.area.w + 6}
                height={zona.area.h + 6}
                rx="8"
                fill="none"
                stroke={esOscuro(fondoZona(zona)) ? '#fff' : '#111'}
                strokeOpacity="0.5"
                strokeWidth="2"
                strokeDasharray="7 6"
              />
              {!tieneDiseno(disenos[zonaId]) && zona.area.w > 60 && (
                <text
                  x={zona.area.x + zona.area.w / 2}
                  y={zona.area.y + zona.area.h / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontFamily="Nunito, sans-serif"
                  fontWeight="800"
                  fontSize="14"
                  fill={esOscuro(fondoZona(zona)) ? '#fff' : '#111'}
                  fillOpacity="0.6"
                >
                  Tu diseño aquí
                </text>
              )}
            </g>
          )}
        </svg>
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
              <legend className="perso__etiqueta">¿Dónde lo quieres? Puedes personalizar varias zonas</legend>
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
              // Zona para tocar o arrastrar la imagen. El input real está dentro (accesible con teclado).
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
                    </>
                  )}
                </span>
              </label>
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
                  <div className="perso__chips">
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
                <div className="perso__chips">
                  {UBICACIONES.map((u) => (
                    <label key={u.id} className="perso__chip">
                      <input
                        type="radio"
                        name={`${id}-ubicacion`}
                        checked={diseno.ubicacion === u.id}
                        onChange={() => cambiarDiseno({ ubicacion: u.id })}
                      />
                      <span className="perso__chip-caja">{u.nombre}</span>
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
                placeholder="Ej: el logo más pequeño, nombres distintos en cada camiseta, es para un regalo…"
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
              <span className="perso__total-etiqueta">{unidades > 0 ? 'Total estimado' : 'Precio por unidad'}</span>
              <span className="perso__total-detalle">
                {unidades > 0
                  ? `${unidades} ${unidades === 1 ? 'unidad' : 'unidades'} · desde ${formatearPrecio(producto.precio)} c/u`
                  : `Elige cuántas quieres de cada ${nombreTalla.toLowerCase()}`}
              </span>
            </div>
            <strong aria-live="polite">
              {unidades > 0 ? formatearPrecio(producto.precio * unidades) : `Desde ${formatearPrecio(producto.precio)}`}
            </strong>
          </div>
          <div className="perso__acciones">
            <button type="button" className="boton boton--principal" onClick={alAgregar}>
              <Icono nombre="carrito" tamano={20} />
              Agregar al pedido
            </button>
            <a
              className="boton boton--whatsapp"
              href={enlaceWhatsApp(mensaje)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!validar(false)) e.preventDefault()
              }}
            >
              <Icono nombre="whatsapp" tamano={20} />
              {/* Un solo bloque de texto (en el celular se ve solo "Cotizar") */}
              <span>
                Cotizar<span className="perso__solo-grande"> por WhatsApp</span>
              </span>
            </a>
          </div>
          <p className="perso__nota">
            Las zonas extra pueden cambiar el precio: te lo confirmamos por WhatsApp.
            {hayImagenes && ' Tus imágenes no se suben a internet; adjúntalas en el chat.'}
          </p>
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
        <header className="ventana-perso__cabeza">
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
        </header>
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
