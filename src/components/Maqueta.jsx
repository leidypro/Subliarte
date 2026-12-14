import { useEffect, useRef, useState } from 'react'
import { PERSONALIZADOR } from '../data/tienda.js'

/* =====================================================================
   MAQUETA (dibujo SVG del producto con los diseños del cliente)
   La usa el personalizador para la vista previa y también para crear
   los PNG que se envían por WhatsApp (por eso no depende de nada de la
   pantalla). Aquí también están las funciones de ayuda del diseño.
   ===================================================================== */

const { tamanos: TAMANOS, ubicaciones: UBICACIONES, letras: LETRAS, coloresTexto: COLORES_TEXTO } = PERSONALIZADOR

// ¿El color es oscuro? (para poner letra blanca o negra y avisar sobre la sublimación)
export function esOscuro(hex) {
  const n = parseInt(hex.slice(1), 16)
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 140
}

// Parte un texto largo en dos líneas, cortando en el espacio más cercano a la mitad
export function partirTexto(texto) {
  if (texto.length <= 12 || !texto.includes(' ')) return [texto]
  const mitad = texto.length / 2
  let corte = -1
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] === ' ' && (corte === -1 || Math.abs(i - mitad) < Math.abs(corte - mitad))) corte = i
  }
  return [texto.slice(0, corte), texto.slice(corte + 1)]
}

export const tieneDiseno = (d) => Boolean(d && (d.modo === 'imagen' ? d.imagen : d.texto.trim()))

// La ubicación "pecho" solo admite tamaño bolsillo
export const tamanoDe = (d) => (UBICACIONES.find((u) => u.id === d.ubicacion)?.bolsillo ? 'bolsillo' : d.tamano)

// Fondo donde va el diseño (en la gorra trucker siempre es el panel blanco)
export const fondoZona = (zona, fondo) => (zona.sobreBlanco ? '#FFFFFF' : fondo)

// Color de la letra elegido o, si está en automático, blanco o negro según el fondo
export const colorLetra = (zona, d, fondo) =>
  COLORES_TEXTO.find((c) => c.nombre === d.colorTexto) ||
  (esOscuro(fondoZona(zona, fondo)) ? COLORES_TEXTO[1] : COLORES_TEXTO[0])

export const letraDe = (d) => LETRAS.find((l) => l.id === d.letra) || LETRAS[0]

// Tamaño de letra para que el texto quepa en un rectángulo de ancho w y alto h
export const tamanoLetraPara = (lineas, w, h) =>
  Math.min(h / (lineas.length * 1.25), (w * 1.75) / Math.max(...lineas.map((l) => l.length), 3))

/* ---------- Ajuste manual (tamaño y posición que elige el cliente) ----------
   ajuste = { escala, x, y }
   - escala: qué parte del marco ocupa el diseño (0.2 a 1). El marco es el tamaño
     elegido (bolsillo, carta…) o toda la zona si no tiene tamaños.
   - x, y: cuánto se movió desde su lugar normal, como parte del ancho y alto del área
     (0.1 = un 10 % del área). Así sigue sirviendo si cambia el tamaño del dibujo. */
export const ESCALA_MINIMA = 0.2
export const ajusteDe = (d) => ({ escala: 1, x: 0, y: 0, ...d?.ajuste })

// Marco del diseño dentro del área de impresión, según el tamaño y la ubicación
export function marcoDe(zona, d) {
  const a = zona.area
  const escala = zona.conTamano ? TAMANOS.find((t) => t.id === tamanoDe(d))?.escala || 1 : 1
  const w = a.w * escala
  const h = a.h * escala
  // Pecho izquierdo de quien la usa = lado derecho del dibujo (la vemos de frente)
  if (zona.conUbicacion && d.ubicacion === 'pecho-izquierdo') return { x: a.x + a.w - w, y: a.y, w, h }
  if (zona.conUbicacion && d.ubicacion === 'pecho-derecho') return { x: a.x, y: a.y, w, h }
  // Centrado de lado a lado y un poco hacia arriba (como se estampa normalmente)
  return { x: a.x + (a.w - w) / 2, y: a.y + (a.h - h) * 0.3, w, h }
}

/* Coloca el diseño: lo achica según la escala, lo mueve y lo deja siempre dentro
   del límite (el área de impresión). "proporcion" (ancho / alto) es la de la imagen:
   así el rectángulo es el de la imagen de verdad y se puede llevar hasta el borde. */
export function colocar(marco, limite, ajuste, proporcion) {
  let w = marco.w * ajuste.escala
  let h = marco.h * ajuste.escala
  if (proporcion) {
    if (w / h > proporcion) w = h * proporcion
    else h = w / proporcion
  }
  const centroX = marco.x + marco.w / 2 + ajuste.x * limite.w
  const centroY = marco.y + marco.h / 2 + ajuste.y * limite.h
  const entre = (valor, minimo, maximo) => Math.min(Math.max(valor, minimo), maximo)
  return {
    x: entre(centroX - w / 2, limite.x, limite.x + limite.w - w),
    y: entre(centroY - h / 2, limite.y, limite.y + limite.h - h),
    w,
    h,
  }
}

/* Proporción (ancho / alto) del diseño:
   - imagen: la de la foto.
   - texto: la del texto escrito (aprox.), con las mismas cuentas de tamanoLetraPara.
     Así la caja del texto es solo lo que ocupan las letras y se puede mover con las
     flechas o arrastrando (antes ocupaba toda la zona y no había espacio para moverlo). */
export function proporcionDe(d) {
  if (d.modo === 'imagen') return d.imagen?.ancho ? d.imagen.ancho / d.imagen.alto : null
  const lineas = partirTexto((d.texto || '').trim())
  const largo = Math.max(...lineas.map((l) => l.length), 3)
  return largo / 1.75 / (lineas.length * 1.25)
}

// Rectángulo donde se dibuja el diseño dentro del área de impresión de la zona
export const rectDiseno = (zona, d) => colocar(marcoDe(zona, d), zona.area, ajusteDe(d), proporcionDe(d))

// Nuevo ajuste con los cambios pedidos, corregido para que el diseño no se salga del área
// (así, al arrastrar contra un borde, el diseño se queda ahí y no "se esconde")
export function nuevoAjuste(zona, d, cambios) {
  const ajuste = { ...ajusteDe(d), ...cambios }
  ajuste.escala = Math.min(Math.max(ajuste.escala, ESCALA_MINIMA), 1)
  const marco = marcoDe(zona, d)
  const r = colocar(marco, zona.area, ajuste, proporcionDe(d))
  return {
    ...ajuste,
    x: (r.x + r.w / 2 - (marco.x + marco.w / 2)) / zona.area.w,
    y: (r.y + r.h / 2 - (marco.y + marco.h / 2)) / zona.area.h,
  }
}

/* ---------- Fotos realistas (camisetas) ----------
   La foto es de una camiseta blanca sin fondo. Aquí se pinta del color elegido,
   píxel por píxel (como "multiplicar" la foto por el color: quedan los pliegues).
   En colores oscuros se suma un poco de brillo de la foto; si no, los pliegues no se verían.
   También se arma "sombras": la misma foto en gris, con el tono normal de la tela llevado
   a blanco, para que encima del diseño solo se noten los pliegues.
   Se guarda lo ya hecho (por foto y color) para no repetirlo. */
const fotosHechas = new Map()

export function prepararFoto(url, color) {
  const clave = `${url}|${color}`
  if (!fotosHechas.has(clave)) {
    const promesa = new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = url
    })
      .then((img) => {
        const lienzo = document.createElement('canvas')
        lienzo.width = img.naturalWidth
        lienzo.height = img.naturalHeight
        const ctx = lienzo.getContext('2d')
        ctx.drawImage(img, 0, 0)
        const original = ctx.getImageData(0, 0, lienzo.width, lienzo.height)
        const p = original.data
        const n = parseInt(color.slice(1), 16)
        const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => c / 255)
        const oscuro = esOscuro(color)
        // Tono normal de la tela: el más común entre los puntos de la camiseta (la mediana)
        const luces = []
        for (let i = 0; i < p.length; i += 16) if (p[i + 3] > 200) luces.push(p[i])
        luces.sort((a, b) => a - b)
        const normal = luces[Math.floor(luces.length / 2)] || 255
        const tenida = ctx.createImageData(lienzo.width, lienzo.height)
        const sombras = ctx.createImageData(lienzo.width, lienzo.height)
        for (let i = 0; i < p.length; i += 4) {
          for (let c = 0; c < 3; c++) {
            const v = p[i + c] / 255
            let valor = v * rgb[c]
            if (oscuro) valor = 1 - (1 - valor) * (1 - Math.max(0, v * 0.5 - 0.36))
            tenida.data[i + c] = valor * 255
            sombras.data[i + c] = Math.min(255, (p[i + c] * 255) / normal)
          }
          tenida.data[i + 3] = p[i + 3]
          sombras.data[i + 3] = p[i + 3]
        }
        const aURL = (datos) => {
          ctx.putImageData(datos, 0, 0)
          return lienzo.toDataURL('image/png')
        }
        const hecha = { tenida: aURL(tenida), sombras: aURL(sombras) }
        fotosHechas.set(clave, { listo: hecha })
        return hecha
      })
      .catch(() => null)
    fotosHechas.set(clave, { promesa })
  }
  const guardada = fotosHechas.get(clave)
  return guardada.listo ? Promise.resolve(guardada.listo) : guardada.promesa
}

// La foto ya pintada (o null mientras se prepara)
function useFotoPintada(foto, color) {
  const clave = foto && `${foto.imagen}|${color}`
  const [hecha, setHecha] = useState(() => (clave ? fotosHechas.get(clave)?.listo || null : null))
  useEffect(() => {
    if (!foto) return
    let vigente = true
    setHecha(fotosHechas.get(clave)?.listo || null)
    prepararFoto(foto.imagen, color).then((h) => vigente && setHecha(h))
    return () => {
      vigente = false
    }
  }, [clave])
  return hecha
}

/* Props:
   - forma, vista: dibujo del producto (formasProductos.js) y lado a mostrar
   - fondo: color del producto
   - disenos: { zona: diseño }
   - idBase: texto único para los ids internos del SVG
   - zonaGuia: zona con el marco punteado (o null para no mostrarlo)
   - descripcion: texto para lectores de pantalla (sin él, el SVG queda oculto para ellos)
   - alErrorImagen(zona): si una imagen no se puede mostrar
   - alMover(zona, x, y): si se da, el diseño se puede arrastrar con el dedo o el mouse;
     x e y son cuánto se movió, como parte del ancho y alto del área de esa zona
   - fotos: (opcional) fotos realistas del producto por vista ("fotosMaqueta" en tienda.js);
     si hay foto para esta vista, se usa en vez del dibujo */
export default function Maqueta({ forma, vista, fondo, disenos, idBase, zonaGuia = null, descripcion, alErrorImagen, alMover, className, fotos }) {
  const arrastre = useRef(null) // { zona, x, y } mientras se arrastra
  const v = forma.vistas[vista]
  const foto = fotos?.[vista]
  const pintada = useFotoPintada(foto, fondo)
  // La foto con su posición (href: la pintada del color o la de sombras)
  const imagenFoto = (href, props) =>
    foto &&
    pintada && <image href={href} x={foto.x} y={foto.y} width={foto.w} height={foto.h} preserveAspectRatio="none" {...props} />
  const zonas = Object.entries(forma.zonas).filter(([, z]) => z.vista === vista)
  const colorGuia = zonaGuia && esOscuro(fondoZona(zonaGuia, fondo)) ? '#fff' : '#111'

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 400 400"
      className={className}
      {...(descripcion ? { role: 'img', 'aria-label': descripcion } : { 'aria-hidden': true })}
    >
      <defs>
        {/* Para la luz: la silueta completa del producto */}
        <clipPath id={`${idBase}-cuerpo`}>
          {v.cuerpo.map((parte, i) => (
            <path key={i} d={parte.d} />
          ))}
        </clipPath>
        {zonas.map(([z, zn]) => (
          <clipPath key={z} id={`${idBase}-zona-${z}`}>
            <rect x={zn.area.x} y={zn.area.y} width={zn.area.w} height={zn.area.h} />
          </clipPath>
        ))}
        {/* Sombra suave a los lados para dar volumen */}
        <linearGradient id={`${idBase}-luz`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.16" />
          <stop offset="0.25" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
        {/* Puntitos de la malla de la gorra */}
        <pattern id={`${idBase}-malla`} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.6" fill="#fff" fillOpacity="0.35" />
        </pattern>
      </defs>

      {/* Sombra en el piso */}
      <ellipse cx="200" cy="364" rx="130" ry="10" fill="#000" opacity="0.08" />

      {v.malla && (
        <>
          <path d={v.malla} fill={fondo} stroke="#000" strokeOpacity="0.14" strokeWidth="2" />
          <path d={v.malla} fill={`url(#${idBase}-malla)`} />
        </>
      )}

      {/* Asa (bolso) */}
      {v.asa && (
        <>
          <path d={v.asa} fill="none" stroke={fondo} strokeWidth="18" strokeLinecap="round" />
          <path d={v.asa} fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="18" strokeLinecap="round" />
        </>
      )}

      {/* Foto del producto, del color elegido */}
      {imagenFoto(pintada?.tenida)}

      {/* Cuerpo del producto (dibujo, si no hay foto) */}
      {!foto && v.cuerpo.map((parte, i) => (
        <g key={i}>
          <path
            d={parte.d}
            fill={parte.blanco ? '#FFFFFF' : fondo}
            stroke="#000"
            strokeOpacity="0.14"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {parte.sombra && <path d={parte.d} fill="#000" fillOpacity="0.12" />}
        </g>
      ))}

      {/* Interior (cuello de la camiseta, capota) un poco más oscuro */}
      {!foto && v.interior && (
        <>
          <path d={v.interior} fill={fondo} />
          <path d={v.interior} fill="#000" fillOpacity="0.2" />
        </>
      )}

      {/* Diseños del cliente, cada uno recortado a su zona */}
      {zonas.map(([z, zn]) => {
        const d = disenos[z]
        if (!tieneDiseno(d)) return null
        const r = rectDiseno(zn, d)
        // Arrastrar: se mide cuánto se movió el puntero y se pasa a unidades del dibujo (400 × 400)
        const arrastrable = alMover && {
          className: 'maqueta__arrastrable',
          onPointerDown: (e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            arrastre.current = { zona: z, x: e.clientX, y: e.clientY }
          },
          onPointerMove: (e) => {
            const a = arrastre.current
            if (!a || a.zona !== z) return
            const k = 400 / e.currentTarget.ownerSVGElement.getBoundingClientRect().width
            alMover(z, ((e.clientX - a.x) * k) / zn.area.w, ((e.clientY - a.y) * k) / zn.area.h)
            arrastre.current = { zona: z, x: e.clientX, y: e.clientY }
          },
          onPointerUp: () => (arrastre.current = null),
          onPointerCancel: () => (arrastre.current = null),
        }
        if (d.modo === 'imagen') {
          return (
            <g key={z} clipPath={`url(#${idBase}-zona-${z})`} {...arrastrable}>
              <image
                href={d.imagen.url}
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.h}
                preserveAspectRatio="xMidYMid meet"
                onError={alErrorImagen ? () => alErrorImagen(z) : undefined}
              />
            </g>
          )
        }
        // Texto: en una o dos líneas, con la letra tan grande como quepa
        const lineas = partirTexto(d.texto.trim())
        const letra = letraDe(d)
        return (
          <g key={z} clipPath={`url(#${idBase}-zona-${z})`} {...arrastrable}>
            {/* Superficie invisible para poder agarrar el texto también entre las letras */}
            {alMover && <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="transparent" />}
            <text
              x={r.x + r.w / 2}
              y={r.y + r.h / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fontFamily={letra.familia}
              fontWeight={letra.peso}
              fontSize={tamanoLetraPara(lineas, r.w, r.h)}
              fill={colorLetra(zn, d, fondo).hex}
            >
              {lineas.map((linea, i) => (
                <tspan key={i} x={r.x + r.w / 2} dy={i === 0 ? `${-(lineas.length - 1) * 0.55}em` : '1.1em'}>
                  {linea}
                </tspan>
              ))}
            </text>
          </g>
        )
      })}

      {/* Luz y sombra encima de todo (también sobre el diseño, para que se vea "puesto").
          pointerEvents="none": no tapan el diseño, así se puede arrastrar */}
      <g pointerEvents="none">
        {/* Con foto: los pliegues de la tela también pasan por encima del diseño */}
        {foto &&
          zonas
            .filter(([z]) => tieneDiseno(disenos[z]))
            .map(([z]) => (
              // El recorte va en la misma imagen (un grupo recortado no se mezcla con lo de abajo)
              <g key={z}>{imagenFoto(pintada?.sombras, { clipPath: `url(#${idBase}-zona-${z})`, style: { mixBlendMode: 'multiply' } })}</g>
            ))}
        {!foto && <rect x="0" y="0" width="400" height="400" fill={`url(#${idBase}-luz)`} clipPath={`url(#${idBase}-cuerpo)`} />}
        {!foto && v.lineas && <path d={v.lineas} fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="3" strokeLinecap="round" />}
        {v.boton && <circle {...v.boton} fill={fondo} stroke="#000" strokeOpacity="0.2" strokeWidth="2" />}
      </g>

      {/* Marco punteado: muestra dónde va la zona que se está editando */}
      {zonaGuia && zonaGuia.vista === vista && (
        <g className="perso__guia" pointerEvents="none">
          <rect
            x={zonaGuia.area.x - 3}
            y={zonaGuia.area.y - 3}
            width={zonaGuia.area.w + 6}
            height={zonaGuia.area.h + 6}
            rx="8"
            fill="none"
            stroke={colorGuia}
            strokeOpacity="0.5"
            strokeWidth="2"
            strokeDasharray="7 6"
          />
          {!zonas.some(([z, zn]) => zn === zonaGuia && tieneDiseno(disenos[z])) && zonaGuia.area.w > 60 && (
            <text
              x={zonaGuia.area.x + zonaGuia.area.w / 2}
              y={zonaGuia.area.y + zonaGuia.area.h / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fontFamily="Nunito, sans-serif"
              fontWeight="800"
              fontSize="14"
              fill={colorGuia}
              fillOpacity="0.6"
            >
              Tu diseño aquí
            </text>
          )}
        </g>
      )}
    </svg>
  )
}
