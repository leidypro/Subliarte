import { PERSONALIZADOR } from '../data/tienda.js'

/* =====================================================================
   SUBIR LA IMAGEN DEL DISEÑO A INTERNET (Cloudinary, plan gratis)
   WhatsApp no deja adjuntar archivos desde un enlace, así que la imagen
   se sube a Cloudinary y en el mensaje va su dirección (https://…png).
   Al tocarla, SUBLIARTE ve el diseño. Solo funciona si en tienda.js
   están PERSONALIZADOR.nube.cloudName y uploadPreset.
   ===================================================================== */

const { cloudName, uploadPreset } = PERSONALIZADOR.nube || {}

// ¿Está configurada la subida?
export const subidaActiva = Boolean(cloudName && uploadPreset)

// Cada imagen se sube una sola vez (se recuerda por su blob)
const subidas = new WeakMap()

// Sube el PNG y devuelve su dirección. Si algo falla, lanza un error.
export function subirImagen(blob, nombre) {
  if (!subidaActiva) return Promise.reject(new Error('Subida no configurada'))
  if (!subidas.has(blob)) {
    const datos = new FormData()
    datos.append('file', blob, nombre)
    datos.append('upload_preset', uploadPreset)
    const promesa = fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: datos,
      // Si internet está muy lento, a los 25 s se rinde (y se usa la otra forma de enviar)
      signal: AbortSignal.timeout?.(25000),
    })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error(`Cloudinary respondió ${respuesta.status}`)
        return respuesta.json()
      })
      .then((resultado) => resultado.secure_url)
    // Si falla, se olvida para poder intentarlo otra vez
    promesa.catch(() => subidas.delete(blob))
    subidas.set(blob, promesa)
  }
  return subidas.get(blob)
}

// Abre una pestaña en blanco YA (dentro del clic, para que el navegador no la bloquee)
// y la lleva a WhatsApp cuando la imagen termine de subir.
export function abrirPestanaEspera() {
  const ventana = window.open('', '_blank')
  if (ventana) {
    ventana.opener = null // por seguridad, la pestaña nueva no controla esta página
    ventana.document.title = 'Preparando tu diseño…'
    ventana.document.body.style.cssText = 'font-family: sans-serif; display: grid; place-items: center; height: 90vh'
    ventana.document.body.textContent = 'Preparando tu diseño… en un momento se abre WhatsApp.'
  }
  return ventana
}
