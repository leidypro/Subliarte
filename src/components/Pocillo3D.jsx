import { useEffect, useRef, useState } from 'react'
import { ajusteDe, colocar, colorLetra, letraDe, partirTexto, proporcionDe, tamanoLetraPara, tieneDiseno } from './Maqueta.jsx'
import Icono from './Icono.jsx'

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
const ASA = 62 // cuánto sale el asa
// Etiqueta: ancho = toda la vuelta, alto = alto del pocillo (misma proporción)
const TEX_ANCHO = 1200
const TEX_ALTO = Math.round((TEX_ANCHO * (ABAJO - ARRIBA)) / (2 * Math.PI * RADIO))
// Parte de la etiqueta donde va el diseño (centrada al frente)
const AREA = { ancho: 0.32, alto: 0.72 }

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

// Dibuja el pocillo girado "giro" radianes en un lienzo cuadrado
export function dibujarPocillo(lienzo, textura, fondo, giro) {
  const ctx = lienzo.getContext('2d')
  const k = lienzo.width / 400 // escala del cuadro 400 × 400 al lienzo real
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, lienzo.width, lienzo.height)
  ctx.scale(k, k)

  // Sombra en el piso
  ctx.fillStyle = 'rgba(0,0,0,0.08)'
  ctx.beginPath()
  ctx.ellipse(200, 364, 130, 10, 0, 0, Math.PI * 2)
  ctx.fill()

  // Asa: está a 90° del diseño. Si queda atrás, se dibuja antes que el cuerpo.
  const anguloAsa = Math.PI / 2 - giro
  const asaAdelante = Math.cos(anguloAsa) > 0
  const dibujarAsa = () => {
    const lado = Math.sin(anguloAsa)
    const x0 = CX + RADIO * lado * 0.97
    const sale = ASA * lado
    ctx.lineCap = 'round'
    ctx.lineWidth = 18
    ctx.beginPath()
    ctx.moveTo(x0, 150)
    ctx.bezierCurveTo(x0 + sale * 1.2, 140, x0 + sale * 1.2, 282, x0, 272)
    ctx.strokeStyle = fondo
    ctx.stroke()
    // Más oscura cuando queda de lado o atrás
    ctx.strokeStyle = `rgba(0,0,0,${0.12 + (asaAdelante ? 0 : 0.12)})`
    ctx.stroke()
  }
  if (!asaAdelante) dibujarAsa()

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
  const columnas = Math.ceil(RADIO * 2 * k)
  for (let i = 0; i < columnas; i++) {
    const x = CX - RADIO + (i + 0.5) / k
    const s = Math.max(-1, Math.min(1, (x - CX) / RADIO))
    const angulo = Math.asin(s) + giro // qué parte de la etiqueta se ve en esta columna
    const u = (((0.5 + angulo / (2 * Math.PI)) % 1) + 1) % 1
    const bajar = ELIPSE * Math.sqrt(1 - s * s) // la curva de los bordes
    ctx.drawImage(textura, Math.floor(u * TEX_ANCHO), 0, 1, TEX_ALTO, x - 0.5 / k, ARRIBA + bajar, 1.4 / k, ABAJO - ARRIBA)
  }
  // Luz: oscuro en los bordes y un brillo a la izquierda (da el volumen)
  const luz = ctx.createLinearGradient(CX - RADIO, 0, CX + RADIO, 0)
  luz.addColorStop(0, 'rgba(0,0,0,0.28)')
  luz.addColorStop(0.18, 'rgba(0,0,0,0.04)')
  luz.addColorStop(0.3, 'rgba(255,255,255,0.32)')
  luz.addColorStop(0.42, 'rgba(255,255,255,0.05)')
  luz.addColorStop(0.75, 'rgba(0,0,0,0.06)')
  luz.addColorStop(1, 'rgba(0,0,0,0.32)')
  ctx.fillStyle = luz
  ctx.fillRect(CX - RADIO, ARRIBA - ELIPSE, RADIO * 2, ABAJO - ARRIBA + ELIPSE * 3)
  ctx.restore()

  ctx.strokeStyle = 'rgba(0,0,0,0.14)'
  ctx.lineWidth = 2
  ctx.stroke(silueta)

  // Boca del pocillo (con el interior oscuro)
  ctx.beginPath()
  ctx.ellipse(CX, ARRIBA, RADIO, ELIPSE, 0, 0, Math.PI * 2)
  ctx.fillStyle = fondo
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(CX, ARRIBA + 1.5, RADIO - 7, ELIPSE - 4, 0, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(0,0,0,0.24)'
  ctx.fill()

  if (asaAdelante) dibujarAsa()
}

/* Componente con el pocillo que gira: se arrastra con el dedo o el mouse,
   se gira con el deslizador (también con teclado) o gira solo. */
export default function Pocillo3D({ fondo, diseno, zona, descripcion }) {
  const refLienzo = useRef(null)
  const refTextura = useRef(null)
  const [giro, setGiro] = useState(0) // en radianes
  // Gira solo al principio, salvo que la persona prefiera menos movimiento
  const [girando, setGirando] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const arrastre = useRef(null)

  const dibujar = () => {
    if (refLienzo.current && refTextura.current) dibujarPocillo(refLienzo.current, refTextura.current, fondo, giro)
  }

  // Rehace la etiqueta cuando cambia el color o el diseño
  useEffect(() => {
    let vigente = true
    crearTextura(fondo, diseno, zona)
      .catch(() => crearTextura(fondo, null, zona)) // si la imagen falla, pocillo liso
      .then((textura) => {
        if (!vigente) return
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

  return (
    <div className="pocillo3d">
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
            onChange={(e) => {
              setGirando(false)
              setGiro((Number(e.target.value) * Math.PI) / 180)
            }}
            aria-valuetext={`${grados} grados`}
          />
        </label>
      </div>
      <p className="pocillo3d__ayuda">Arrastra el mug para girarlo</p>
    </div>
  )
}
