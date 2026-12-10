import { useCarrito } from '../context/CarritoContext.jsx'
import Confeti from './Confeti.jsx'
import './Aviso.css'

// Mensajito "Producto agregado al pedido" que aparece abajo unos segundos.
// role="status" hace que los lectores de pantalla también lo anuncien.
export default function Aviso() {
  const { aviso, abrir } = useCarrito()
  // Confeti solo cuando se agrega algo (no con otros avisos). El "key" lo reinicia en cada aviso nuevo.
  const celebrar = aviso.endsWith('agregado al pedido')
  return (
    <>
      {celebrar && <Confeti key={aviso} />}
      <div className="aviso-contenedor" role="status" aria-live="polite">
        {aviso && (
          <div className="aviso">
            <span>✓ {aviso}</span>
            <button type="button" onClick={abrir}>
              Ver pedido
            </button>
          </div>
        )}
      </div>
    </>
  )
}
