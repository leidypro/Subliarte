import { useEffect, useRef, useState } from 'react'
import { CATEGORIAS } from '../data/tienda.js'
import { useCarrito } from '../context/CarritoContext.jsx'
import Imagen from './Imagen.jsx'
import Precio from './Precio.jsx'
import Icono from './Icono.jsx'
import VentanaProducto from './VentanaProducto.jsx'
import { VentanaPersonalizador, sePuedePersonalizar } from './Personalizador.jsx'

// Clase de color de algunas cintas sobre la foto
const CINTAS = { Nuevo: 'producto__etiqueta--nuevo', Oferta: 'producto__etiqueta--oferta' }

// Tarjeta de un producto en la vitrina: foto, nombre, precio y un botón.
// Al tocar la foto se abre la ventana del producto (VentanaProducto), donde se
// elige talla y color o se pasa al personalizador (VentanaPersonalizador).
export default function TarjetaProducto({ producto, tono }) {
  const { agregar } = useCarrito()
  // Ventana abierta: null (ninguna), 'producto' o 'personalizar'
  const [ventana, setVentana] = useState(null)
  // true por un momento después de agregar: el botón muestra ✓ "Agregado"
  const [agregado, setAgregado] = useState(false)
  const temporizador = useRef(null)

  const marcarAgregado = () => {
    setAgregado(true)
    clearTimeout(temporizador.current)
    temporizador.current = setTimeout(() => setAgregado(false), 1200)
  }
  // Si la tarjeta desaparece (ej. al cambiar el filtro), se cancela el temporizador
  useEffect(() => () => clearTimeout(temporizador.current), [])

  const personalizable = sePuedePersonalizar(producto)
  const icono = CATEGORIAS.find((c) => c.id === producto.categoria)?.icono
  // ¿Hay algo que elegir? (tallas o más de un color)
  const tieneOpciones = producto.tallas?.length > 0 || producto.colores?.length > 1

  const alTocar = () => {
    if (tieneOpciones) setVentana('producto')
    // Sin nada que elegir: se agrega directo con su único color (si tiene)
    else {
      agregar(producto, '', producto.colores?.[0]?.nombre || '')
      marcarAgregado()
    }
  }

  return (
    <article className="producto">
      {/* Tocar la foto abre la ventana del producto (con teclado se usa el botón) */}
      <div className="producto__foto" onClick={() => setVentana('producto')}>
        <Imagen src={producto.imagen} alt={producto.nombre} icono={icono} tono={tono} />
        {producto.etiqueta && (
          // "Nuevo" va en amarillo, "Oferta" en magenta; cualquier otra cinta (ej. "Más vendido") va en negro
          <span className={`producto__etiqueta ${CINTAS[producto.etiqueta] || ''}`}>
            {producto.etiqueta}
          </span>
        )}
      </div>

      <div className="producto__cuerpo">
        <h3 className="producto__nombre">{producto.nombre}</h3>
        <Precio producto={producto} />

        {personalizable ? (
          // Todo el catálogo se puede personalizar: el botón abre el personalizador directo.
          // (Tocar la foto abre la ventana del producto, donde también se puede agregar tal cual.)
          <button
            type="button"
            className={`boton boton--bloque producto__boton ${agregado ? 'producto__boton--listo' : ''}`}
            onClick={() => setVentana('personalizar')}
            aria-haspopup="dialog"
          >
            <Icono nombre={agregado ? 'listo' : 'pincel'} tamano={18} />
            {agregado ? 'Agregado' : 'Personalizar'}
            <span className="solo-lector"> {producto.nombre}</span>
          </button>
        ) : (
          <button
            type="button"
            className={`boton boton--bloque producto__boton ${agregado ? 'producto__boton--listo' : ''}`}
            onClick={alTocar}
            aria-haspopup={tieneOpciones ? 'dialog' : undefined}
          >
            {/* Si hay talla o color por elegir, se abre la ventana de opciones; si no, se agrega directo */}
            <Icono nombre={agregado ? 'listo' : 'mas'} tamano={18} />
            {agregado ? 'Agregado' : 'Agregar'}
            <span className="solo-lector">{tieneOpciones ? ` ${producto.nombre} (elegir talla o color)` : ` ${producto.nombre} al pedido`}</span>
          </button>
        )}
      </div>

      {ventana === 'producto' && (
        <VentanaProducto
          producto={producto}
          icono={icono}
          tono={tono}
          alCerrar={() => setVentana(null)}
          alAgregado={marcarAgregado}
          alPersonalizar={personalizable ? () => setVentana('personalizar') : undefined}
        />
      )}
      {ventana === 'personalizar' && (
        <VentanaPersonalizador producto={producto} alCerrar={() => setVentana(null)} alAgregado={marcarAgregado} />
      )}
    </article>
  )
}
