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
const ASA = 62 // cuánto sale el asa
// Etiqueta: ancho = toda la vuelta, alto = alto del pocillo (misma proporción)
const TEX_ANCHO = 1200
const TEX_ALTO = Math.round((TEX_ANCHO * (ABAJO - ARRIBA)) / (2 * Math.PI * RADIO))
// Parte de la etiqueta donde va el diseño (centrada al frente)
const AREA = { ancho: 0.32, alto: 0.72 }

// Fotos del mug: cada tira tiene 7 fotos del mug girado, de 400 × 348 px.
// "arriba" y "abajo" son la línea del borde de la boca y la de la base; "radio", la mitad del ancho del cuerpo.
const ANGULOS_FOTO = [0, 45, 135, 180, 225, 270, 315]
const FOTO = { ancho: 400, alto: 348, centro: 200, radio: 100, arriba: 50, abajo: 296, elipse: 13 }

// Foto del mug para ese color (o null si no hay foto y toca dibujarlo).
// Se guarda la promesa para no descargar la misma foto varias veces.
const fotosCargadas = {}
export function cargarFotoPocillo(fondo) {
  const url = PERSONALIZADOR.fotosPocillo?.[fondo?.toUpperCase()]
  if (!url) return Promise.resolve(null)
  fotosCargadas[url] ??= cargarImagen(url).catch(() => null) // si falla, se dibuja
  return fotosCargadas[url]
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
// (con "sinFondo" solo el diseño, transparente alrededor: para ponerlo encima de la foto)
export async function crearTextura(fondo, diseno, zona, sinFondo = false) {
  const lienzo = document.createElement('canvas')
  lienzo.width = TEX_ANCHO
  lienzo.height = TEX_ALTO
  const ctx = lienzo.getContext('2d')
  if (!sinFondo) {
    ctx.fillStyle = fondo
    ctx.fillRect(0, 0, TEX_ANCHO, TEX_ALTO)
  }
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

// Mug con foto: se muestra la foto más cercana al giro (con un fundido corto entre una y otra)
// y encima el diseño curvado. El fondo es blanco; en la página el lienzo se mezcla
// con el fondo ("multiply"), así el blanco no se nota.
function dibujarConFoto(ctx, k, foto, textura, fondo, giro) {
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, 400, 400)

  // Las dos fotos entre las que está el giro
  const g = ((((giro * 180) / Math.PI) % 360) + 360) % 360
  let i = 0
  ANGULOS_FOTO.forEach((a, n) => {
    if (a <= g) i = n
  })
  const j = (i + 1) % ANGULOS_FOTO.length
  const desde = ANGULOS_FOTO[i]
  const hasta = j === 0 ? 360 : ANGULOS_FOTO[j]
  const avance = (g - desde) / (hasta - desde)
  const mezcla = Math.min(1, Math.max(0, (avance - 0.45) / 0.1)) // cambia de foto en la mitad del camino

  // La foto se agranda para que su cuerpo mida lo mismo que el mug dibujado
  const esc = RADIO / FOTO.radio
  const x = CX - FOTO.centro * esc
  const y = ARRIBA - FOTO.arriba * esc
  const pintarFoto = (n, alfa) => {
    ctx.globalAlpha = alfa
    ctx.drawImage(foto, n * FOTO.ancho, 0, FOTO.ancho, FOTO.alto, x, y, FOTO.ancho * esc, FOTO.alto * esc)
    ctx.globalAlpha = 1
  }
  pintarFoto(i, 1)
  if (mezcla > 0) pintarFoto(j, mezcla)
  // Sombra suave en el piso ("multiply": solo oscurece lo blanco alrededor de la base)
  ctx.save()
  ctx.globalCompositeOperation = 'multiply'
  sombraPiso(ctx, y + FOTO.abajo * esc + 8)
  ctx.restore()

  // Diseño encima del cuerpo
  const abajo = y + FOTO.abajo * esc
  const elipse = FOTO.elipse * esc
  const cuerpo = new Path2D()
  cuerpo.moveTo(CX - RADIO, ARRIBA)
  cuerpo.lineTo(CX - RADIO, abajo)
  cuerpo.ellipse(CX, abajo, RADIO, elipse, 0, Math.PI, 0, true)
  cuerpo.lineTo(CX + RADIO, ARRIBA)
  cuerpo.ellipse(CX, ARRIBA, RADIO, elipse, 0, 0, Math.PI, false)
  cuerpo.closePath()
  const oscuro = parseInt(fondo.slice(1, 3), 16) < 128
  if (!oscuro) {
    // Mug claro: "multiply" deja ver las sombras de la foto a través del diseño
    ctx.save()
    ctx.clip(cuerpo)
    ctx.globalCompositeOperation = 'multiply'
    pintarEtiqueta(ctx, k, textura, giro, abajo, elipse)
    ctx.restore()
    return
  }
  // Mug oscuro: el diseño se arma en otro lienzo con los brillos de la foto encima
  // ("screen" solo suma luz) y se recorta a la forma del diseño; luego se pega sobre el mug.
  const aparte = document.createElement('canvas')
  aparte.width = ctx.canvas.width
  aparte.height = ctx.canvas.height
  const actx = aparte.getContext('2d')
  actx.scale(k, k)
  actx.clip(cuerpo)
  pintarEtiqueta(actx, k, textura, giro, abajo, elipse)
  const forma = document.createElement('canvas') // copia del diseño solo, para recortar al final
  forma.width = aparte.width
  forma.height = aparte.height
  forma.getContext('2d').drawImage(aparte, 0, 0)
  actx.globalCompositeOperation = 'screen'
  actx.drawImage(foto, (mezcla < 0.5 ? i : j) * FOTO.ancho, 0, FOTO.ancho, FOTO.alto, x, y, FOTO.ancho * esc, FOTO.alto * esc)
  actx.globalCompositeOperation = 'destination-in' // deja solo lo que tiene diseño
  actx.setTransform(1, 0, 0, 1, 0, 0)
  actx.drawImage(forma, 0, 0)
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.drawImage(aparte, 0, 0)
  ctx.restore()
}

// Dibuja el pocillo girado "giro" radianes en un lienzo cuadrado.
// Con "foto" usa las fotos del mug; sin foto lo dibuja: las luces y sombras son capas
// semitransparentes encima del color, así sirven para cualquier color.
export function dibujarPocillo(lienzo, textura, fondo, giro, foto = null) {
  const ctx = lienzo.getContext('2d')
  const k = lienzo.width / 400 // escala del cuadro 400 × 400 al lienzo real
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, lienzo.width, lienzo.height)
  ctx.scale(k, k)
  if (foto) return dibujarConFoto(ctx, k, foto, textura, fondo, giro)

  sombraPiso(ctx, ABAJO + 10)

  // Asa: está a 90° del diseño. Si queda atrás, se dibuja antes que el cuerpo.
  const anguloAsa = Math.PI / 2 - giro
  const asaAdelante = Math.cos(anguloAsa) > 0
  const dibujarAsa = () => {
    const lado = Math.sin(anguloAsa)
    const x0 = CX + RADIO * lado * 0.97
    const sale = ASA * lado
    // La curva del asa (se usa varias veces con distinto grosor y color)
    const curva = (dx, dy) => {
      ctx.beginPath()
      ctx.moveTo(x0 + dx, 146 + dy)
      ctx.bezierCurveTo(x0 + sale * 1.25 + dx, 132 + dy, x0 + sale * 1.25 + dx, 290 + dy, x0 + dx, 276 + dy)
    }
    ctx.lineCap = 'round'
    // Cuerpo del asa en el color del mug
    curva(0, 0)
    ctx.lineWidth = 21
    ctx.strokeStyle = fondo
    ctx.stroke()
    // Sombra general (más oscura cuando queda de lado o atrás)
    ctx.strokeStyle = `rgba(0,0,0,${0.1 + (asaAdelante ? 0 : 0.14) + (1 - Math.abs(lado)) * 0.08})`
    ctx.stroke()
    // Sombra del lado de adentro y brillo del lado de afuera: le dan volumen
    curva(-3 * lado, 2)
    ctx.lineWidth = 11
    ctx.strokeStyle = 'rgba(0,0,0,0.06)'
    ctx.stroke()
    curva(4 * lado, -2)
    ctx.lineWidth = 2.5
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'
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
  pintarEtiqueta(ctx, k, textura, giro, ABAJO, ELIPSE)
  const capa = (gradiente) => {
    ctx.fillStyle = gradiente
    ctx.fillRect(CX - RADIO, ARRIBA - ELIPSE, RADIO * 2, ABAJO - ARRIBA + ELIPSE * 3)
  }
  // Luz de lado a lado: bordes oscuros, un brillo fuerte y angosto a la izquierda
  // (como la cerámica esmaltada) y una luz suave de rebote en el borde derecho
  const luz = ctx.createLinearGradient(CX - RADIO, 0, CX + RADIO, 0)
  luz.addColorStop(0, 'rgba(0,0,0,0.42)')
  luz.addColorStop(0.07, 'rgba(0,0,0,0.16)')
  luz.addColorStop(0.17, 'rgba(255,255,255,0.08)')
  luz.addColorStop(0.24, 'rgba(255,255,255,0.5)')
  luz.addColorStop(0.27, 'rgba(255,255,255,0.62)')
  luz.addColorStop(0.31, 'rgba(255,255,255,0.14)')
  luz.addColorStop(0.5, 'rgba(255,255,255,0)')
  luz.addColorStop(0.74, 'rgba(0,0,0,0.1)')
  luz.addColorStop(0.88, 'rgba(0,0,0,0.2)')
  luz.addColorStop(0.94, 'rgba(255,255,255,0.12)')
  luz.addColorStop(1, 'rgba(0,0,0,0.38)')
  capa(luz)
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

  if (asaAdelante) dibujarAsa()
}

/* Componente con el pocillo que gira: se arrastra con el dedo o el mouse,
   se gira con el deslizador (también con teclado) o gira solo. */
export default function Pocillo3D({ fondo, diseno, zona, descripcion }) {
  const refLienzo = useRef(null)
  const refTextura = useRef(null)
  const refFoto = useRef(null) // foto del mug (o null: se dibuja)
  const [conFoto, setConFoto] = useState(false)
  const [giro, setGiro] = useState(0) // en radianes
  // Gira solo al principio, salvo que la persona prefiera menos movimiento
  const [girando, setGirando] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const arrastre = useRef(null)

  const dibujar = () => {
    if (refLienzo.current && refTextura.current)
      dibujarPocillo(refLienzo.current, refTextura.current, fondo, giro, refFoto.current)
  }

  // Rehace la etiqueta cuando cambia el color o el diseño
  useEffect(() => {
    let vigente = true
    cargarFotoPocillo(fondo).then(async (foto) => {
      // Con foto, la etiqueta lleva solo el diseño (sin el color de fondo)
      const textura = await crearTextura(fondo, diseno, zona, !!foto).catch(() => crearTextura(fondo, null, zona, !!foto)) // si la imagen falla, pocillo liso
      if (!vigente) return
      refFoto.current = foto
      refTextura.current = textura
      setConFoto(!!foto)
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
        className={`perso__svg pocillo3d__lienzo ${conFoto ? 'pocillo3d__lienzo--foto' : ''}`}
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
