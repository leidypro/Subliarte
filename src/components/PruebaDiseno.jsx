import Personalizador from './Personalizador.jsx'
import Revelar from './Revelar.jsx'

/* =====================================================================
   DISEÑA TU PRODUCTO
   Sección de la página con el personalizador completo: el cliente elige
   producto, color, diseño por zona, técnica, cantidades y detalles, lo ve
   al instante y lo agrega al pedido o lo cotiza por WhatsApp.
   Toda la lógica está en Personalizador.jsx.
   ===================================================================== */
export default function PruebaDiseno() {
  return (
    <section id="prueba" className="seccion" aria-labelledby="titulo-prueba">
      <div className="contenedor">
        <div className="seccion__encabezado">
          <h2 id="titulo-prueba" className="seccion__titulo">
            Diseña tu producto
          </h2>
          <p className="seccion__subtitulo">
            Sube tu foto o logo, o escribe una frase, elige dónde va y mira cómo queda antes de pedir.
          </p>
        </div>

        <Revelar>
          <Personalizador />
        </Revelar>
      </div>
    </section>
  )
}
