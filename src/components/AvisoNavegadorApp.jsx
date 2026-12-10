import { useState } from 'react'
import { navegadorDeApp } from '../utils/imagenesDiseno.js'
import './Personalizador.css' // usa el mismo aviso amarillo (.perso__alerta)

/* Aviso para quien abrió la página dentro de Instagram, Facebook o TikTok.
   Esos navegadores internos no dejan compartir imágenes ni abrir pestañas,
   así que se le pide abrir la página en Chrome o Safari. Fuera de esas apps no muestra nada. */
export default function AvisoNavegadorApp() {
  const [app] = useState(navegadorDeApp)
  const [copiado, setCopiado] = useState(false)
  if (!app) return null

  const copiarEnlace = () => {
    navigator.clipboard
      ?.writeText(window.location.href)
      .then(() => setCopiado(true))
      .catch(() => {})
  }

  return (
    <div className="perso__alerta">
      <p>
        Estás viendo la página dentro de <strong>{app}</strong>. Para enviar la imagen de tu diseño, ábrela en Chrome o
        Safari: toca los tres puntos (⋯) y elige <strong>Abrir en el navegador</strong>.
      </p>
      <button type="button" className="perso__alerta-boton" onClick={copiarEnlace}>
        {copiado ? 'Enlace copiado' : 'Copiar enlace'}
      </button>
      {/* Anuncia "copiado" a lectores de pantalla */}
      <span className="solo-lector" role="status">
        {copiado ? 'Enlace de la página copiado. Pégalo en Chrome o Safari.' : ''}
      </span>
    </div>
  )
}
