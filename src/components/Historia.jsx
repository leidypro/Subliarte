import { HISTORIA } from '../data/tienda.js'
import Imagen from './Imagen.jsx'
import Revelar from './Revelar.jsx'
import './Historia.css'

export default function Historia() {
  return (
    <section id="historia" className="seccion" aria-labelledby="titulo-historia">
      <div className="contenedor historia">
        <Revelar className="historia__foto">
          <Imagen src={HISTORIA.imagen} alt={HISTORIA.alt} icono="foto" tono={1} />
        </Revelar>
        <Revelar className="historia__texto" retraso={150}>
          <h2 id="titulo-historia" className="seccion__titulo historia__titulo">{HISTORIA.titulo}</h2>
          {HISTORIA.parrafos.map((parrafo, i) => (
            <p key={i}>{parrafo}</p>
          ))}
        </Revelar>
      </div>
    </section>
  )
}
