import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { NEGOCIO } from './src/data/tienda.js'

// Dirección completa de la página publicada (WhatsApp la necesita para mostrar
// la imagen de vista previa). Se toma sola al publicar:
// - SITIO_URL: variable de entorno (opcional), ej. https://subliarte.com.co
// - URL: la pone Netlify automáticamente.
// - VERCEL_PROJECT_PRODUCTION_URL: la pone Vercel automáticamente (sin https://).
function urlDelSitio() {
  if (process.env.SITIO_URL) return process.env.SITIO_URL
  if (process.env.URL) return process.env.URL
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  return NEGOCIO.sitio || '' // Cloudflare no la da sola: se toma de tienda.js
}

// ¿El dato todavía es de ejemplo? (está entre [corchetes] o vacío)
const pendiente = (texto) => !texto || texto.includes('[')

// Datos estructurados (JSON-LD) para Google: le cuentan que SUBLIARTE es una
// tienda en Paipa, con su teléfono, dirección y horario. Ayuda a salir en
// Google Maps y en búsquedas como "estampados Paipa". Se arma solo con los
// datos de NEGOCIO (tienda.js); los que siguen de ejemplo no se incluyen.
function datosParaGoogle() {
  const url = urlDelSitio().replace(/\/$/, '')
  const [ciudad, departamento] = NEGOCIO.ciudad.split(',').map((t) => t.trim())
  const datos = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: NEGOCIO.nombre,
    slogan: NEGOCIO.eslogan,
    description: 'Estampados por sublimación y DTF: camisetas, mugs, buzos, gorras, bolsos y más. Envíos a toda Colombia.',
    telephone: `+${NEGOCIO.whatsapp}`,
    address: {
      '@type': 'PostalAddress',
      ...(!pendiente(NEGOCIO.direccion) && { streetAddress: NEGOCIO.direccion }),
      addressLocality: ciudad,
      addressRegion: departamento,
      addressCountry: 'CO',
    },
    areaServed: { '@type': 'Country', name: 'Colombia' },
  }
  if (url) {
    datos.url = `${url}/`
    datos.image = `${url}/img/compartir.jpg`
  }
  if (NEGOCIO.horarioGoogle?.length) datos.openingHours = NEGOCIO.horarioGoogle
  const redes = Object.values(NEGOCIO.redes).filter((r) => !pendiente(r))
  if (redes.length) datos.sameAs = redes
  // "<" escapado para que el texto no pueda cerrar la etiqueta <script>
  const json = JSON.stringify(datos, null, 2).replace(/</g, '\\u003c')
  return `<script type="application/ld+json">\n${json}\n</script>\n  </head>`
}

export default defineConfig({
  plugins: [
    react(),
    // Cambia %URL_SITIO% en index.html por la dirección de la página
    {
      name: 'url-del-sitio',
      transformIndexHtml: (html) =>
        html.replaceAll('%URL_SITIO%', urlDelSitio().replace(/\/$/, '')).replace('</head>', datosParaGoogle()),
    },
  ],
})
