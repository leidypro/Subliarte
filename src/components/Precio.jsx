import { formatearPrecio } from '../utils/formato.js'

// Precio "Desde $ 20.000" y, si está en oferta, el precio anterior tachado.
// Lo usan la tarjeta y la ventana del producto.
export default function Precio({ producto }) {
  return (
    <p className="producto__precio">
      Desde <strong>{formatearPrecio(producto.precio)}</strong>
      {producto.precioAntes > producto.precio && (
        <>
          {' '}
          <s className="producto__antes">
            <span className="solo-lector">antes </span>
            {formatearPrecio(producto.precioAntes)}
          </s>
        </>
      )}
    </p>
  )
}
