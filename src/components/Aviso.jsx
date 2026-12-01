import { useCarrito } from '../context/CarritoContext.jsx'
import './Aviso.css'

// Mensajito "Producto agregado al pedido" que aparece abajo unos segundos.
// role="status" hace que los lectores de pantalla también lo anuncien.
export default function Aviso() {
  const { aviso, abrir } = useCarrito()
  return (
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
  )
}
