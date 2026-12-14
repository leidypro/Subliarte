import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDialogo } from '../hooks/useDialogo.js'
import Icono from './Icono.jsx'
import './RecortarImagen.css'

/* =====================================================================
   RECORTAR IMAGEN (personalizador)
   Ventana con la imagen que subió el cliente y un recuadro que marca la
   parte que se queda. El recuadro se mueve arrastrándolo y cambia de tamaño
   con las esquinas (dedo o mouse). Con el teclado: flechas = mover,
   Mayúscula + flechas = cambiar el tamaño.
   Siempre se recorta sobre la imagen ORIGINAL, así se puede volver a ajustar
   o quitar el recorte ("Toda la imagen").
   Props:
   - archivo:   la imagen original (File)
   - corte:     recorte anterior { x, y, w, h } (partes de 0 a 1) o null
   - alAplicar: recibe { archivo, corte }. archivo = null si se deja toda la imagen
   - alCerrar
   El recorte se hace en el navegador (canvas), con la resolución completa:
   la imagen no sale del dispositivo.
   ===================================================================== */

const TODA = { x: 0, y: 0, w: 1, h: 1 }
const MINIMO = 0.05 // el recuadro no puede ser más pequeño que el 5 % de la imagen
const PASO = 0.02 // cuánto se mueve con cada flecha del teclado
const ESQUINAS = ['nw', 'ne', 'sw', 'se']

// Mantiene un número entre un mínimo y un máximo
const entre = (n, min, max) => Math.min(max, Math.max(min, n))

// Nuevo recuadro al mover (modo 'mover') o al tirar de una esquina ('nw', 'ne', 'sw', 'se')
function moverCorte(c, modo, dx, dy) {
  if (modo === 'mover') return { ...c, x: entre(c.x + dx, 0, 1 - c.w), y: entre(c.y + dy, 0, 1 - c.h) }
  let { x, y, w, h } = c
  if (modo.includes('w')) {
    const nx = entre(x + dx, 0, x + w - MINIMO)
    w += x - nx
    x = nx
  } else w = entre(w + dx, MINIMO, 1 - x)
  if (modo.includes('n')) {
    const ny = entre(y + dy, 0, y + h - MINIMO)
    h += y - ny
    y = ny
  } else h = entre(h + dy, MINIMO, 1 - y)
  return { x, y, w, h }
}

// ¿El recuadro es (casi) toda la imagen?
const esToda = (c) => c.x < 0.002 && c.y < 0.002 && c.w > 0.996 && c.h > 0.996

export default function RecortarImagen({ archivo, corte, alAplicar, alCerrar }) {
  const ref = useDialogo(true, alCerrar)
  const [recuadro, setRecuadro] = useState(corte || TODA)
  const [medida, setMedida] = useState(null) // { ancho, alto } en píxeles
  const [trabajando, setTrabajando] = useState(false)
  const refImagen = useRef(null)
  const arrastre = useRef(null) // { modo, inicioX, inicioY, corte, ancho, alto }

  // Muestra la imagen original (y libera la dirección al cerrar)
  const url = useMemo(() => URL.createObjectURL(archivo), [archivo])
  useEffect(() => () => URL.revokeObjectURL(url), [url])

  // ----- Arrastre con el dedo o el mouse -----
  const empezar = (modo) => (e) => {
    e.preventDefault()
    e.stopPropagation()
    const caja = refImagen.current.getBoundingClientRect()
    arrastre.current = { modo, inicioX: e.clientX, inicioY: e.clientY, corte: recuadro, ancho: caja.width, alto: caja.height }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const mover = (e) => {
    const a = arrastre.current
    if (!a) return
    setRecuadro(moverCorte(a.corte, a.modo, (e.clientX - a.inicioX) / a.ancho, (e.clientY - a.inicioY) / a.alto))
  }
  const soltar = () => {
    arrastre.current = null
  }

  // ----- Teclado: flechas mueven, Mayúscula + flechas cambian el tamaño -----
  const alTeclado = (e) => {
    const flechas = { ArrowLeft: [-PASO, 0], ArrowRight: [PASO, 0], ArrowUp: [0, -PASO], ArrowDown: [0, PASO] }
    const d = flechas[e.key]
    if (!d) return
    e.preventDefault()
    setRecuadro((c) => moverCorte(c, e.shiftKey ? 'se' : 'mover', d[0], d[1]))
  }

  // ----- Aplicar: se dibuja la parte elegida en un canvas con la resolución completa -----
  const aplicar = async () => {
    if (esToda(recuadro)) {
      alAplicar({ archivo: null, corte: null })
      return
    }
    setTrabajando(true)
    const img = refImagen.current
    const sx = Math.round(recuadro.x * img.naturalWidth)
    const sy = Math.round(recuadro.y * img.naturalHeight)
    const lienzo = document.createElement('canvas')
    lienzo.width = Math.max(1, Math.round(recuadro.w * img.naturalWidth))
    lienzo.height = Math.max(1, Math.round(recuadro.h * img.naturalHeight))
    lienzo.getContext('2d').drawImage(img, sx, sy, lienzo.width, lienzo.height, 0, 0, lienzo.width, lienzo.height)
    // JPG sigue en JPG (fotos); lo demás en PNG para no perder la transparencia
    const esJpg = archivo.type === 'image/jpeg'
    const tipo = esJpg ? 'image/jpeg' : 'image/png'
    const blob = await new Promise((listo) => lienzo.toBlob(listo, tipo, 0.95))
    setTrabajando(false)
    if (!blob) return
    const nombre = `${archivo.name.replace(/\.[^.]+$/, '')}-recorte.${esJpg ? 'jpg' : 'png'}`
    alAplicar({ archivo: new File([blob], nombre, { type: tipo }), corte: recuadro })
  }

  const pixeles = medida && `${Math.round(recuadro.w * medida.ancho)} × ${Math.round(recuadro.h * medida.alto)} px`
  const porcentaje = (n) => `${n * 100}%`
  const posicion = {
    left: porcentaje(recuadro.x),
    top: porcentaje(recuadro.y),
    width: porcentaje(recuadro.w),
    height: porcentaje(recuadro.h),
  }

  return createPortal(
    <div className="recortar" onClick={alCerrar}>
      <div
        ref={ref}
        className="recortar__caja"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recortar-titulo"
        aria-describedby="recortar-ayuda"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          // Escape cierra solo esta ventana (no el personalizador que está debajo)
          if (e.key === 'Escape') {
            e.stopPropagation()
            alCerrar()
          }
        }}
      >
        <button type="button" className="recortar__cerrar" onClick={alCerrar}>
          <Icono nombre="cerrar" />
          <span className="solo-lector">Cerrar</span>
        </button>

        <h2 id="recortar-titulo" className="recortar__titulo">
          Recortar imagen
        </h2>
        <p id="recortar-ayuda" className="recortar__ayuda">
          Arrastra el recuadro y sus esquinas para dejar solo la parte que quieres estampar.
        </p>

        <div className="recortar__lienzo">
          <div className="recortar__marco">
            <img
              ref={refImagen}
              src={url}
              alt="Tu imagen para recortar"
              className="recortar__imagen"
              draggable="false"
              onLoad={(e) => setMedida({ ancho: e.currentTarget.naturalWidth, alto: e.currentTarget.naturalHeight })}
            />
            {/* Oscurece lo que queda por fuera (va aparte para que las esquinas no se corten) */}
            <div className="recortar__sombra" aria-hidden="true">
              <div style={posicion} />
            </div>
            <div
              className="recortar__recuadro"
              style={posicion}
              tabIndex={0}
              role="group"
              aria-label="Parte que se queda. Usa las flechas para moverla y Mayúscula más flechas para cambiar su tamaño."
              onPointerDown={empezar('mover')}
              onPointerMove={mover}
              onPointerUp={soltar}
              onPointerCancel={soltar}
              onKeyDown={alTeclado}
            >
              {ESQUINAS.map((esq) => (
                <span
                  key={esq}
                  className={`recortar__esquina recortar__esquina--${esq}`}
                  aria-hidden="true"
                  onPointerDown={empezar(esq)}
                  onPointerMove={mover}
                  onPointerUp={soltar}
                  onPointerCancel={soltar}
                />
              ))}
            </div>
          </div>
        </div>

        <p className="recortar__medida">{pixeles ? `Quedará de ${pixeles}` : ' '}</p>

        <div className="recortar__acciones">
          <button type="button" className="recortar__toda" onClick={() => setRecuadro(TODA)}>
            Toda la imagen
          </button>
          <button type="button" className="boton boton--borde" onClick={alCerrar}>
            Cancelar
          </button>
          <button type="button" className="boton boton--principal" onClick={aplicar} aria-busy={trabajando} disabled={trabajando}>
            <Icono nombre="recortar" tamano={18} />
            Aplicar recorte
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
