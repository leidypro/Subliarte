import { NEGOCIO } from '../data/tienda.js'
import { enlaceWhatsApp } from '../utils/whatsapp.js'
import { ENLACES } from './Header.jsx'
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
        {/* 1. Marca: logo, eslogan, envíos y redes */}
        <div className="footer__marca">
          {/* Versión circular del logo, sin modificar, dentro de un círculo blanco */}
          <span className="footer__logo">
            <img src="/img/logo/subliarte-logo-circular.svg" alt={NEGOCIO.nombre} width="72" height="72" />
          </span>
          <p className="footer__eslogan">{NEGOCIO.eslogan}</p>
          <p className="footer__envios">
            {/* Bandera de Colombia hecha con CSS (el emoji 🇨🇴 no se ve en Windows) */}
            <span className="footer__bandera" aria-hidden="true" />
            Envíos a toda Colombia
          </p>

          {redes.length > 0 && (
            <ul className="footer__redes" aria-label="Redes sociales">
              {redes.map(([red, url]) => (
                <li key={red}>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    <Icono nombre={red} tamano={20} />
                    <span className="solo-lector">{NOMBRES_REDES[red]} (se abre en otra pestaña)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 2. Navegación: los mismos enlaces del menú de arriba */}
        <nav className="footer__bloque" aria-label="Enlaces del pie de página">
          <h2 className="footer__titulo">Explora</h2>
          <ul className="footer__enlaces">
            {ENLACES.map((enlace) => (
              <li key={enlace.href}>
                <a href={enlace.href}>{enlace.texto}</a>
              </li>
            ))}
          </ul>
        </nav>

        {/* 3. Contacto y horario */}
        <div className="footer__bloque">
          <h2 className="footer__titulo">Contacto</h2>
          <ul className="footer__lista">
            <li>
              <span className="footer__icono footer__icono--verde">
                <Icono nombre="whatsapp" tamano={18} />
              </span>
              <span>
                <span className="footer__etiqueta">WhatsApp</span>
                <a href={enlaceWhatsApp('¡Hola SUBLIARTE!')} target="_blank" rel="noopener noreferrer">
                  {numeroLegible(NEGOCIO.whatsapp)}
                </a>
              </span>
            </li>
            <li>
              <span className="footer__icono footer__icono--magenta">
                <Icono nombre="ubicacion" tamano={18} />
              </span>
              <span>
                <span className="footer__etiqueta">Dirección</span>
                {NEGOCIO.direccion}
                <br />
                {NEGOCIO.ciudad}
              </span>
            </li>
            <li>
              <span className="footer__icono footer__icono--cian">
                <Icono nombre="reloj" tamano={18} />
              </span>
              <span>
                <span className="footer__etiqueta">Horario</span>
                {NEGOCIO.horario.map((linea) => (
                  <span key={linea} className="footer__horario">
                    {linea}
                  </span>
                ))}
              </span>
            </li>
          </ul>
        </div>

        {/* 4. Mapa */}
        <div className="footer__bloque">
          <h2 className="footer__titulo">Encuéntranos</h2>
          <div className="footer__mapa">
            <iframe
              title={`Mapa de ubicación de ${NEGOCIO.nombre} en ${NEGOCIO.ciudad}`}
              src={NEGOCIO.mapa}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>

      <div className="footer__final">
        <div className="contenedor footer__final-contenido">
          <p>
            © {new Date().getFullYear()} {NEGOCIO.nombre} · {NEGOCIO.eslogan}
          </p>
          <p>Estampados por sublimación y DTF · {NEGOCIO.ciudad}</p>
        </div>
      </div>
    </footer>
  )
}
