import { OTROS_PRODUCTOS } from '../data/tienda.js'
import { enlaceWhatsApp } from '../utils/whatsapp.js'
import Icono from './Icono.jsx'
import Revelar from './Revelar.jsx'
import './Personaliza.css'

// Sección "¿Tienes otra idea?": otros productos que también se estampan.
// No tienen precio en la página: se cotizan directamente por WhatsApp.
export default function Personaliza() {
  const mensaje = '¡Hola SUBLIARTE! Quiero cotizar un producto personalizado: '

  return (
    <section id="personaliza" className="seccion personaliza" aria-labelledby="titulo-personaliza">
      <div className="contenedor">
        <Revelar className="personaliza__caja">
          <div className="personaliza__texto">
            <span className="personaliza__etiqueta">
              <Icono nombre="magia" tamano={18} /> Personaliza
            </span>
            <h2 id="titulo-personaliza">¿Tienes otra idea? ¡También la estampamos!</h2>
            <p>
              Además de lo que ves en el catálogo, personalizamos muchos otros productos con tu foto, logo o frase.
              Escríbenos por WhatsApp, cuéntanos qué necesitas y cuántas unidades, y te enviamos la cotización.
            </p>
            <a className="boton boton--whatsapp" href={enlaceWhatsApp(mensaje)} target="_blank" rel="noopener noreferrer">
              <Icono nombre="whatsapp" />
              Cotiza tu idea por WhatsApp
            </a>
          </div>

          <ul className="personaliza__lista" aria-label="Otros productos que estampamos">
            {OTROS_PRODUCTOS.map((nombre) => (
              <li key={nombre}>{nombre}</li>
            ))}
            <li className="personaliza__mas">¡y mucho más!</li>
          </ul>
        </Revelar>
      </div>
    </section>
  )
}
