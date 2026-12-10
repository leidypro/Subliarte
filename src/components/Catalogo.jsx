import { CATEGORIAS, PRODUCTOS } from '../data/tienda.js'
import TarjetaProducto from './TarjetaProducto.jsx'
import Revelar from './Revelar.jsx'
import './Catalogo.css'

// Grilla de productos. Muestra todos o solo los de la categoría elegida.
export default function Catalogo({ categoria, alElegir }) {
  const productos = categoria === 'todas' ? PRODUCTOS : PRODUCTOS.filter((p) => p.categoria === categoria)
  const nombreCategoria = CATEGORIAS.find((c) => c.id === categoria)?.nombre

  return (
    <section id="catalogo" className="seccion seccion--suave" aria-labelledby="titulo-catalogo">
      <div className="contenedor">
        <div className="seccion__encabezado">
          <h2 id="titulo-catalogo" className="seccion__titulo">Catálogo</h2>
          <p className="seccion__subtitulo">
            <strong>Todo se puede personalizar</strong> con tu foto, nombre o frase. Toca «Personalizar», mira cómo
            queda y nos lo envías por WhatsApp.
          </p>
        </div>

        {/* Filtros rápidos (también se pueden usar las tarjetas de categoría) */}
        <div className="catalogo__filtros" role="group" aria-label="Filtrar por categoría">
          {[{ id: 'todas', nombre: 'Todos' }, ...CATEGORIAS].map((c) => (
            <button
              type="button"
              key={c.id}
              className={`catalogo__filtro ${categoria === c.id ? 'catalogo__filtro--activo' : ''}`}
              aria-pressed={categoria === c.id}
              onClick={() => alElegir(c.id)}
            >
              {c.nombre}
            </button>
          ))}
        </div>

        {/* Anuncio para lectores de pantalla cuando cambia el filtro */}
        <p className="solo-lector" aria-live="polite">
          {nombreCategoria ? `Mostrando ${productos.length} productos de ${nombreCategoria}` : `Mostrando todos los productos`}
        </p>

        {productos.length === 0 ? (
          <p className="catalogo__vacio">Pronto tendremos productos en esta categoría. ¡Escríbenos por WhatsApp!</p>
        ) : (
          <ul className="catalogo__grilla">
            {productos.map((producto, i) => (
              <Revelar as="li" key={producto.id} retraso={(i % 4) * 80}>
                <TarjetaProducto producto={producto} tono={i} />
              </Revelar>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
