import { CATEGORIAS } from '../data/tienda.js'
import Icono from './Icono.jsx'
import Revelar from './Revelar.jsx'
import './Categorias.css'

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
                className={`categoria ${activa === cat.id ? 'categoria--activa' : ''}`}
                aria-pressed={activa === cat.id}
                onClick={() => elegir(cat.id)}
              >
                <span className={`categoria__icono categoria__icono--${cat.color}`}>
                  <Icono nombre={cat.icono} tamano={34} />
                </span>
                <span className="categoria__nombre">{cat.nombre}</span>
              </button>
            </Revelar>
          ))}
          <Revelar as="li" retraso={CATEGORIAS.length * 80}>
            <button
              type="button"
              className="categoria categoria--mas"
              onClick={() => document.getElementById('personaliza')?.scrollIntoView()}
            >
              <span className="categoria__icono categoria__icono--magenta">
                <Icono nombre="magia" tamano={34} />
              </span>
              <span className="categoria__nombre">Algo más</span>
            </button>
          </Revelar>
        </ul>
      </div>
    </section>
  )
}
