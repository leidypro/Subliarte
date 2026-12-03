import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dirección completa de la página publicada (WhatsApp la necesita para mostrar
// la imagen de vista previa). Se toma sola al publicar:
// - SITIO_URL: si algún día tienes dominio propio, ej. https://subliarte.com.co
// - URL: la pone Netlify automáticamente.
// - VERCEL_PROJECT_PRODUCTION_URL: la pone Vercel automáticamente (sin https://).
function urlDelSitio() {
  if (process.env.SITIO_URL) return process.env.SITIO_URL
  if (process.env.URL) return process.env.URL
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  return '' // en tu computador queda vacío; no afecta nada
}

export default defineConfig({
  plugins: [
    react(),
    // Cambia %URL_SITIO% en index.html por la dirección de la página
    {
      name: 'url-del-sitio',
      transformIndexHtml: (html) => html.replaceAll('%URL_SITIO%', urlDelSitio().replace(/\/$/, '')),
    },
  ],
})
