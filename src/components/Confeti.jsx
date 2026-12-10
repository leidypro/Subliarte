import { useState } from 'react'
import './Confeti.css'

// Colores del confeti: los del logo
const COLORES = ['var(--magenta)', 'var(--cian)', 'var(--amarillo)']
const CANTIDAD = 26

// Lluvia corta de papelitos de colores al agregar algo al pedido.
// Es solo decoración: aria-hidden y no se puede tocar (pointer-events: none).
// No se muestra si la persona pidió "reducir movimiento" en su celular o computador.
export default function Confeti() {
  // Las posiciones al azar se calculan una sola vez (useState), así no saltan si la página se redibuja
  const [papelitos] = useState(() =>
    Array.from({ length: CANTIDAD }, (_, i) => ({
      '--x': `${Math.round((Math.random() - 0.5) * 320)}px`, // hacia dónde sale (izquierda o derecha)
      '--y': `${Math.round(160 + Math.random() * 160)}px`, // qué tan alto sube
      '--giro': `${Math.round(Math.random() * 720 - 360)}deg`,
      '--retraso': `${Math.round(Math.random() * 120)}ms`,
      background: COLORES[i % COLORES.length],
    })),
  )
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null
  return (
    <div className="confeti" aria-hidden="true">
      {papelitos.map((estilo, i) => (
        <span key={i} style={estilo} />
      ))}
    </div>
  )
}
