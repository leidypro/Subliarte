import { useEffect, useState } from 'react'
import { enlaceWhatsApp } from '../utils/whatsapp.js'
import Icono from './Icono.jsx'
import './BotonWhatsApp.css'

// Botón redondo de WhatsApp en la esquina inferior derecha.
// En celular aparece solo después de pasar el carrusel (que ya tiene su
// propio botón de WhatsApp), para no tapar el contenido de arriba.
export default function BotonWhatsApp() {
  const [pasoCarrusel, setPasoCarrusel] = useState(false)

  useEffect(() => {
    const revisar = () => {
      const carrusel = document.getElementById('inicio')
      const alto = carrusel ? carrusel.offsetHeight : 400
      setPasoCarrusel(window.scrollY > alto - 80)
    }
    revisar()
    window.addEventListener('scroll', revisar, { passive: true })
    return () => window.removeEventListener('scroll', revisar)
  }, [])

  // <aside>: zona aparte de la página, así los lectores de pantalla saben dónde está este botón
  return (
    <aside aria-label="Chat de WhatsApp">
      <a
        className={`boton-flotante ${pasoCarrusel ? '' : 'boton-flotante--oculto'}`}
        href={enlaceWhatsApp('¡Hola SUBLIARTE! Quiero más información.')}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icono nombre="whatsapp" tamano={30} />
        <span className="solo-lector">Escríbenos por WhatsApp (se abre en otra pestaña)</span>
      </a>
    </aside>
  )
}
