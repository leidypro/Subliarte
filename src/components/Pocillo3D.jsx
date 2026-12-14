import { useEffect, useRef, useState } from 'react'
import { ajusteDe, colocar, colorLetra, letraDe, partirTexto, proporcionDe, tamanoLetraPara, tieneDiseno } from './Maqueta.jsx'
import Icono from './Icono.jsx'
import { PERSONALIZADOR } from '../data/tienda.js'

/* =====================================================================
   POCILLO EN 3D (sin librerías)
   El pocillo es un cilindro. El diseño se pinta en una "etiqueta" plana
   (textura) que da toda la vuelta, y luego el cilindro se dibuja columna
   por columna: cada columna de la pantalla toma la parte de la etiqueta
   que le toca según el ángulo de giro. Así el diseño se curva como en un
   pocillo real. El asa se mueve alrededor según el giro.
   Todo está en un cuadro de 400 × 400 (igual que los otros dibujos).
   ===================================================================== */

const CX = 190 // centro del pocillo
const RADIO = 90
const ARRIBA = 112 // borde de arriba
const ABAJO = 324 // borde de abajo
const ELIPSE = 15 // qué tan "achatada" se ve la boca (perspectiva)
const ASA = 66 // cuánto sale el asa
// Etiqueta: ancho = toda la vuelta, alto = alto del pocillo (misma proporción)
const TEX_ANCHO = 1200
const TEX_ALTO = Math.round((TEX_ANCHO * (ABAJO - ARRIBA)) / (2 * Math.PI * RADIO))
// Parte de la etiqueta donde va el diseño (centrada al frente)
const AREA = { ancho: 0.32, alto: 0.72 }

// Luces del mug sacadas de una foto real (blanco o negro): de la foto del cuerpo
// (400 × 348 px, sin asa) se toma una franja de lado a lado del cuerpo, que dice qué
// tan claro u oscuro se ve cada parte (bordes, brillos, reflejos). Esa franja se estira
// sobre el mug dibujado, así el mug gira suave y nítido pero con la luz de la foto.
const CUERPO_FOTO = { izquierda: 102, derecha: 298, arriba: 90, abajo: 250 }

// Franja de luz para ese color (o null si no hay foto: se usan las luces dibujadas).
// Se guarda la promesa para no descargar la misma foto varias veces.
const lucesCargadas = {}
export function cargarFotoPocillo(fondo) {
  const url = PERSONALIZADOR.fotosPocillo?.[fondo?.toUpperCase()]
  if (!url) return Promise.resolve(null)
  lucesCargadas[url] ??= cargarImagen(url)
    .then((foto) => {
      const { izquierda, derecha, arriba, abajo } = CUERPO_FOTO
      const ancho = derecha - izquierda
      // Promedio de cada columna del cuerpo (así se borran los detalles y queda solo la luz)
      const lienzo = document.createElement('canvas')
      lienzo.width = ancho
      lienzo.height = 1
      const ctx = lienzo.getContext('2d')
      ctx.drawImage(foto, izquierda, arriba, ancho, abajo - arriba, 0, 0, ancho, 1)
      // Mug claro: se aclara para que lo más claro quede blanco (si no, se ve gris)
      const datos = ctx.getImageData(0, 0, ancho, 1)
      let maximo = 0
      for (let n = 0; n < datos.data.length; n += 4) maximo = Math.max(maximo, datos.data[n], datos.data[n + 1], datos.data[n + 2])
      if (maximo > 128) {
        const subir = 252 / maximo
        for (let n = 0; n < datos.data.length; n += 4) for (let c = 0; c < 3; c++) datos.data[n + c] = Math.min(255, datos.data[n + c] * subir)
        ctx.putImageData(datos, 0, 0)
      }
      return lienzo
    })
    .catch(() => null) // si falla, se usan las luces dibujadas
  return lucesCargadas[url]
}

// Carga una imagen (devuelve una promesa)
function cargarImagen(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

// Crea la etiqueta del pocillo: fondo del color y el diseño en el centro
export async function crearTextura(fondo, diseno, zona) {
  const lienzo = document.createElement('canvas')
  lienzo.width = TEX_ANCHO
  lienzo.height = TEX_ALTO
  const ctx = lienzo.getContext('2d')
  ctx.fillStyle = fondo
  ctx.fillRect(0, 0, TEX_ANCHO, TEX_ALTO)
  if (!tieneDiseno(diseno)) return lienzo

  // Área de impresión del frente; ahí se coloca el diseño con su tamaño y posición (ajuste manual)
  const area = { w: TEX_ANCHO * AREA.ancho, h: TEX_ALTO * AREA.alto }
  area.x = (TEX_ANCHO - area.w) / 2
  area.y = (TEX_ALTO - area.h) / 2
  const ajuste = ajusteDe(diseno)

  if (diseno.modo === 'imagen') {
    const img = await cargarImagen(diseno.imagen.url)
    // "Contener": la imagen entra completa sin deformarse
    const r = colocar(area, area, ajuste, img.width / img.height)
    ctx.drawImage(img, r.x, r.y, r.w, r.h)
  } else {
    const { x, y, w, h } = colocar(area, area, ajuste, proporcionDe(diseno))
    const lineas = partirTexto(diseno.texto.trim())
    const letra = letraDe(diseno)
    const tamano = tamanoLetraPara(lineas, w, h)
    await document.fonts?.load(`${letra.peso} ${tamano}px ${letra.familia}`).catch(() => {})
    ctx.font = `${letra.peso} ${tamano}px ${letra.familia}`
    ctx.fillStyle = colorLetra(zona, diseno, fondo).hex
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    lineas.forEach((linea, i) => {
      ctx.fillText(linea, x + w / 2, y + h / 2 + (i - (lineas.length - 1) / 2) * tamano * 1.1)
    })
  }
  return lienzo
}

// Sombra en el piso: difuminada, más oscura justo debajo del mug ("y" = altura del piso)
function sombraPiso(ctx, y) {
  ctx.save()
  ctx.translate(CX + 6, y)
  ctx.scale(1, 0.13)
  const piso = ctx.createRadialGradient(0, 0, 0, 0, 0, 170)
  piso.addColorStop(0, 'rgba(40,20,60,0.32)')
  piso.addColorStop(0.55, 'rgba(40,20,60,0.12)')
  piso.addColorStop(1, 'rgba(40,20,60,0)')
  ctx.fillStyle = piso
  ctx.beginPath()
  ctx.arc(0, 0, 170, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  // Sombra de contacto: oscura y angosta, justo donde la base toca la mesa
  ctx.save()
  ctx.translate(CX, y - 6)
  ctx.scale(1, 0.16)
  const contacto = ctx.createRadialGradient(0, 0, RADIO * 0.6, 0, 0, RADIO * 1.12)
  contacto.addColorStop(0, 'rgba(20,10,30,0.4)')
  contacto.addColorStop(1, 'rgba(20,10,30,0)')
  ctx.fillStyle = contacto
  ctx.beginPath()
  ctx.arc(0, 0, RADIO * 1.12, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

// Pinta el diseño sobre el cuerpo del mug, columna por columna (se curva como en un mug real)
function pintarEtiqueta(ctx, k, textura, giro, abajo, elipse) {
  const columnas = Math.ceil(RADIO * 2 * k)
  for (let i = 0; i < columnas; i++) {
    const x = CX - RADIO + (i + 0.5) / k
    const s = Math.max(-1, Math.min(1, (x - CX) / RADIO))
    const angulo = Math.asin(s) + giro // qué parte de la etiqueta se ve en esta columna
    const u = (((0.5 + angulo / (2 * Math.PI)) % 1) + 1) % 1
    const bajar = elipse * Math.sqrt(1 - s * s) // la curva de los bordes
    ctx.drawImage(textura, Math.floor(u * TEX_ANCHO), 0, 1, TEX_ALTO, x - 0.5 / k, ARRIBA + bajar, 1.4 / k, abajo - ARRIBA)
  }
}

// Dibuja el pocillo girado "giro" radianes en un lienzo cuadrado.
// Con "luz" (franja sacada de la foto) usa la luz de la foto; sin ella, luces dibujadas:
// capas semitransparentes encima del color, así sirven para cualquier color.
export function dibujarPocillo(lienzo, textura, fondo, giro, luz = null) {
  const ctx = lienzo.getContext('2d')
  const k = lienzo.width / 400 // escala del cuadro 400 × 400 al lienzo real
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, lienzo.width, lienzo.height)
  ctx.scale(k, k)

  sombraPiso(ctx, ABAJO + 10)

  // Asa en 3D: es un tubo que sigue una curva en forma de oreja. Cada punto de la curva
  // tiene una distancia al eje del mug ("lejos") y una altura; según el giro se calcula
  // dónde cae en la pantalla y qué tan adelante está ("z"). Así, de frente se ve el aro
  // en perspectiva, como en un mug real. Las partes de atrás se pintan antes del cuerpo
  // (él las tapa) y las de adelante, después.
  const anguloAsa = Math.PI / 2 - giro // el asa está a 90° del diseño
  const inclinacion = ELIPSE / RADIO // la cámara mira un poco desde arriba (como la boca ovalada)
  const puntosAsa = []
  for (let n = 0; n <= 60; n++) {
    const t = n / 60
    const u = 1 - t
    // Curva de Bézier: sale del cuerpo arriba, se abre hacia afuera y vuelve abajo
    const lejos = u ** 3 * RADIO * 0.96 + 3 * u * u * t * (RADIO + ASA * 1.3) + 3 * u * t * t * (RADIO + ASA * 1.3) + t ** 3 * RADIO * 0.96
    const altura = u ** 3 * 150 + 3 * u * u * t * 128 + 3 * u * t * t * 296 + t ** 3 * 278
    const z = lejos * Math.cos(anguloAsa)
    puntosAsa.push({ x: CX + lejos * Math.sin(anguloAsa), y: altura + z * inclinacion, z })
  }
  // Tubo liso: capas de trazo una encima de otra (borde oscuro, color del mug y brillos
  // hacia la luz, que viene de arriba a la izquierda). Se ve redondo.
  const pintarAsa = (adelante) => {
    const tramo = puntosAsa.filter((p) => p.z >= 0 === adelante)
    if (tramo.length < 2) return
    const atras = adelante ? 0 : 0.14
    const capas = [
      { ancho: 19, color: fondo },
      { ancho: 19, color: `rgba(0,0,0,${0.34 + atras})` },
      { ancho: 14, color: fondo },
      { ancho: 14, color: `rgba(0,0,0,${0.1 + atras})` },
      { ancho: 9, color: fondo, dx: -1, dy: -1 },
      { ancho: 9, color: `rgba(0,0,0,${atras})`, dx: -1, dy: -1 },
      { ancho: 5, color: 'rgba(255,255,255,0.16)', dx: -2, dy: -2 },
      { ancho: 2, color: 'rgba(255,255,255,0.5)', dx: -3, dy: -3 },
    ]
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const c of capas) {
      ctx.beginPath()
      tramo.forEach((p, n) => ctx[n ? 'lineTo' : 'moveTo'](p.x + (c.dx || 0), p.y + (c.dy || 0)))
      ctx.lineWidth = c.ancho
      ctx.strokeStyle = c.color
      ctx.stroke()
    }
  }
  pintarAsa(false)



  // Silueta del cuerpo (para recortar la luz)
  const silueta = new Path2D()
  silueta.moveTo(CX - RADIO, ARRIBA)
  silueta.lineTo(CX - RADIO, ABAJO)
  silueta.ellipse(CX, ABAJO, RADIO, ELIPSE, 0, Math.PI, 0, true)
  silueta.lineTo(CX + RADIO, ARRIBA)
  silueta.ellipse(CX, ARRIBA, RADIO, ELIPSE, 0, 0, Math.PI, false)
  silueta.closePath()

  // Cuerpo: columna por columna, cada una con su pedacito de la etiqueta
  ctx.save()
  ctx.clip(silueta)
  pintarEtiqueta(ctx, k, textura, giro, ABAJO, ELIPSE)
  const capa = (gradiente) => {
    ctx.fillStyle = gradiente
    ctx.fillRect(CX - RADIO, ARRIBA - ELIPSE, RADIO * 2, ABAJO - ARRIBA + ELIPSE * 3)
  }
  if (luz) {
    // Luz de la foto estirada sobre el cuerpo. Mug claro: "multiply" oscurece donde la foto
    // es más oscura. Mug oscuro: "screen" suma los brillos de la foto.
    ctx.save()
    ctx.imageSmoothingQuality = 'high'
    ctx.globalCompositeOperation = parseInt(fondo.slice(1, 3), 16) < 128 ? 'screen' : 'multiply'
    ctx.drawImage(luz, CX - RADIO, ARRIBA - ELIPSE, RADIO * 2, ABAJO - ARRIBA + ELIPSE * 3)
    ctx.restore()
    // Un brillo angosto de cerámica esmaltada a la izquierda
    const brillo = ctx.createLinearGradient(CX - RADIO, 0, CX + RADIO, 0)
    brillo.addColorStop(0.2, 'rgba(255,255,255,0)')
    brillo.addColorStop(0.25, 'rgba(255,255,255,0.35)')
    brillo.addColorStop(0.3, 'rgba(255,255,255,0)')
    capa(brillo)
  } else {
  // Luz de lado a lado: bordes oscuros, un brillo fuerte y angosto a la izquierda
  // (como la cerámica esmaltada) y una luz suave de rebote en el borde derecho
  const luces = ctx.createLinearGradient(CX - RADIO, 0, CX + RADIO, 0)
  luces.addColorStop(0, 'rgba(0,0,0,0.42)')
  luces.addColorStop(0.07, 'rgba(0,0,0,0.16)')
  luces.addColorStop(0.17, 'rgba(255,255,255,0.08)')
  luces.addColorStop(0.24, 'rgba(255,255,255,0.5)')
  luces.addColorStop(0.27, 'rgba(255,255,255,0.62)')
  luces.addColorStop(0.31, 'rgba(255,255,255,0.14)')
  luces.addColorStop(0.5, 'rgba(255,255,255,0)')
  luces.addColorStop(0.74, 'rgba(0,0,0,0.1)')
  luces.addColorStop(0.88, 'rgba(0,0,0,0.2)')
  luces.addColorStop(0.94, 'rgba(255,255,255,0.12)')
  luces.addColorStop(1, 'rgba(0,0,0,0.38)')
  capa(luces)
  }
  // Luz de arriba a abajo: el fondo del mug un poco más oscuro
  const alto = ctx.createLinearGradient(0, ARRIBA, 0, ABAJO + ELIPSE)
  alto.addColorStop(0, 'rgba(255,255,255,0.06)')
  alto.addColorStop(0.8, 'rgba(0,0,0,0)')
  alto.addColorStop(1, 'rgba(0,0,0,0.2)')
  capa(alto)
  ctx.restore()

  ctx.strokeStyle = 'rgba(0,0,0,0.16)'
  ctx.lineWidth = 1.5
  ctx.stroke(silueta)

  // Boca del pocillo: el borde (labio) y el interior en sombra
  ctx.beginPath()
  ctx.ellipse(CX, ARRIBA, RADIO, ELIPSE, 0, 0, Math.PI * 2)
  ctx.fillStyle = fondo
  ctx.fill()
  ctx.stroke()
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(CX, ARRIBA + 1, RADIO - 6, ELIPSE - 3.5, 0, 0, Math.PI * 2)
  ctx.fillStyle = fondo
  ctx.fill()
  ctx.clip()
  const adentro = ctx.createLinearGradient(0, ARRIBA - ELIPSE, 0, ARRIBA + ELIPSE)
  adentro.addColorStop(0, 'rgba(0,0,0,0.5)')
  adentro.addColorStop(0.6, 'rgba(0,0,0,0.22)')
  adentro.addColorStop(1, 'rgba(0,0,0,0.08)')
  ctx.fillStyle = adentro
  ctx.fillRect(CX - RADIO, ARRIBA - ELIPSE, RADIO * 2, ELIPSE * 2)
  ctx.restore()
  // Brillo en el labio de adelante
  ctx.beginPath()
  ctx.ellipse(CX, ARRIBA, RADIO - 2.5, ELIPSE - 1.2, 0, 0.15 * Math.PI, 0.85 * Math.PI)
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'
  ctx.lineWidth = 1.6
  ctx.stroke()

  pintarAsa(true)
}

/* Componente con el pocillo que gira: se arrastra con el dedo o el mouse,
   se gira con el deslizador (también con teclado) o gira solo. */
export default function Pocillo3D({ fondo, diseno, zona, descripcion }) {
  const refLienzo = useRef(null)
  const refTextura = useRef(null)
  const refLuz = useRef(null) // luz sacada de la foto del mug (o null: luces dibujadas)
  const [giro, setGiro] = useState(0) // en radianes
  // Gira solo al principio, salvo que la persona prefiera menos movimiento
  const [girando, setGirando] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const arrastre = useRef(null)

  const dibujar = () => {
    if (refLienzo.current && refTextura.current)
      dibujarPocillo(refLienzo.current, refTextura.current, fondo, giro, refLuz.current)
  }

  // Rehace la etiqueta cuando cambia el color o el diseño
  useEffect(() => {
    let vigente = true
    cargarFotoPocillo(fondo).then(async (luz) => {
      const textura = await crearTextura(fondo, diseno, zona).catch(() => crearTextura(fondo, null, zona)) // si la imagen falla, pocillo liso
      if (!vigente) return
      refLuz.current = luz
      refTextura.current = textura
      dibujar()
    })
    return () => {
      vigente = false
    }
  }, [fondo, diseno])

  // Redibuja cada vez que cambia el giro
  useEffect(dibujar, [giro])

  // Giro automático (una vuelta cada ~8 segundos)
  useEffect(() => {
    if (!girando) return
    let anterior = performance.now()
    let cuadro
    const paso = (ahora) => {
      setGiro((g) => (g + ((ahora - anterior) / 8000) * Math.PI * 2) % (Math.PI * 2))
      anterior = ahora
      cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [girando])

  // Arrastrar para girar
  const alPresionar = (e) => {
    setGirando(false)
    arrastre.current = { x: e.clientX, giro }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const alMover = (e) => {
    if (!arrastre.current) return
    const ancho = e.currentTarget.getBoundingClientRect().width
    const dx = ((e.clientX - arrastre.current.x) * 400) / ancho
    setGiro(arrastre.current.giro - dx / RADIO)
  }
  const alSoltar = () => {
    arrastre.current = null
  }

  const grados = Math.round(((((giro * 180) / Math.PI) % 360) + 360) % 360)

  // Botones para ver el mug desde un lado fijo (el ángulo es el giro en grados)
  const LADOS = [
    { nombre: 'Frente', grados: 0 },
    { nombre: 'Lado', grados: 45 },
    { nombre: 'Atrás', grados: 180 },
  ]
  const elegirLado = (g) => {
    setGirando(false)
    setGiro((g * Math.PI) / 180)
  }

  return (
    <div className="pocillo3d">
      <p className="pocillo3d__sello">
        <Icono nombre="girar" tamano={14} /> Vista 3D · 360°
      </p>
      <canvas
        ref={refLienzo}
        width="800"
        height="800"
        className="perso__svg pocillo3d__lienzo"
        role="img"
        aria-label={descripcion}
        onPointerDown={alPresionar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
      />
      <div className="pocillo3d__controles">
        <button
          type="button"
          className="pocillo3d__boton"
          onClick={() => setGirando(!girando)}
          aria-pressed={girando}
        >
          <Icono nombre={girando ? 'pausa' : 'girar'} tamano={18} />
          <span className="solo-lector">{girando ? 'Detener el giro' : 'Girar solo'}</span>
        </button>
        <label className="pocillo3d__rango">
          <span className="solo-lector">Girar el mug</span>
          <input
            type="range"
            min="0"
            max="359"
            value={grados}
            style={{ '--avance': `${(grados / 359) * 100}%` }}
            onChange={(e) => {
              setGirando(false)
              setGiro((Number(e.target.value) * Math.PI) / 180)
            }}
            aria-valuetext={`${grados} grados`}
          />
        </label>
      </div>
      <p className="pocillo3d__ayuda">
        <Icono nombre="girar" tamano={14} /> Arrastra el mug para girarlo 360°
      </p>
      <div className="pocillo3d__lados" role="group" aria-label="Ver el mug desde">
        {LADOS.map((l) => (
          <button
            key={l.nombre}
            type="button"
            className="pocillo3d__lado"
            aria-pressed={!girando && grados === l.grados}
            onClick={() => elegirLado(l.grados)}
          >
            <Icono nombre="pocillo" tamano={20} />
            {l.nombre}
          </button>
        ))}
      </div>
    </div>
  )
}
