import { useState } from 'react'
import Icono from './Icono.jsx'
import './Imagen.css'

/* Muestra una foto. Si todavía no hay foto (src vacío) o la foto no carga,
   muestra un marcador con los colores de la marca y el texto "Foto próximamente".
   Así la página se ve bien mientras llegan las fotos reales. */
export default function Imagen({ src, alt, icono = 'foto', className = '', tono = 0, perezosa = true }) {
  const [fallo, setFallo] = useState(false)

  if (!src || fallo) {
    return (
      <div className={`imagen-marcador imagen-marcador--tono${tono % 3} ${className}`} role="img" aria-label={alt}>
        <span className="imagen-marcador__icono">
          <Icono nombre={icono} tamano={44} grosor={1.6} />
        </span>
        <span className="imagen-marcador__texto" aria-hidden="true">Foto próximamente</span>
      </div>
    )
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading={perezosa ? 'lazy' : 'eager'}
      decoding="async"
      onError={() => setFallo(true)}
    />
  )
}
