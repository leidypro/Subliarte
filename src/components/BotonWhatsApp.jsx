import { enlaceWhatsApp } from '../utils/whatsapp.js'
import Icono from './Icono.jsx'
import './BotonWhatsApp.css'

// Botón redondo de WhatsApp que siempre se ve en la esquina inferior derecha.
export default function BotonWhatsApp() {
  return (
    <a
      className="boton-flotante"
      href={enlaceWhatsApp('¡Hola SUBLIARTE! Quiero más información.')}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Icono nombre="whatsapp" tamano={30} />
      <span className="solo-lector">Escríbenos por WhatsApp (se abre en otra pestaña)</span>
    </a>
  )
}
