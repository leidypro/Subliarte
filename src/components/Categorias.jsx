import { CATEGORIAS, CATEGORIA_OTROS } from '../data/tienda.js'
import Icono from './Icono.jsx'
import Revelar from './Revelar.jsx'
import './Categorias.css'

// Lo de adentro de cada tarjeta: ícono, nombre, frase corta y flecha
function ContenidoTarjeta({ cat }) {
  return (
    <>
      <span className="categoria__icono">
        <Icono nombre={cat.icono} tamano={24} />
      </span>
      <span className="categoria__textos">
        <span className="categoria__nombre">{cat.nombre}</span>
        {cat.detalle && <span className="categoria__detalle">{cat.detalle}</span>}
      </span>
      <span className="categoria__flecha" aria-hidden="true">
        <Icono nombre="derecha" tamano={18} />
      </span>
    </>
  )
}

// Tarjetas de categoría. Al tocar una, se filtra el catálogo y la página baja hasta él.
export default function Categorias({ activa, alElegir }) {
  const elegir = (id) => {
    alElegir(activa === id ? 'todas' : id) // tocar la misma otra vez quita el filtro
    document.getElementById('catalogo')?.scrollIntoView()
  }

  return (
    <section className="seccion categorias" aria-labelledby="titulo-categorias">
      <div className="contenedor">
        <div className="seccion__encabezado">
          <h2 id="titulo-categorias" className="seccion__titulo">¿Qué quieres estampar?</h2>
          <p className="seccion__subtitulo">Elige una categoría para ver sus productos.</p>
        </div>

        <ul className="categorias__lista">
          {CATEGORIAS.map((cat, i) => (
            <Revelar as="li" key={cat.id} retraso={i * 80}>
              <button
                type="button"
                className={`categoria categoria--${cat.color} ${activa === cat.id ? 'categoria--activa' : ''}`}
                aria-pressed={activa === cat.id}
                onClick={() => elegir(cat.id)}
              >
                <ContenidoTarjeta cat={cat} />
              </button>
            </Revelar>
          ))}
          <Revelar as="li" retraso={CATEGORIAS.length * 80}>
            <button
              type="button"
              className={`categoria categoria--${CATEGORIA_OTROS.color}`}
              onClick={() => document.getElementById('personaliza')?.scrollIntoView()}
            >
              <ContenidoTarjeta cat={CATEGORIA_OTROS} />
            </button>
          </Revelar>
        </ul>
      </div>
    </section>
  )
}
