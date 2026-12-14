import { useEffect, useRef, useState } from 'react'
import { DIAPOSITIVAS, NEGOCIO } from '../data/tienda.js'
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

// Pone el subrayado amarillo detrás de la parte del título indicada en "resaltar".
// Si "resaltar" está vacío o no aparece en el título, lo deja igual.
function tituloResaltado(titulo, resaltar) {
  if (!resaltar || !titulo.includes(resaltar)) return titulo
  const [antes, ...despues] = titulo.split(resaltar)
  return (
    <>
      {antes}
      <span className="carrusel__resaltado">{resaltar}</span>
      {despues.join(resaltar)}
    </>
  )
}

// Parte un texto en palabras, cada una en un <span> (para darle color y movimiento con CSS)
function palabrasDeColores(texto) {
  return texto.split(' ').map((palabra, n, todas) => (
    <span key={n} style={{ '--n': n }}>
      {n < todas.length - 1 ? `${palabra} ` : palabra}
    </span>
  ))
}

export default function Carrusel() {
  const total = DIAPOSITIVAS.length
  // Carrusel "infinito": se pone una copia de la última diapositiva al principio
  // y una copia de la primera al final. Así, al pasar de la última a la primera,
  // la pista sigue corriendo hacia el mismo lado en vez de devolverse.
  const conCopias = total > 1
  const diapositivas = conCopias ? [DIAPOSITIVAS[total - 1], ...DIAPOSITIVAS, DIAPOSITIVAS[0]] : DIAPOSITIVAS

  // "posicion" es el lugar en la pista (contando las copias).
  // La primera diapositiva real está en la posición 1 (la 0 es una copia).
  const [posicion, setPosicion] = useState(conCopias ? 1 : 0)
  const [animar, setAnimar] = useState(true) // se apaga un instante al saltar de la copia a la real
  const [enPausa, setEnPausa] = useState(false) // pausa por mouse encima o foco
  const [detenido, setDetenido] = useState(reducirMovimiento) // pausa con el botón
  const inicioToque = useRef(null)

  // Número de la diapositiva real que se está viendo (0, 1, 2…)
  const actual = conCopias ? (posicion - 1 + total) % total : 0

  const irA = (indice) => {
    setAnimar(true)
    setPosicion(indice + 1)
  }
  // Math.min / Math.max: no deja pasar más allá de las copias si hacen clic muy rápido
  const siguiente = () => {
    setAnimar(true)
    setPosicion((p) => Math.min(p + 1, total + 1))
  }
  const anterior = () => {
    setAnimar(true)
    setPosicion((p) => Math.max(p - 1, 0))
  }

  // Cuando termina el movimiento y quedamos sobre una copia, saltamos sin
  // animación a la diapositiva real igual. La persona no nota el salto.
  const alTerminarMovimiento = (e) => {
    if (e.target !== e.currentTarget) return // ignora transiciones de botones u otros hijos
    if (posicion === total + 1) {
      setAnimar(false)
      setPosicion(1)
    } else if (posicion === 0) {
      setAnimar(false)
      setPosicion(total)
    }
  }

  // Avance automático. Se reinicia cada vez que cambia la diapositiva,
  // así si la persona toca una flecha, cuenta 5 segundos desde ahí.
  useEffect(() => {
    if (enPausa || detenido || total < 2) return
    const temporizador = setTimeout(siguiente, TIEMPO_ENTRE_DIAPOSITIVAS)
    return () => clearTimeout(temporizador)
  }, [posicion, enPausa, detenido, total])

  // Deslizar con el dedo (celular) o arrastrando con el mouse (computador)
  const empezar = (x) => {
    inicioToque.current = x
  }
  const terminar = (x) => {
    if (inicioToque.current === null) return
    const distancia = x - inicioToque.current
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
      onMouseLeave={() => {
        setEnPausa(false)
        inicioToque.current = null // si suelta el mouse fuera del carrusel, no cuenta
      }}
      onFocus={() => setEnPausa(true)}
      onBlur={() => setEnPausa(false)}
      onKeyDown={alPresionarTecla}
      onTouchStart={(e) => empezar(e.touches[0].clientX)}
      onTouchEnd={(e) => terminar(e.changedTouches[0].clientX)}
      onMouseDown={(e) => e.button === 0 && empezar(e.clientX)}
      onMouseUp={(e) => terminar(e.clientX)}
      onDragStart={(e) => e.preventDefault()} // que el navegador no "agarre" la foto como archivo
    >
      {/* Título principal de la página (h1). Va fuera de las diapositivas para que no se esconda
          cuando el carrusel cambia; solo lo leen Google y los lectores de pantalla. */}
      <h1 className="solo-lector">
        {NEGOCIO.nombre}: {NEGOCIO.eslogan}. Estampados por sublimación y DTF en {NEGOCIO.ciudad}
      </h1>
      <div
        className="carrusel__pista"
        style={{ transform: `translateX(-${posicion * 100}%)`, transition: animar ? undefined : 'none' }}
        onTransitionEnd={alTerminarMovimiento}
      >
        {diapositivas.map((d, lugar) => {
          // "i" es el número de la diapositiva real; las copias repiten el de su original
          const i = conCopias ? (lugar - 1 + total) % total : lugar
          const esCopia = conCopias && (lugar === 0 || lugar === total + 1)
          const visible = lugar === posicion
          const esEslogan = d.titulo === NEGOCIO.eslogan
          // Título con palabras de colores (si es el eslogan) o con su subrayado amarillo
          const titulo = esEslogan ? palabrasDeColores(d.titulo) : tituloResaltado(d.titulo, d.resaltar)
          const claseTitulo = esEslogan ? 'carrusel__palabras' : undefined
          return (
            <div
              key={esCopia ? `${d.id}-copia-${lugar}` : d.id}
              className={`carrusel__diapositiva carrusel__diapositiva--${i % 3}`}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${total}`}
              aria-hidden={!visible}
              inert={!visible ? true : undefined}
            >
              {/* Manchas de pintura en todas las diapositivas (para quitarlas en una: manchas: false) */}
              {d.manchas !== false && <Manchas />}
              <div className="contenedor carrusel__contenido">
                <div className="carrusel__texto">
                  {/* Si el título es el mismo eslogan, el título lleva las palabras de colores (ver abajo);
                      si no, el eslogan sale pequeño arriba del título */}
                  {!esEslogan && <p className="carrusel__eslogan carrusel__palabras">{palabrasDeColores(NEGOCIO.eslogan)}</p>}
                  {/* Las copias del carrusel infinito usan un div con el mismo estilo,
                      así Google no las lee como títulos repetidos. */}
                  {esCopia ? (
                    <div className={`carrusel__titulo ${claseTitulo || ''}`}>{titulo}</div>
                  ) : (
                    <h2 className={claseTitulo}>{titulo}</h2>
                  )}
                  <p>{d.texto}</p>
                  <a className="boton boton--whatsapp" href={enlaceWhatsApp(d.mensaje)} target="_blank" rel="noopener noreferrer">
                    <Icono nombre="whatsapp" />
                    Cotiza por WhatsApp
                  </a>
                </div>
                {/* Marco blanco de la foto con burbujas de colores detrás (solo adorno) */}
                <div className="carrusel__marco">
                  <span className="carrusel__burbujas" aria-hidden="true">
                    <span /><span /><span /><span />
                  </span>
                  <div className="carrusel__visual">
                    <Imagen src={d.imagen} alt={d.alt} icono={d.icono} tono={i} perezosa={i !== 0 || esCopia} className="carrusel__imagen" />
                  </div>
                </div>
              </div>
            </div>
          )
        })}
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
