import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useCarrito } from '../context/CarritoContext.jsx'
import { useDialogo } from '../hooks/useDialogo.js'
import { formatearPrecio } from '../utils/formato.js'
import Icono from './Icono.jsx'
import Imagen from './Imagen.jsx'
import './VentanaProducto.css'

// Ventana que se abre al tocar un producto: foto grande, descripción,
// talla, color y botón para agregarlo al pedido.
// useDialogo se encarga de: cerrar con Escape, foco atrapado y bloqueo del scroll.
// Se dibuja directo en <body> (createPortal): si quedara dentro de la tarjeta,
// la animación de la tarjeta la encerraría y no cubriría toda la pantalla.
export default function VentanaProducto({ producto, icono, tono, alCerrar, alAgregado }) {
  const { agregar } = useCarrito()
  const ref = useDialogo(true, alCerrar)

  const tieneTallas = producto.tallas?.length > 0
  const tieneColores = producto.colores?.length > 0
  const nombreTalla = producto.nombreTalla || 'Talla'

  const [talla, setTalla] = useState('') // empieza vacía: el cliente debe elegirla
  const [color, setColor] = useState(tieneColores ? producto.colores[0].nombre : '')
  const [error, setError] = useState('')

  const idTitulo = `ventana-titulo-${producto.id}`
  const idTalla = `ventana-talla-${producto.id}`
  const idError = `ventana-error-${producto.id}`

  const alAgregar = () => {
    // Validación: si el producto tiene tallas, hay que elegir una.
    if (tieneTallas && !talla) {
      setError(`Elige una ${nombreTalla.toLowerCase()} antes de agregar.`)
      document.getElementById(idTalla)?.focus()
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
          <Imagen src={producto.imagen} alt={producto.nombre} icono={icono} tono={tono} perezosa={false} />
        </div>

        <div className="ventana-producto__info">
          <h2 id={idTitulo} className="ventana-producto__nombre">
            {producto.nombre}
          </h2>
          {producto.descripcion && <p className="producto__descripcion">{producto.descripcion}</p>}
          <p className="producto__precio">
            Desde <strong>{formatearPrecio(producto.precio)}</strong>
          </p>

          {tieneTallas && (
            <div className="producto__campo">
              <label htmlFor={idTalla}>{nombreTalla}</label>
              <select
                id={idTalla}
                value={talla}
                onChange={(e) => {
                  setTalla(e.target.value)
                  setError('')
                }}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? idError : undefined}
              >
                <option value="">Elige tu {nombreTalla.toLowerCase()}</option>
                {producto.tallas.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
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

          <button type="button" className="boton boton--whatsapp boton--bloque" onClick={alAgregar}>
            <Icono nombre="carrito" tamano={20} />
            Agregar al pedido
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
