import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { NEGOCIO } from '../data/tienda.js'
import { useDialogo } from '../hooks/useDialogo.js'
import { descargar } from '../utils/imagenesDiseno.js'
import Icono from './Icono.jsx'
import './EnviarDiseno.css'

/* =====================================================================
   ÚLTIMO PASO: ENVIAR EL DISEÑO (computador)
   Un enlace de WhatsApp solo puede llevar texto, no imágenes. Esta
   ventana guía al cliente en 3 pasos:
   1. Copiar la imagen del diseño (o descargarla)
   2. Abrir el chat (el mensaje ya va escrito)
   3. Pegarla en el chat con Ctrl + V
   WhatsApp Web y WhatsApp para computador aceptan imágenes pegadas.
   Props: imagenes [{ blob, nombre }], enlace (wa.me), alCerrar
   Las imágenes que no son PNG (los originales del cliente, ej. JPG) solo se
   descargan: el portapapeles del navegador solo acepta PNG.
   ===================================================================== */

// ¿El navegador deja copiar imágenes? (Chrome, Edge, Safari y Firefox recientes)
const sePuedeCopiarImagen = () => Boolean(window.ClipboardItem && navigator.clipboard?.write)

export default function EnviarDiseno({ imagenes, enlace, alCerrar }) {
  const ref = useDialogo(true, alCerrar)
  const [copiada, setCopiada] = useState(null) // índice de la imagen copiada
  const [errorCopia, setErrorCopia] = useState(false)
  const puedeCopiar = sePuedeCopiarImagen() && !errorCopia
  const esMac = /Mac/i.test(navigator.platform || navigator.userAgent)
  const pegar = esMac ? '⌘ + V' : 'Ctrl + V'
  const varias = imagenes.length > 1
  const hayOriginales = imagenes.some((img) => img.blob.type !== 'image/png')

  // Miniaturas (se liberan al cerrar)
  const miniaturas = useMemo(() => imagenes.map((img) => URL.createObjectURL(img.blob)), [imagenes])
  useEffect(() => () => miniaturas.forEach((url) => URL.revokeObjectURL(url)), [miniaturas])

  const copiar = async (i) => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': imagenes[i].blob })])
      setCopiada(i)
    } catch {
      // Si el navegador no deja, se ofrece descargarla
      setErrorCopia(true)
    }
  }

  return createPortal(
    <div className="enviar" onClick={alCerrar}>
      <div
        ref={ref}
        className="enviar__caja"
        role="dialog"
        aria-modal="true"
        aria-labelledby="enviar-titulo"
        aria-describedby="enviar-texto"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          // Escape cierra solo esta ventana (no la que está debajo)
          if (e.key === 'Escape') {
            e.stopPropagation()
            alCerrar()
          }
        }}
      >
        <button type="button" className="enviar__cerrar" onClick={alCerrar}>
          <Icono nombre="cerrar" />
          <span className="solo-lector">Cerrar</span>
        </button>

        <h2 id="enviar-titulo" className="enviar__titulo">
          Último paso: envía tu diseño
        </h2>
        <p id="enviar-texto" className="enviar__texto">
          WhatsApp no deja que una página adjunte imágenes sola. Son 3 pasos rápidos:
        </p>

        <ol className="enviar__pasos">
          <li>
            <span className="enviar__numero" aria-hidden="true">1</span>
            <div className="enviar__paso">
              <strong>
                {puedeCopiar ? `Copia ${varias ? 'una imagen' : 'la imagen'}` : `Descarga ${varias ? 'las imágenes' : 'la imagen'}`}
              </strong>
              <ul className="enviar__imagenes">
                {imagenes.map((img, i) => (
                  <li key={`${i}-${img.nombre}`} className="enviar__imagen">
                    <img src={miniaturas[i]} alt={img.zona ? `Imagen original (${img.zona.toLowerCase()})` : `Diseño ${i + 1}`} />
                    <div className="enviar__botones">
                      {puedeCopiar && img.blob.type === 'image/png' && (
                        <button
                          type="button"
                          className={`enviar__boton ${copiada === i ? 'enviar__boton--listo' : ''}`}
                          onClick={() => copiar(i)}
                        >
                          <Icono nombre={copiada === i ? 'listo' : 'capas'} tamano={16} />
                          {copiada === i ? 'Copiada' : 'Copiar'}
                          {varias && <span className="solo-lector"> diseño {i + 1}</span>}
                        </button>
                      )}
                      <button
                        type="button"
                        className="enviar__boton enviar__boton--suave"
                        onClick={() => descargar(img.blob, img.nombre)}
                      >
                        Descargar
                        {varias && <span className="solo-lector"> diseño {i + 1}</span>}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              {/* Anuncia "copiada" a lectores de pantalla */}
              <p className="solo-lector" role="status">
                {copiada !== null ? 'Imagen copiada. Ahora abre WhatsApp y pégala.' : ''}
              </p>
            </div>
          </li>
          <li>
            <span className="enviar__numero" aria-hidden="true">2</span>
            <div className="enviar__paso">
              <strong>Abre el chat de {NEGOCIO.nombre}</strong>
              <span>El mensaje con tu pedido ya va escrito.</span>
              <a className="boton boton--whatsapp enviar__whatsapp" href={enlace} target="_blank" rel="noopener noreferrer">
                <Icono nombre="whatsapp" tamano={20} />
                Abrir WhatsApp
              </a>
            </div>
          </li>
          <li>
            <span className="enviar__numero" aria-hidden="true">3</span>
            <div className="enviar__paso">
              <strong>
                {puedeCopiar ? (
                  <>
                    Pega la imagen con <kbd>{pegar}</kbd> y envía
                  </>
                ) : (
                  'Adjunta la imagen descargada y envía'
                )}
              </strong>
              {varias && <span>Si son varias, copia y pega una por una.</span>}
              {hayOriginales && <span>Las imágenes originales (para imprimir con buena calidad) descárgalas y adjúntalas en el chat.</span>}
            </div>
          </li>
        </ol>
      </div>
    </div>,
    document.body,
  )
}
