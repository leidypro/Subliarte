import { NEGOCIO } from '../data/tienda.js'
import { enlaceWhatsApp } from '../utils/whatsapp.js'
import Icono from './Icono.jsx'
import './Footer.css'

const NOMBRES_REDES = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok' }

// Muestra el número de WhatsApp de forma legible: 573001234567 → +57 300 123 4567
function numeroLegible(numero) {
  const local = numero.replace(/^57/, '')
  return `+57 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
}

export default function Footer() {
  // Solo se muestran las redes que tengan dirección
  const redes = Object.entries(NEGOCIO.redes).filter(([, url]) => url)

  return (
    <footer id="contacto" className="footer">
      <div className="contenedor footer__grilla">
        <div className="footer__mapa">
          <iframe
            title={`Mapa de ubicación de ${NEGOCIO.nombre} en ${NEGOCIO.ciudad}`}
            src={NEGOCIO.mapa}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="footer__bloque">
          <h2>Contacto</h2>
          <ul className="footer__lista">
            <li>
              <Icono nombre="whatsapp" tamano={20} />
              <a href={enlaceWhatsApp('¡Hola SUBLIARTE!')} target="_blank" rel="noopener noreferrer">
                {numeroLegible(NEGOCIO.whatsapp)}
              </a>
            </li>
            <li>
              <Icono nombre="ubicacion" tamano={20} />
              <span>
                {NEGOCIO.direccion}
                <br />
                {NEGOCIO.ciudad}
              </span>
            </li>
          </ul>
          <p className="footer__envios">Envíos a toda Colombia 🇨🇴</p>
        </div>

        <div className="footer__bloque">
          <h2>Horario</h2>
          <ul className="footer__lista">
            {NEGOCIO.horario.map((linea) => (
              <li key={linea}>
                <Icono nombre="reloj" tamano={20} />
                <span>{linea}</span>
              </li>
            ))}
          </ul>

          {redes.length > 0 && (
            <>
              <h2 className="footer__titulo-redes">Síguenos</h2>
              <ul className="footer__redes">
                {redes.map(([red, url]) => (
                  <li key={red}>
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      <Icono nombre={red} tamano={22} />
                      <span className="solo-lector">{NOMBRES_REDES[red]} (se abre en otra pestaña)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <div className="footer__final">
        <div className="contenedor footer__final-contenido">
          {/* Versión circular del logo, sin modificar, sobre fondo blanco */}
          <img src="/img/logo/subliarte-logo-circular.svg" alt="" width="56" height="56" />
          <p>
            © {new Date().getFullYear()} {NEGOCIO.nombre} · {NEGOCIO.eslogan} · {NEGOCIO.ciudad}
          </p>
        </div>
      </div>
    </footer>
  )
}
