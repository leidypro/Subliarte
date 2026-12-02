import { useState } from 'react'
import { CATEGORIAS } from '../data/tienda.js'
import { useCarrito } from '../context/CarritoContext.jsx'
import { formatearPrecio } from '../utils/formato.js'
import Icono from './Icono.jsx'
import Imagen from './Imagen.jsx'

// Tarjeta de un producto: foto, nombre, precio, talla, color y botón para agregar.
export default function TarjetaProducto({ producto, tono }) {
  const { agregar } = useCarrito()
  const tieneTallas = producto.tallas?.length > 0
  const tieneColores = producto.colores?.length > 0
  const nombreTalla = producto.nombreTalla || 'Talla'

  const [talla, setTalla] = useState('') // empieza vacía: el cliente debe elegirla
  const [color, setColor] = useState(tieneColores ? producto.colores[0].nombre : '')
  const [error, setError] = useState('')

  const icono = CATEGORIAS.find((c) => c.id === producto.categoria)?.icono
  const idTalla = `talla-${producto.id}`
  const idError = `error-${producto.id}`

  const alAgregar = () => {
    // Validación: si el producto tiene tallas, hay que elegir una.
    if (tieneTallas && !talla) {
      setError(`Elige una ${nombreTalla.toLowerCase()} antes de agregar.`)
      document.getElementById(idTalla)?.focus()
      return
    }
    setError('')
    agregar(producto, talla, color)
  }

  return (
    <article className="producto">
      <div className="producto__foto">
        <Imagen src={producto.imagen} alt={producto.nombre} icono={icono} tono={tono} />
        {producto.etiqueta && <span className="producto__etiqueta">{producto.etiqueta}</span>}
      </div>

      <div className="producto__cuerpo">
        <h3 className="producto__nombre">{producto.nombre}</h3>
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
                    name={`color-${producto.id}`}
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

        <button type="button" className="boton boton--whatsapp boton--bloque producto__boton" onClick={alAgregar}>
          <Icono nombre="carrito" tamano={20} />
          Agregar al pedido
        </button>
      </div>
    </article>
  )
}
