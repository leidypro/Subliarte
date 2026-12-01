import { useRevelar } from '../hooks/useRevelar.js'

// Envuelve cualquier contenido para que aparezca suavemente al hacer scroll.
// "retraso" (en milisegundos) sirve para que varias tarjetas aparezcan en cascada.
export default function Revelar({ children, retraso = 0, className = '', as: Etiqueta = 'div' }) {
  const [ref, visible] = useRevelar()
  return (
    <Etiqueta
      ref={ref}
      className={`revelar ${visible ? 'revelar--visible' : ''} ${className}`}
      style={{ transitionDelay: `${retraso}ms` }}
    >
      {children}
    </Etiqueta>
  )
}
