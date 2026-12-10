import { INFO_COMPRA } from '../data/tienda.js'
import Icono from './Icono.jsx'
import Revelar from './Revelar.jsx'
import './ComoPedir.css'

const PASOS = [
  {
    icono: 'elegir',
    titulo: 'Elige tu producto',
    texto: 'Explora el catálogo, toca «Personalizar» y mira cómo queda tu foto, nombre o frase.',
  },
  {
    icono: 'enviar',
    titulo: 'Envía tu diseño',
    texto: 'Manda el pedido por WhatsApp junto con tu foto, logo o idea. Si aún no lo tienes listo, cuéntanos y lo revisamos contigo.',
  },
  {
    icono: 'recibir',
    titulo: 'Recibe tu pedido',
    texto: 'Lo estampamos con cuidado. Lo recoges en Paipa o te lo enviamos a cualquier lugar de Colombia.',
  },
]

export default function ComoPedir() {
  return (
    <section id="como-pedir" className="seccion seccion--suave" aria-labelledby="titulo-como-pedir">
      <div className="contenedor">
        <div className="seccion__encabezado">
          <h2 id="titulo-como-pedir" className="seccion__titulo">¿Cómo pedir?</h2>
          <p className="seccion__subtitulo">Hacer tu pedido es muy fácil y la compra se cierra por WhatsApp.</p>
        </div>

        <ol className="pasos">
          {PASOS.map((paso, i) => (
            <Revelar as="li" key={paso.titulo} retraso={i * 120} className={`paso paso--${i}`}>
              <span className="paso__numero" aria-hidden="true">{i + 1}</span>
              <span className="paso__icono">
                <Icono nombre={paso.icono} tamano={38} grosor={1.8} />
              </span>
              <h3>
                <span className="solo-lector">Paso {i + 1}: </span>
                {paso.titulo}
              </h3>
              <p>{paso.texto}</p>
            </Revelar>
          ))}
        </ol>

        {/* Barra de confianza: pago, entrega, mínimo y envíos (datos en tienda.js) */}
        <Revelar className="info-compra" retraso={200}>
          <h3 className="solo-lector">Antes de pedir, ten en cuenta</h3>
          <ul className="info-compra__lista">
            {INFO_COMPRA.map((dato) => (
              <li key={dato.titulo} className="info-compra__dato">
                <span className="info-compra__icono">
                  <Icono nombre={dato.icono} tamano={22} />
                </span>
                <p className="info-compra__titulo">{dato.titulo}</p>
                <p className="info-compra__detalle">{dato.detalle}</p>
              </li>
            ))}
          </ul>
        </Revelar>
      </div>
    </section>
  )
}
