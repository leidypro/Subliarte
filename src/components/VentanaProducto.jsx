import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { INFO_COMPRA, MEDIDAS_TALLAS } from '../data/tienda.js'
import { useCarrito } from '../context/CarritoContext.jsx'
import { useDialogo } from '../hooks/useDialogo.js'
import Icono from './Icono.jsx'
import Imagen from './Imagen.jsx'
import Precio from './Precio.jsx'
import './VentanaProducto.css'

// Ventana que se abre al tocar un producto: foto grande, descripción,
// talla, color y botón para agregarlo al pedido.
// useDialogo se encarga de: cerrar con Escape, foco atrapado y bloqueo del scroll.
// Se dibuja directo en <body> (createPortal): si quedara dentro de la tarjeta,
// la animación de la tarjeta la encerraría y no cubriría toda la pantalla.
export default function VentanaProducto({ producto, icono, tono, alCerrar, alAgregado, alPersonalizar }) {
  const { agregar } = useCarrito()
  const ref = useDialogo(true, alCerrar)

  const tieneTallas = producto.tallas?.length > 0
  const tieneColores = producto.colores?.length > 0
  const nombreTalla = producto.nombreTalla || 'Talla'

  const [talla, setTalla] = useState('') // empieza vacía: el cliente debe elegirla
  const [color, setColor] = useState(tieneColores ? producto.colores[0].nombre : '')
  const [error, setError] = useState('')
  const [verGuia, setVerGuia] = useState(false)
  // Fotos del producto: la principal y las de "fotos" (ideas de diseño). Se ve una a la vez.
  const fotos = [{ imagen: producto.imagen, alt: producto.nombre }, ...(producto.fotos || [])]
  const [fotoActual, setFotoActual] = useState(0)
  const refTallas = useRef(null)

  // Guía de tallas: solo las tallas de este producto que tienen medidas en tienda.js
  const medidas = tieneTallas ? producto.tallas.filter((t) => MEDIDAS_TALLAS[t]) : []

  const idTitulo = `ventana-titulo-${producto.id}`
  const idTalla = `ventana-talla-${producto.id}`
  const idGuia = `ventana-guia-${producto.id}`
  const idError = `ventana-error-${producto.id}`

  const alAgregar = () => {
    // Validación: si el producto tiene tallas, hay que elegir una.
    if (tieneTallas && !talla) {
      setError(`Elige una ${nombreTalla.toLowerCase()} antes de agregar.`)
      refTallas.current?.querySelector('input')?.focus() // lleva al usuario a las tallas
      return
    }
    agregar(producto, talla, color)
    alAgregado?.() // la tarjeta muestra el ✓ en su botón
    alCerrar() // el aviso "Agregado" aparece abajo
  }

  return createPortal(
    <div className="ventana-producto" onClick={alCerrar}>
      <div
        ref={ref}
        className="ventana-producto__caja"
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        onClick={(e) => e.stopPropagation()} // tocar dentro no cierra; tocar el fondo sí
      >
        <button type="button" className="ventana-producto__cerrar" onClick={alCerrar}>
          <Icono nombre="cerrar" />
          <span className="solo-lector">Cerrar</span>
        </button>

        <div className="ventana-producto__foto">
          <div className="ventana-producto__principal">
            {/* key: al cambiar de foto, Imagen empieza de cero (por si la anterior no cargó) */}
            <Imagen key={fotoActual} src={fotos[fotoActual].imagen} alt={fotos[fotoActual].alt} icono={icono} tono={tono} perezosa={false} />
          </div>
          {fotos.length > 1 && (
            <div className="ventana-producto__miniaturas" role="group" aria-label="Fotos e ideas de diseño">
              {fotos.map((foto, i) => (
                <button
                  type="button"
                  key={foto.imagen}
                  className="ventana-producto__miniatura"
                  aria-pressed={i === fotoActual}
                  onClick={() => setFotoActual(i)}
                >
                  <img src={foto.imagen} alt="" loading="lazy" />
                  <span className="solo-lector">
                    Ver foto {i + 1} de {fotos.length}: {foto.alt}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="ventana-producto__info">
          <h2 id={idTitulo} className="ventana-producto__nombre">
            {producto.nombre}
          </h2>
          {producto.descripcion && <p className="producto__descripcion">{producto.descripcion}</p>}
          <Precio producto={producto} />

          {/* Entrega y pago en una línea: responde dudas antes de agregar */}
          <ul className="ventana-producto__datos">
            {INFO_COMPRA.filter((dato) => dato.enVentana).map((dato) => (
              <li key={dato.titulo}>
                <Icono nombre={dato.icono} tamano={17} />
                {dato.titulo}
              </li>
            ))}
          </ul>

          {tieneTallas && (
            <fieldset
              ref={refTallas}
              id={idTalla}
              className="producto__campo producto__campo--tallas"
              aria-describedby={error ? idError : undefined}
            >
              {/* La legend nombra el grupo para el lector de pantalla; la fila de abajo es la parte visible */}
              <legend className="solo-lector">{nombreTalla}</legend>
              <div className="producto__fila-talla">
                <span className="producto__nombre-campo" aria-hidden="true">
                  {nombreTalla}
                  {talla && <span className="producto__color-elegido">: {talla}</span>}
                </span>
                {medidas.length > 0 && (
                  <button
                    type="button"
                    className="producto__guia-boton"
                    onClick={() => setVerGuia(!verGuia)}
                    aria-expanded={verGuia}
                    aria-controls={idGuia}
                  >
                    <Icono nombre="regla" tamano={16} />
                    Guía de tallas
                  </button>
                )}
              </div>

              {/* Cada talla es un "radio" escondido con un botón visible encima */}
              <div className={`tallas ${error ? 'tallas--error' : ''}`}>
                {producto.tallas.map((t) => (
                  <label key={t} className="talla">
                    <input
                      type="radio"
                      name={`ventana-talla-${producto.id}`}
                      value={t}
                      checked={talla === t}
                      onChange={() => {
                        setTalla(t)
                        setError('')
                      }}
                    />
                    <span className="talla__caja">{t}</span>
                  </label>
                ))}
              </div>

              {verGuia && (
                <div id={idGuia} className="guia-tallas">
                  {/* Tabla horizontal (tallas en columnas): ocupa poco alto. Si no cabe, se desliza de lado */}
                  <div className="guia-tallas__tabla">
                    <table>
                      <caption>Medidas de la prenda en centímetros</caption>
                      <thead>
                        <tr>
                          <th scope="row">Talla</th>
                          {medidas.map((t) => (
                            <th key={t} scope="col" className={talla === t ? 'guia-tallas__elegida' : undefined}>
                              {t}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {['ancho', 'largo'].map((medida) => (
                          <tr key={medida}>
                            <th scope="row">{medida === 'ancho' ? 'Ancho' : 'Largo'}</th>
                            {medidas.map((t) => (
                              <td key={t} className={talla === t ? 'guia-tallas__elegida' : undefined}>
                                {MEDIDAS_TALLAS[t][medida]}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="guia-tallas__consejo">
                    <strong>¿Cómo medir?</strong> Acuesta una camiseta que te quede bien. Ancho: de axila a axila. Largo:
                    del hombro al borde de abajo.
                  </p>
                </div>
              )}
            </fieldset>
          )}

          {tieneColores && (
            <fieldset className="producto__campo producto__colores">
              <legend>
                Color: <span className="producto__color-elegido">{color}</span>
              </legend>
              <div className="producto__muestras">
                {producto.colores.map((c) => (
                  <label key={c.nombre} className="muestra" title={c.nombre}>
                    <input
                      type="radio"
                      name={`ventana-color-${producto.id}`}
                      value={c.nombre}
                      checked={color === c.nombre}
                      onChange={() => setColor(c.nombre)}
                    />
                    <span className="muestra__circulo" style={{ backgroundColor: c.hex }} />
                    <span className="solo-lector">{c.nombre}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {error && (
            <p id={idError} className="producto__error" role="alert">
              {error}
            </p>
          )}

          {/* Dos caminos: agregarlo tal cual o abrir el personalizador (si el producto tiene dibujo) */}
          <div className={`ventana-producto__pie ${alPersonalizar ? 'ventana-producto__pie--doble' : ''}`}>
            {alPersonalizar && (
              <button type="button" className="boton boton--borde" onClick={alPersonalizar} aria-haspopup="dialog">
                <Icono nombre="pincel" tamano={20} />
                Personalizar
              </button>
            )}
            <button type="button" className="boton boton--whatsapp boton--bloque" onClick={alAgregar}>
              <Icono nombre="carrito" tamano={20} />
              Agregar al pedido
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
