import { useEffect, useRef, useState } from 'react'
import { useCarrito } from '../context/CarritoContext.jsx'
import { useDialogo } from '../hooks/useDialogo.js'
import { formatearPrecio } from '../utils/formato.js'
import { enlaceWhatsApp, mensajePedido } from '../utils/whatsapp.js'
import Icono from './Icono.jsx'
import './CarritoPanel.css'

// Panel lateral con el pedido. Desde aquí se envía todo por WhatsApp.
export default function CarritoPanel() {
  const carrito = useCarrito()
  const ref = useDialogo(carrito.abierto, carrito.cerrar)
  const vacio = carrito.items.length === 0

  // Confirmación antes de vaciar: se pregunta dentro del panel (sin ventanas del navegador)
  const [confirmando, setConfirmando] = useState(false)
  const refVaciar = useRef(null)
  const refNo = useRef(null)
  const refCerrar = useRef(null)

  // Al aparecer la pregunta, el foco va a "No" (la opción segura)
  useEffect(() => {
    if (confirmando) refNo.current?.focus()
  }, [confirmando])

  // Si se cierra el panel, la pregunta se olvida
  useEffect(() => {
    if (!carrito.abierto) setConfirmando(false)
  }, [carrito.abierto])

  const cancelarVaciar = () => {
    setConfirmando(false)
    // Devuelve el foco al botón "Vaciar pedido" cuando vuelve a aparecer
    setTimeout(() => refVaciar.current?.focus(), 0)
  }

  const confirmarVaciar = () => {
    carrito.vaciar()
    setConfirmando(false)
    refCerrar.current?.focus() // el botón de vaciar desaparece: el foco pasa a "Cerrar"
  }

  return (
    <div className={`carrito ${carrito.abierto ? 'carrito--abierto' : ''}`} inert={!carrito.abierto ? true : undefined}>
      {/* Fondo oscuro: al tocarlo se cierra el panel */}
      <div className="carrito__fondo" onClick={carrito.cerrar} aria-hidden="true" />

      <aside ref={ref} className="carrito__panel" role="dialog" aria-modal="true" aria-labelledby="titulo-carrito">
        <div className="carrito__encabezado">
          <h2 id="titulo-carrito">Tu pedido</h2>
          <button type="button" className="carrito__cerrar" onClick={carrito.cerrar} ref={refCerrar}>
            <Icono nombre="cerrar" />
            <span className="solo-lector">Cerrar pedido</span>
          </button>
        </div>

        {vacio ? (
          <div className="carrito__vacio">
            <Icono nombre="carrito" tamano={56} grosor={1.5} />
            <p>Tu pedido está vacío.</p>
            <a href="#catalogo" className="boton boton--borde" onClick={carrito.cerrar}>
              Ver catálogo
            </a>
          </div>
        ) : (
          <>
            <ul className="carrito__lista">
              {carrito.items.map((item) => (
                <li key={item.clave} className="carrito__item">
                  <div className="carrito__info">
                    <p className="carrito__nombre">{item.nombre}</p>
                    <p className="carrito__detalle">
                      {[item.talla && `${item.nombreTalla || 'Talla'}: ${item.talla}`, item.color && `Color: ${item.color}`]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <p className="carrito__precio">{formatearPrecio(item.precio * item.cantidad)}</p>
                  </div>

                  <div className="carrito__acciones">
                    <div className="cantidad" role="group" aria-label={`Cantidad de ${item.nombre}`}>
                      <button
                        type="button"
                        onClick={() => carrito.cambiarCantidad(item.clave, -1)}
                        disabled={item.cantidad <= 1}
                      >
                        <Icono nombre="menos" tamano={16} />
                        <span className="solo-lector">Quitar una unidad</span>
                      </button>
                      <span className="cantidad__numero" aria-live="polite">
                        {item.cantidad}
                      </span>
                      <button type="button" onClick={() => carrito.cambiarCantidad(item.clave, 1)}>
                        <Icono nombre="mas" tamano={16} />
                        <span className="solo-lector">Agregar una unidad</span>
                      </button>
                    </div>
                    <button type="button" className="carrito__quitar" onClick={() => carrito.quitar(item.clave)}>
                      <Icono nombre="basura" tamano={18} />
                      <span className="solo-lector">Quitar {item.nombre} del pedido</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="carrito__pie">
              <p className="carrito__total">
                <span>Total estimado</span>
                <strong>{formatearPrecio(carrito.total)}</strong>
              </p>
              <p className="carrito__nota">
                El precio final se confirma por WhatsApp según tu diseño y la cantidad. El envío se cotiza aparte.
              </p>
              <a
                className="boton boton--whatsapp boton--bloque"
                href={enlaceWhatsApp(mensajePedido(carrito.items, carrito.total))}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icono nombre="whatsapp" />
                Enviar pedido por WhatsApp
              </a>
              {confirmando ? (
                <div className="carrito__confirmar" role="group" aria-labelledby="pregunta-vaciar">
                  <p id="pregunta-vaciar">¿Seguro que quieres vaciar todo el pedido?</p>
                  <div className="carrito__confirmar-botones">
                    <button type="button" className="boton boton--borde" onClick={cancelarVaciar} ref={refNo}>
                      No, conservar
                    </button>
                    <button type="button" className="boton carrito__si-vaciar" onClick={confirmarVaciar}>
                      Sí, vaciar
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className="carrito__vaciar" onClick={() => setConfirmando(true)} ref={refVaciar}>
                  Vaciar pedido
                </button>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
