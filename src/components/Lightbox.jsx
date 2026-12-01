import { useEffect } from 'react'
import { useDialogo } from '../hooks/useDialogo.js'
import Icono from './Icono.jsx'
import Imagen from './Imagen.jsx'
import './Lightbox.css'

// Muestra una foto en grande, con flechas para pasar a la anterior o siguiente.
export default function Lightbox({ fotos, indice, alCambiar, alCerrar }) {
  const ref = useDialogo(true, alCerrar)
  const foto = fotos[indice]
  const anterior = () => alCambiar((indice - 1 + fotos.length) % fotos.length)
  const siguiente = () => alCambiar((indice + 1) % fotos.length)

  // Flechas del teclado para pasar fotos
  useEffect(() => {
    const alPresionar = (e) => {
      if (e.key === 'ArrowLeft') anterior()
      if (e.key === 'ArrowRight') siguiente()
    }
    document.addEventListener('keydown', alPresionar)
    return () => document.removeEventListener('keydown', alPresionar)
  })

  return (
    <div className="lightbox" onClick={alCerrar}>
      <div
        ref={ref}
        className="lightbox__ventana"
        role="dialog"
        aria-modal="true"
        aria-label={`Foto ${indice + 1} de ${fotos.length}: ${foto.titulo}`}
        onClick={(e) => e.stopPropagation()} // tocar la foto no cierra; tocar el fondo sí
      >
        <button type="button" className="lightbox__boton lightbox__cerrar" onClick={alCerrar}>
          <Icono nombre="cerrar" />
          <span className="solo-lector">Cerrar</span>
        </button>

        <figure className="lightbox__figura">
          <div className="lightbox__foto">
            <Imagen src={foto.imagen} alt={foto.alt} tono={indice} perezosa={false} />
          </div>
          <figcaption>
            {foto.titulo} <span>({indice + 1} / {fotos.length})</span>
          </figcaption>
        </figure>

        <button type="button" className="lightbox__boton lightbox__flecha lightbox__flecha--izq" onClick={anterior}>
          <Icono nombre="izquierda" />
          <span className="solo-lector">Foto anterior</span>
        </button>
        <button type="button" className="lightbox__boton lightbox__flecha lightbox__flecha--der" onClick={siguiente}>
          <Icono nombre="derecha" />
          <span className="solo-lector">Foto siguiente</span>
        </button>
      </div>
    </div>
  )
}
