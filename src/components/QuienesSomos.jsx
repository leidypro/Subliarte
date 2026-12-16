import { QUIENES_SOMOS } from '../data/tienda.js'
import Imagen from './Imagen.jsx'
import Manchas from './Manchas.jsx'
import Revelar from './Revelar.jsx'
import './QuienesSomos.css'

/* "Quiénes somos": foto del negocio a un lado y la historia al otro,
   sobre un fondo de colores con manchas de pintura.
   El texto y la foto se cambian en QUIENES_SOMOS (src/data/tienda.js). */
export default function QuienesSomos() {
  return (
    <section id="nosotros" className="seccion quienes-seccion" aria-labelledby="titulo-nosotros">
      {/* Salpicaduras de pintura en las esquinas (las mismas del carrusel) */}
      <Manchas />
      <div className="contenedor quienes">
        <Revelar className="quienes__foto">
          <Imagen src={QUIENES_SOMOS.imagen} alt={QUIENES_SOMOS.alt} icono="foto" tono={1} />
        </Revelar>
        <Revelar className="quienes__texto" retraso={150}>
          <h2 id="titulo-nosotros" className="seccion__titulo quienes__titulo">{QUIENES_SOMOS.titulo}</h2>
          {QUIENES_SOMOS.parrafos.map((parrafo, i) => (
            <p key={i}>{parrafo}</p>
          ))}
        </Revelar>
      </div>
    </section>
  )
}
