import { useEffect, useRef, useState } from 'react'
import { NEGOCIO, PERSONALIZADOR } from '../data/tienda.js'
import { useCarrito } from '../context/CarritoContext.jsx'
import { useDialogo } from '../hooks/useDialogo.js'
import { formatearPrecio } from '../utils/formato.js'
import { enlaceWhatsApp, idDiseno, mensajePedido, textosPersonalizacion } from '../utils/whatsapp.js'
import { archivosParaCompartir, compartir, esCelular } from '../utils/imagenesDiseno.js'
import { abrirPestanaEspera, estaSubido, subidaActiva, subirDiseno } from '../utils/subirImagen.js'
import EnviarDiseno from './EnviarDiseno.jsx'
import AvisoNavegadorApp from './AvisoNavegadorApp.jsx'
import Icono from './Icono.jsx'
import './CarritoPanel.css'

// Panel lateral con el pedido. Cada producto tiene una casilla para elegir
// si entra en la cotización; solo los marcados se envían por WhatsApp.
export default function CarritoPanel() {
  const carrito = useCarrito()
  const ref = useDialogo(carrito.abierto, carrito.cerrar)
  const vacio = carrito.items.length === 0
  const { seleccionados } = carrito
  const todosMarcados = seleccionados.length === carrito.items.length
  const [errorEnvio, setErrorEnvio] = useState('')
  const [guiaEnvio, setGuiaEnvio] = useState(false) // ventana "Último paso: envía tu diseño"

  // PNG de los diseños marcados que todavía están en memoria (se pierden al recargar la página)
  const imagenesParaEnviar = {}
  seleccionados.forEach((item) => {
    const imagen = carrito.imagenes[idDiseno(item)]
    if (imagen) imagenesParaEnviar[idDiseno(item)] = imagen
  })
  const cantidadImagenes = Object.keys(imagenesParaEnviar).length
  // ¿Todas las imágenes ya están subidas a internet? Entonces el mensaje lleva sus enlaces
  const conEnlaces = cantidadImagenes > 0 && Object.values(imagenesParaEnviar).every(estaSubido)

  const mensaje = mensajePedido(seleccionados, { imagenes: imagenesParaEnviar })
  const enlace = enlaceWhatsApp(mensaje)
  // En el celular las imágenes (maquetas y originales) se envían junto con el mensaje (menú "Compartir")
  const archivos = archivosParaCompartir(Object.values(imagenesParaEnviar))
  const conCompartir = archivos.length > 0

  const alEnviar = (e) => {
    if (seleccionados.length === 0) {
      e.preventDefault()
      setErrorEnvio('Marca al menos un producto para cotizar.')
      return
    }
    if (cantidadImagenes === 0) return // solo texto: el enlace abre WhatsApp
    if (conEnlaces) return // imágenes ya subidas: el enlace abre el chat con los enlaces en el mensaje
    e.preventDefault()
    if (subidaActiva) {
      // Sube las imágenes que falten y abre el chat de SUBLIARTE con sus enlaces (celular y computador).
      // En el computador la pestaña se abre ya (dentro del clic) para que el navegador no la bloquee;
      // en el celular WhatsApp se abre desde esta misma página.
      const pestana = esCelular() ? null : abrirPestanaEspera()
      const ids = Object.keys(imagenesParaEnviar)
      Promise.all(ids.map((id) => subirDiseno(imagenesParaEnviar[id])))
        .then((subidos) => {
          const conUrl = {}
          ids.forEach((id, i) => {
            conUrl[id] = subidos[i]
            carrito.guardarImagen(id, subidos[i])
          })
          const enlaceConImagenes = enlaceWhatsApp(mensajePedido(seleccionados, { imagenes: conUrl }))
          if (pestana) pestana.location.href = enlaceConImagenes
          else window.location.href = enlaceConImagenes
        })
        .catch(() => {
          // Si no se pudo subir: en el celular, menú "Compartir"; si tampoco, la guía para copiar y pegar
          pestana?.close()
          if (conCompartir) compartir(archivos, mensaje).then((resultado) => resultado === 'error' && setGuiaEnvio(true))
          else setGuiaEnvio(true)
        })
    } else if (conCompartir) {
      // Celular sin subida configurada: imágenes + mensaje de una vez. Si falla, se muestra la guía.
      compartir(archivos, mensaje).then((resultado) => resultado === 'error' && setGuiaEnvio(true))
    } else {
      // Computador: guía para copiar la imagen, abrir el chat y pegarla
      setGuiaEnvio(true)
    }
  }

  // Confirmación antes de vaciar: una tarjeta encima del panel (sin ventanas del navegador)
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
    // El botón de vaciar desaparece: el foco pasa a "Cerrar" (cuando el panel deja de estar inerte)
    setTimeout(() => refCerrar.current?.focus(), 0)
  }

  // Escape cierra solo la tarjeta de confirmación, no todo el panel
  const teclaEnConfirmacion = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      cancelarVaciar()
    }
  }

  return (
    <div className={`carrito ${carrito.abierto ? 'carrito--abierto' : ''}`} inert={!carrito.abierto ? true : undefined}>
      {/* Fondo oscuro: al tocarlo se cierra el panel */}
      <div className="carrito__fondo" onClick={carrito.cerrar} aria-hidden="true" />

      <aside ref={ref} className="carrito__panel" role="dialog" aria-modal="true" aria-labelledby="titulo-carrito">
        {/* Mientras se confirma, el contenido de atrás queda inerte (no se puede tocar ni enfocar) */}
        <div className="carrito__contenido" inert={confirmando ? true : undefined}>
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
            {/* Marcar o desmarcar todo de una vez */}
            <div className="carrito__seleccion">
              <span>
                {seleccionados.length} de {carrito.items.length} para cotizar
              </span>
              <button
                type="button"
                onClick={() => {
                  carrito.seleccionarTodo(!todosMarcados)
                  setErrorEnvio('')
                }}
              >
                {todosMarcados ? 'Desmarcar todo' : 'Marcar todo'}
              </button>
            </div>
            <ul className="carrito__lista">
              {carrito.items.map((item) => (
                <li
                  key={item.clave}
                  className={`carrito__item ${item.seleccionado === false ? 'carrito__item--fuera' : ''}`}
                >
                  {/* Casilla: ¿entra en la cotización? */}
                  <label className="carrito__marcar">
                    <input
                      type="checkbox"
                      checked={item.seleccionado !== false}
                      onChange={() => {
                        carrito.alternarSeleccion(item.clave)
                        setErrorEnvio('')
                      }}
                    />
                    <span className="carrito__casilla" aria-hidden="true">
                      <Icono nombre="listo" tamano={14} />
                    </span>
                    <span className="solo-lector">
                      Cotizar {item.nombre}
                      {item.talla ? ` talla ${item.talla}` : ''}
                    </span>
                  </label>
                  <div className="carrito__info">
                    <p className="carrito__nombre">{item.nombre}</p>
                    <p className="carrito__detalle">
                      {[item.talla && `${item.nombreTalla || 'Talla'}: ${item.talla}`, item.color && `Color: ${item.color}`]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {/* Producto del personalizador: zonas, técnica, fecha y notas */}
                    {/* (se despliega al tocar, para que la lista no quede tan larga) */}
                    {item.personalizacion && (
                      <details className="carrito__personalizacion">
                        <summary>
                          <Icono nombre="pincel" tamano={14} />
                          Personalizado · ver diseño
                        </summary>
                        <ul>
                          {textosPersonalizacion(item.personalizacion).map((linea) => (
                            <li key={linea}>{linea}</li>
                          ))}
                        </ul>
                      </details>
                    )}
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
                <span>{todosMarcados ? 'Total estimado' : 'Total de lo marcado'}</span>
                <strong>{formatearPrecio(carrito.total)}</strong>
              </p>
              <p className="carrito__nota">
                El precio final se confirma por WhatsApp según tu diseño y la cantidad. El envío se cotiza aparte.
              </p>
              {errorEnvio && (
                <p className="producto__error carrito__error" role="alert">
                  {errorEnvio}
                </p>
              )}
              <a
                className="boton boton--whatsapp boton--bloque"
                href={enlace}
                target="_blank"
                rel="noopener noreferrer"
                onClick={alEnviar}
              >
                <Icono nombre="whatsapp" />
                {todosMarcados ? 'Cotizar todo por WhatsApp' : 'Cotizar lo marcado por WhatsApp'}
              </a>
              {cantidadImagenes > 0 && (
                <p className="carrito__nota carrito__nota--imagenes">
                  {conCompartir && !subidaActiva
                    ? `${cantidadImagenes === 1 ? 'La imagen' : `Las ${cantidadImagenes} imágenes`} de tu diseño se envían con el mensaje: elige WhatsApp y el chat de ${NEGOCIO.nombre}.`
                    : subidaActiva
                      ? `${cantidadImagenes === 1 ? 'La imagen' : 'Las imágenes'} de tu diseño se guarda${cantidadImagenes === 1 ? '' : 'n'} en línea y su enlace va en el mensaje.`
                      : `Incluye ${cantidadImagenes === 1 ? 'la imagen' : `${cantidadImagenes} imágenes`} de tu diseño: te mostramos cómo enviarla${cantidadImagenes === 1 ? '' : 's'}.`}{' '}
                  {PERSONALIZADOR.avisoPrivacidad}
                </p>
              )}
              {cantidadImagenes > 0 && <AvisoNavegadorApp />}
              <button type="button" className="carrito__vaciar" onClick={() => setConfirmando(true)} ref={refVaciar}>
                Vaciar pedido
              </button>
            </div>
          </>
        )}
        </div>

        {/* Tarjeta de confirmación para vaciar el pedido */}
        {confirmando && (
          <div className="confirmar" onKeyDown={teclaEnConfirmacion}>
            <div className="confirmar__fondo" onClick={cancelarVaciar} aria-hidden="true" />
            <div
              className="confirmar__tarjeta"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="confirmar-titulo"
              aria-describedby="confirmar-texto"
            >
              <span className="confirmar__icono" aria-hidden="true">
                <Icono nombre="basura" tamano={26} />
              </span>
              <h3 id="confirmar-titulo" className="confirmar__titulo">¿Vaciar tu pedido?</h3>
              <p id="confirmar-texto" className="confirmar__texto">
                Se quitarán {carrito.cantidadTotal === 1 ? '1 producto' : `${carrito.cantidadTotal} productos`} de tu
                pedido. Esta acción no se puede deshacer.
              </p>
              <div className="confirmar__botones">
                <button type="button" className="confirmar__boton confirmar__boton--cancelar" onClick={cancelarVaciar} ref={refNo}>
                  Cancelar
                </button>
                <button type="button" className="confirmar__boton confirmar__boton--peligro" onClick={confirmarVaciar}>
                  Sí, vaciar
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>

      {guiaEnvio && (
        <EnviarDiseno
          imagenes={Object.values(imagenesParaEnviar).flatMap((img) => [img, ...(img.originales || [])])}
          enlace={enlace}
          alCerrar={() => setGuiaEnvio(false)}
        />
      )}
    </div>
  )
}
