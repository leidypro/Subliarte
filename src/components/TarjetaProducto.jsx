import { useState } from 'react'
import { CATEGORIAS } from '../data/tienda.js'
import { useCarrito } from '../context/CarritoContext.jsx'
import { formatearPrecio } from '../utils/formato.js'
import Imagen from './Imagen.jsx'
import Icono from './Icono.jsx'
import VentanaProducto from './VentanaProducto.jsx'

// Tarjeta de un producto en la vitrina: foto, nombre, precio y un botón.
// La talla y el color se eligen en una ventana (VentanaProducto) al tocarla.
export default function TarjetaProducto({ producto, tono }) {
  const { agregar } = useCarrito()
  const [abierta, setAbierta] = useState(false)

  const icono = CATEGORIAS.find((c) => c.id === producto.categoria)?.icono
  // ¿Hay algo que elegir? (tallas o más de un color)
  const tieneOpciones = producto.tallas?.length > 0 || producto.colores?.length > 1

  const alTocar = () => {
    if (tieneOpciones) setAbierta(true)
    // Sin nada que elegir: se agrega directo con su único color (si tiene)
    else agregar(producto, '', producto.colores?.[0]?.nombre || '')
  }

  return (
    <article className="producto">
      {/* Tocar la foto también abre las opciones (con teclado se usa el botón) */}
      <div className="producto__foto" onClick={tieneOpciones ? () => setAbierta(true) : undefined}>
        <Imagen src={producto.imagen} alt={producto.nombre} icono={icono} tono={tono} />
        {producto.etiqueta && (
          // "Nuevo" va en amarillo; cualquier otra cinta (ej. "Más vendido") va en negro
          <span className={`producto__etiqueta ${producto.etiqueta === 'Nuevo' ? 'producto__etiqueta--nuevo' : ''}`}>
            {producto.etiqueta}
          </span>
        )}
      </div>

      <div className="producto__cuerpo">
        <h3 className="producto__nombre">{producto.nombre}</h3>
        <p className="producto__precio">
          Desde <strong>{formatearPrecio(producto.precio)}</strong>
        </p>

        <button
          type="button"
          className="boton boton--bloque producto__boton"
          onClick={alTocar}
          aria-haspopup={tieneOpciones ? 'dialog' : undefined}
        >
          {/* Todos dicen "Agregar". Si hay talla o color por elegir, se abre la ventana
              de opciones; si no, se agrega directo. El lector de pantalla oye el texto completo. */}
          <Icono nombre="mas" tamano={18} />
          Agregar
          <span className="solo-lector">{tieneOpciones ? ` ${producto.nombre} (elegir talla o color)` : ` ${producto.nombre} al pedido`}</span>
        </button>
      </div>

      {abierta && (
        <VentanaProducto producto={producto} icono={icono} tono={tono} alCerrar={() => setAbierta(false)} />
      )}
    </article>
  )
}
