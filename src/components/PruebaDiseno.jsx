import { useEffect, useId, useState } from 'react'
import { PRODUCTOS, PRUEBA_DISENO } from '../data/tienda.js'
import { enlaceWhatsApp } from '../utils/whatsapp.js'
import Icono from './Icono.jsx'
import Revelar from './Revelar.jsx'
import './PruebaDiseno.css'

/* =====================================================================
   PRUEBA TU DISEÑO
   El cliente sube una imagen (foto o logo) o escribe un texto y lo ve
   al instante sobre una camiseta, un pocillo o un bolso.
   La imagen NUNCA sale del navegador: se muestra con URL.createObjectURL.
   Al final, "Pedir con este diseño" abre WhatsApp con el mensaje listo.
   ===================================================================== */

// Dibujo de cada tipo de producto (cuadro de 400×400) y su área de impresión.
// "area" es el rectángulo donde va el diseño del cliente.
const FORMAS = {
  camisetas: {
    icono: 'camiseta',
    cuerpo:
      'M150,60 Q200,84 250,60 L292,72 Q322,84 340,110 L354,150 Q334,168 306,172 L297,160 Q292,250 298,342 Q200,358 102,342 Q108,250 103,160 L94,172 Q66,168 46,150 L60,110 Q78,84 108,72 Z',
    // Cuello y costuras
    detalles: 'M147,58 Q200,92 253,58 M103,162 L94,172 M297,162 L306,172',
    area: { x: 142, y: 112, w: 116, h: 140 },
  },
  pocillos: {
    icono: 'pocillo',
    cuerpo: 'M100,112 L280,112 L280,306 Q280,326 262,328 Q190,338 118,328 Q100,326 100,306 Z',
    asa: 'M279,150 C345,142 348,280 279,272',
    area: { x: 122, y: 145, w: 136, h: 150 },
  },
  bolsos: {
    icono: 'bolso',
    cuerpo: 'M88,140 L312,140 L318,350 L82,350 Z',
    asa: 'M140,146 Q138,44 200,44 Q262,44 260,146',
    area: { x: 122, y: 180, w: 156, h: 140 },
  },
}

// Colores para el texto
const COLORES_TEXTO = [
  { nombre: 'Negro', hex: '#111111' },
  { nombre: 'Blanco', hex: '#FFFFFF' },
  { nombre: 'Magenta', hex: '#E6007E' },
  { nombre: 'Cian', hex: '#00AEEF' },
]

// ¿El color es oscuro? (para elegir texto blanco o negro de una vez)
function esOscuro(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b < 140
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

// Solo los productos de la lista que tienen dibujo (camisetas, pocillos o bolsos)
const OPCIONES = PRUEBA_DISENO.productos
  .map((id) => PRODUCTOS.find((p) => p.id === id))
  .filter((p) => p && FORMAS[p.categoria])

export default function PruebaDiseno() {
  const id = useId() // para que los ids del SVG no se repitan
  const [producto, setProducto] = useState(OPCIONES[0])
  const [color, setColor] = useState(OPCIONES[0]?.colores?.[0])
  const [modo, setModo] = useState('imagen') // 'imagen' o 'texto'
  const [imagen, setImagen] = useState(null) // { url, nombre }
  const [texto, setTexto] = useState('')
  const [colorTexto, setColorTexto] = useState(COLORES_TEXTO[0])
  const [tamano, setTamano] = useState(100) // porcentaje del área de impresión
  const [error, setError] = useState('')
  const [arrastrando, setArrastrando] = useState(false)

  // Libera la imagen anterior de la memoria cuando cambia o se sale de la página
  useEffect(() => () => imagen && URL.revokeObjectURL(imagen.url), [imagen])

  if (!producto) return null
  const forma = FORMAS[producto.categoria]
  const fondo = color?.hex || '#FFFFFF'
  const oscuro = esOscuro(fondo)

  const elegirProducto = (p) => {
    setProducto(p)
    setColor(p.colores?.[0])
  }

  // Al cambiar el color de la prenda, el texto pasa a blanco o negro para que se lea
  const elegirColor = (c) => {
    setColor(c)
    if (colorTexto.nombre === 'Negro' && esOscuro(c.hex)) setColorTexto(COLORES_TEXTO[1])
    if (colorTexto.nombre === 'Blanco' && !esOscuro(c.hex)) setColorTexto(COLORES_TEXTO[0])
  }

  // Revisa el archivo y lo muestra (sin subirlo a ningún lado)
  const cargarArchivo = (archivo) => {
    if (!archivo) return
    if (!archivo.type.startsWith('image/')) {
      setError('Ese archivo no es una imagen. Usa una foto o logo en JPG o PNG.')
      return
    }
    if (archivo.size > PRUEBA_DISENO.pesoMaximoMB * 1024 * 1024) {
      setError(`La imagen pesa más de ${PRUEBA_DISENO.pesoMaximoMB} MB. Prueba con una más liviana.`)
      return
    }
    setError('')
    setImagen({ url: URL.createObjectURL(archivo), nombre: archivo.name })
  }

  // Tamaño y posición del diseño dentro del área de impresión
  const a = forma.area
  const ancho = (a.w * tamano) / 100
  const alto = (a.h * tamano) / 100
  const x = a.x + (a.w - ancho) / 2
  const y = a.y + (a.h - alto) / 2
  // Texto: en una o dos líneas, con la letra tan grande como quepa en el área
  const lineasTexto = partirTexto(texto.trim())
  const masLarga = Math.max(...lineasTexto.map((l) => l.length), 4)
  const letra = Math.min(44, (a.w * 1.8) / masLarga) * (tamano / 100)

  const hayDiseno = modo === 'imagen' ? Boolean(imagen) : texto.trim() !== ''

  // Mensaje que llega por WhatsApp
  const lineas = [
    '¡Hola SUBLIARTE! Probé mi diseño en la página y quiero cotizar:',
    `• Producto: ${producto.nombre}`,
    color && `• Color: ${color.nombre}`,
    modo === 'texto'
      ? `• Texto: "${texto.trim()}" (letra ${colorTexto.nombre.toLowerCase()})`
      : '• Diseño: mi propia imagen (te la envío en este chat)',
  ]
  const mensaje = lineas.filter(Boolean).join('\n')

  const descripcion = `Vista previa: ${producto.nombre.toLowerCase()} color ${color?.nombre.toLowerCase() || ''} ${
    hayDiseno ? (modo === 'texto' ? `con el texto "${texto.trim()}"` : 'con tu imagen') : 'sin diseño todavía'
  }`

  return (
    <section id="prueba" className="seccion" aria-labelledby="titulo-prueba">
      <div className="contenedor">
        <div className="seccion__encabezado">
          <h2 id="titulo-prueba" className="seccion__titulo">Prueba tu diseño</h2>
          <p className="seccion__subtitulo">
            Sube tu foto o logo, o escribe una frase, y mira cómo quedaría antes de pedir.
          </p>
        </div>

        <Revelar className="prueba">
          {/* ---------- Vista previa ---------- */}
          <div className="prueba__vista">
            <svg viewBox="0 0 400 400" role="img" aria-label={descripcion} className="prueba__svg">
              <defs>
                <clipPath id={`${id}-cuerpo`}>
                  <path d={forma.cuerpo} />
                </clipPath>
                <clipPath id={`${id}-area`}>
                  <rect x={a.x} y={a.y} width={a.w} height={a.h} />
                </clipPath>
                {/* Sombra suave a los lados para dar volumen */}
                <linearGradient id={`${id}-luz`} x1="0" x2="1">
                  <stop offset="0" stopColor="#000" stopOpacity="0.16" />
                  <stop offset="0.25" stopColor="#fff" stopOpacity="0.14" />
                  <stop offset="0.7" stopColor="#000" stopOpacity="0" />
                  <stop offset="1" stopColor="#000" stopOpacity="0.18" />
                </linearGradient>
              </defs>

              {/* Sombra en el piso */}
              <ellipse cx="200" cy="364" rx="130" ry="10" fill="#000" opacity="0.08" />

              {/* Asa (pocillo y bolso) */}
              {forma.asa && (
                <>
                  <path d={forma.asa} fill="none" stroke={fondo} strokeWidth="18" strokeLinecap="round" />
                  <path d={forma.asa} fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="18" strokeLinecap="round" />
                </>
              )}

              {/* Producto */}
              <path d={forma.cuerpo} fill={fondo} stroke="#000" strokeOpacity="0.14" strokeWidth="2" strokeLinejoin="round" />

              {/* Diseño del cliente, recortado al área de impresión */}
              <g clipPath={`url(#${id}-area)`}>
                {modo === 'imagen' && imagen && (
                  <image
                    href={imagen.url}
                    x={x}
                    y={y}
                    width={ancho}
                    height={alto}
                    preserveAspectRatio="xMidYMid meet"
                    onError={() => {
                      setImagen(null)
                      setError('No pudimos mostrar esa imagen. Prueba con una en JPG o PNG.')
                    }}
                  />
                )}
                {modo === 'texto' && texto.trim() && (
                  <text
                    x={a.x + a.w / 2}
                    y={a.y + a.h / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontFamily="Poppins, sans-serif"
                    fontWeight="700"
                    fontSize={letra}
                    fill={colorTexto.hex}
                  >
                    {/* Cada línea en su propio tspan; el grupo queda centrado en el área */}
                    {lineasTexto.map((linea, i) => (
                      <tspan
                        key={i}
                        x={a.x + a.w / 2}
                        dy={i === 0 ? `${-(lineasTexto.length - 1) * 0.55}em` : '1.1em'}
                      >
                        {linea}
                      </tspan>
                    ))}
                  </text>
                )}
              </g>

              {/* Luz y sombra encima de todo (también sobre el diseño, para que se vea "puesto") */}
              <rect x="0" y="0" width="400" height="400" fill={`url(#${id}-luz)`} clipPath={`url(#${id}-cuerpo)`} />
              {forma.detalles && (
                <path d={forma.detalles} fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="3" strokeLinecap="round" />
              )}

              {/* Sin diseño: se marca dónde va */}
              {!hayDiseno && (
                <g className="prueba__guia">
                  <rect
                    x={a.x}
                    y={a.y}
                    width={a.w}
                    height={a.h}
                    rx="10"
                    fill="none"
                    stroke={oscuro ? '#fff' : '#111'}
                    strokeOpacity="0.45"
                    strokeWidth="2"
                    strokeDasharray="7 6"
                  />
                  <text
                    x={a.x + a.w / 2}
                    y={a.y + a.h / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontFamily="Nunito, sans-serif"
                    fontWeight="800"
                    fontSize="15"
                    fill={oscuro ? '#fff' : '#111'}
                    fillOpacity="0.6"
                  >
                    Tu diseño aquí
                  </text>
                </g>
              )}
            </svg>
            <p className="prueba__aviso">Vista previa aproximada. El resultado final lo confirmamos por WhatsApp.</p>
          </div>

          {/* ---------- Controles ---------- */}
          <div className="prueba__controles">
            {/* 1. Producto */}
            <fieldset className="prueba__grupo">
              <legend className="prueba__paso">
                <span aria-hidden="true">1</span> Elige el producto
              </legend>
              <div className="prueba__opciones">
                {OPCIONES.map((p) => (
                  <label key={p.id} className="prueba__opcion">
                    <input
                      type="radio"
                      name={`${id}-producto`}
                      checked={producto.id === p.id}
                      onChange={() => elegirProducto(p)}
                    />
                    <span className="prueba__opcion-caja">
                      <Icono nombre={FORMAS[p.categoria].icono} tamano={20} />
                      {p.nombre}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* 2. Color (solo si hay más de uno) */}
            {producto.colores?.length > 1 && (
              <fieldset className="prueba__grupo">
                <legend className="prueba__paso">
                  <span aria-hidden="true">2</span> Color: <span className="prueba__elegido">{color?.nombre}</span>
                </legend>
                <div className="producto__muestras">
                  {producto.colores.map((c) => (
                    <label key={c.nombre} className="muestra" title={c.nombre}>
                      <input
                        type="radio"
                        name={`${id}-color`}
                        checked={color?.nombre === c.nombre}
                        onChange={() => elegirColor(c)}
                      />
                      <span className="muestra__circulo" style={{ backgroundColor: c.hex }} />
                      <span className="solo-lector">{c.nombre}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {/* 3. Diseño: imagen o texto */}
            <fieldset className="prueba__grupo">
              <legend className="prueba__paso">
                <span aria-hidden="true">{producto.colores?.length > 1 ? 3 : 2}</span> Tu diseño
              </legend>
              <div className="prueba__pestanas">
                {[
                  { valor: 'imagen', texto: 'Subir imagen', icono: 'foto' },
                  { valor: 'texto', texto: 'Escribir texto', icono: 'magia' },
                ].map((m) => (
                  <label key={m.valor} className="prueba__pestana">
                    <input
                      type="radio"
                      name={`${id}-modo`}
                      checked={modo === m.valor}
                      onChange={() => {
                        setModo(m.valor)
                        setError('')
                      }}
                    />
                    <span className="prueba__pestana-caja">
                      <Icono nombre={m.icono} tamano={18} />
                      {m.texto}
                    </span>
                  </label>
                ))}
              </div>

              {modo === 'imagen' ? (
                // Zona para tocar o arrastrar la imagen. El input real está dentro (accesible con teclado).
                <label
                  className={`prueba__subir ${arrastrando ? 'prueba__subir--encima' : ''}`}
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
                    className="prueba__archivo"
                    onChange={(e) => {
                      cargarArchivo(e.target.files[0])
                      e.target.value = '' // permite volver a elegir la misma imagen
                    }}
                    aria-describedby={error ? `${id}-error` : undefined}
                  />
                  <span className="prueba__subir-icono" aria-hidden="true">
                    <Icono nombre={imagen ? 'listo' : 'foto'} tamano={24} />
                  </span>
                  <span className="prueba__subir-texto">
                    {imagen ? (
                      <>
                        <strong>Cambiar imagen</strong>
                        <span className="prueba__archivo-nombre">{imagen.nombre}</span>
                      </>
                    ) : (
                      <>
                        <strong>Toca para subir tu foto o logo</strong>
                        <span>
                          JPG o PNG (mejor con fondo transparente) · hasta {PRUEBA_DISENO.pesoMaximoMB} MB
                        </span>
                      </>
                    )}
                  </span>
                </label>
              ) : (
                <div className="prueba__texto">
                  <label htmlFor={`${id}-texto`} className="solo-lector">
                    Texto para estampar
                  </label>
                  <input
                    id={`${id}-texto`}
                    type="text"
                    value={texto}
                    maxLength={24}
                    placeholder="Ej: Feliz cumple, Ana"
                    onChange={(e) => {
                      setTexto(e.target.value)
                      setError('')
                    }}
                    aria-describedby={error ? `${id}-error` : undefined}
                  />
                  <div className="prueba__colores-texto" role="radiogroup" aria-label="Color de la letra">
                    {COLORES_TEXTO.map((c) => (
                      <label key={c.nombre} className="muestra" title={`Letra ${c.nombre.toLowerCase()}`}>
                        <input
                          type="radio"
                          name={`${id}-color-texto`}
                          checked={colorTexto.nombre === c.nombre}
                          onChange={() => setColorTexto(c)}
                        />
                        <span className="muestra__circulo" style={{ backgroundColor: c.hex }} />
                        <span className="solo-lector">Letra {c.nombre.toLowerCase()}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <p id={`${id}-error`} className="producto__error prueba__error" role="alert">
                  {error}
                </p>
              )}
            </fieldset>

            {/* Tamaño del diseño */}
            <div className="prueba__grupo">
              <label htmlFor={`${id}-tamano`} className="prueba__paso prueba__paso--simple">
                Tamaño del diseño
              </label>
              <input
                id={`${id}-tamano`}
                type="range"
                min="50"
                max="100"
                step="5"
                value={tamano}
                onChange={(e) => setTamano(Number(e.target.value))}
                className="prueba__rango"
                aria-valuetext={`${tamano} %`}
              />
            </div>

            {/* Pedir */}
            <a
              className="boton boton--whatsapp boton--bloque"
              href={enlaceWhatsApp(mensaje)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                // Sin diseño todavía: no abre WhatsApp y explica qué falta
                if (!hayDiseno) {
                  e.preventDefault()
                  setError(modo === 'imagen' ? 'Primero sube tu imagen.' : 'Primero escribe tu texto.')
                }
              }}
            >
              <Icono nombre="whatsapp" />
              Pedir con este diseño
            </a>
            <p className="prueba__nota">
              {modo === 'imagen'
                ? 'Tu imagen no se sube a internet. Cuando se abra WhatsApp, adjúntala en el chat.'
                : 'Te escribimos para confirmar el tipo de letra y el precio.'}
            </p>
          </div>
        </Revelar>
      </div>
    </section>
  )
}
