import { useEffect, useRef, useState } from 'react'
import { DIAPOSITIVAS } from '../data/tienda.js'
import { enlaceWhatsApp } from '../utils/whatsapp.js'
import Icono from './Icono.jsx'
import Imagen from './Imagen.jsx'
import Manchas from './Manchas.jsx'
import './Carrusel.css'

const TIEMPO_ENTRE_DIAPOSITIVAS = 5000 // 5 segundos
const DISTANCIA_MINIMA_DESLIZAR = 50 // píxeles que hay que mover el dedo

// ¿La persona pidió "reducir movimiento" en su sistema? Entonces no avanza solo.
const reducirMovimiento =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Carrusel() {
  const total = DIAPOSITIVAS.length
  const [actual, setActual] = useState(0)
  const [enPausa, setEnPausa] = useState(false) // pausa por mouse encima o foco
  const [detenido, setDetenido] = useState(reducirMovimiento) // pausa con el botón
  const inicioToque = useRef(null)

  const irA = (indice) => setActual((indice + total) % total) // da la vuelta al llegar al final
  const siguiente = () => irA(actual + 1)
  const anterior = () => irA(actual - 1)

  // Avance automático. Se reinicia cada vez que cambia la diapositiva,
  // así si la persona toca una flecha, cuenta 5 segundos desde ahí.
  useEffect(() => {
    if (enPausa || detenido || total < 2) return
    const temporizador = setTimeout(() => setActual((a) => (a + 1) % total), TIEMPO_ENTRE_DIAPOSITIVAS)
    return () => clearTimeout(temporizador)
  }, [actual, enPausa, detenido, total])

  // Deslizar con el dedo en el celular
  const alTocar = (e) => {
    inicioToque.current = e.touches[0].clientX
  }
  const alSoltar = (e) => {
    if (inicioToque.current === null) return
    const distancia = e.changedTouches[0].clientX - inicioToque.current
    if (distancia > DISTANCIA_MINIMA_DESLIZAR) anterior()
    if (distancia < -DISTANCIA_MINIMA_DESLIZAR) siguiente()
    inicioToque.current = null
  }

  // Flechas del teclado cuando el foco está dentro del carrusel
  const alPresionarTecla = (e) => {
    if (e.key === 'ArrowRight') siguiente()
    if (e.key === 'ArrowLeft') anterior()
  }

  return (
    <section
      id="inicio"
      className="carrusel"
      aria-roledescription="carrusel"
      aria-label="Promociones de SUBLIARTE"
      onMouseEnter={() => setEnPausa(true)}
      onMouseLeave={() => setEnPausa(false)}
      onFocus={() => setEnPausa(true)}
      onBlur={() => setEnPausa(false)}
      onKeyDown={alPresionarTecla}
      onTouchStart={alTocar}
      onTouchEnd={alSoltar}
    >
      <div className="carrusel__pista" style={{ transform: `translateX(-${actual * 100}%)` }}>
        {DIAPOSITIVAS.map((d, i) => (
          <div
            key={d.id}
            className={`carrusel__diapositiva carrusel__diapositiva--${i % 3}`}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${i + 1} de ${total}`}
            aria-hidden={i !== actual}
            inert={i !== actual ? true : undefined}
          >
            {/* Manchas de pintura en todas las diapositivas (para quitarlas en una: manchas: false) */}
            {d.manchas !== false && <Manchas />}
            <div className="contenedor carrusel__contenido">
              <div className="carrusel__texto">
                {/* Solo la primera diapositiva es el título principal (h1) de la página */}
                {i === 0 ? <h1>{d.titulo}</h1> : <h2>{d.titulo}</h2>}
                <p>{d.texto}</p>
                <a className="boton boton--whatsapp" href={enlaceWhatsApp(d.mensaje)} target="_blank" rel="noopener noreferrer">
                  <Icono nombre="whatsapp" />
                  Cotiza por WhatsApp
                </a>
              </div>
              <div className="carrusel__visual">
                <Imagen src={d.imagen} alt={d.alt} icono={d.icono} tono={i} perezosa={i !== 0} className="carrusel__imagen" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {total > 1 && (
        <>
          <button type="button" className="carrusel__flecha carrusel__flecha--izq" onClick={anterior}>
            <Icono nombre="izquierda" />
            <span className="solo-lector">Diapositiva anterior</span>
          </button>
          <button type="button" className="carrusel__flecha carrusel__flecha--der" onClick={siguiente}>
            <Icono nombre="derecha" />
            <span className="solo-lector">Diapositiva siguiente</span>
          </button>

          <div className="carrusel__controles">
            <button type="button" className="carrusel__pausa" onClick={() => setDetenido(!detenido)}>
              <Icono nombre={detenido ? 'play' : 'pausa'} tamano={16} />
              <span className="solo-lector">{detenido ? 'Reanudar carrusel' : 'Pausar carrusel'}</span>
            </button>
            <div className="carrusel__puntos">
              {DIAPOSITIVAS.map((d, i) => (
                <button
                  type="button"
                  key={d.id}
                  className={`carrusel__punto ${i === actual ? 'carrusel__punto--activo' : ''}`}
                  aria-label={`Ir a la diapositiva ${i + 1}: ${d.titulo}`}
                  aria-current={i === actual ? 'true' : undefined}
                  onClick={() => irA(i)}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  )
}
