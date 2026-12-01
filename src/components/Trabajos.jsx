import { useState } from 'react'
import { TRABAJOS } from '../data/tienda.js'
import Imagen from './Imagen.jsx'
import Lightbox from './Lightbox.jsx'
import Revelar from './Revelar.jsx'
import './Trabajos.css'

// Galería de trabajos realizados. Al tocar una foto se abre en grande.
export default function Trabajos() {
  const [abierta, setAbierta] = useState(null) // índice de la foto abierta, o null

  return (
    <section id="trabajos" className="seccion seccion--suave" aria-labelledby="titulo-trabajos">
      <div className="contenedor">
        <div className="seccion__encabezado">
          <h2 id="titulo-trabajos" className="seccion__titulo">Trabajos realizados</h2>
          <p className="seccion__subtitulo">Algunas de las ideas que ya convertimos en color.</p>
        </div>

        <ul className="galeria">
          {TRABAJOS.map((trabajo, i) => (
            <Revelar as="li" key={trabajo.id} retraso={(i % 3) * 90}>
              <button type="button" className="galeria__item" onClick={() => setAbierta(i)}>
                <Imagen src={trabajo.imagen} alt={trabajo.alt} tono={i} />
                <span className="galeria__titulo">{trabajo.titulo}</span>
                <span className="solo-lector">. Ver en grande</span>
              </button>
            </Revelar>
          ))}
        </ul>
      </div>

      {abierta !== null && (
        <Lightbox fotos={TRABAJOS} indice={abierta} alCambiar={setAbierta} alCerrar={() => setAbierta(null)} />
      )}
    </section>
  )
}
