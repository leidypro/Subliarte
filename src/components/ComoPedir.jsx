import { INFO_COMPRA } from '../data/tienda.js'
import Icono from './Icono.jsx'
import Revelar from './Revelar.jsx'
import './ComoPedir.css'

const PASOS = [
  {
    icono: 'elegir',
    titulo: 'Elige tu producto',
    texto: 'Explora el catálogo, escoge la talla y el color, y agrégalo a tu pedido.',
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

// Lo que más preguntan antes de comprar (los datos están en tienda.js)
const INFO = [
  { icono: 'pago', titulo: 'Formas de pago', pagos: INFO_COMPRA.pagos, nota: INFO_COMPRA.notaPago },
  { icono: 'reloj', titulo: 'Tiempo de entrega', valor: INFO_COMPRA.entrega, nota: INFO_COMPRA.notaEntrega },
  { icono: 'capas', titulo: 'Pedido mínimo', valor: INFO_COMPRA.minimo, nota: INFO_COMPRA.notaMinimo },
  { icono: 'camion', titulo: 'Envíos', valor: INFO_COMPRA.envios, nota: INFO_COMPRA.notaEnvios },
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

        {/* Pago, entrega, mínimo y envíos: responde las preguntas antes de que lleguen */}
        <Revelar className="info-compra" retraso={200}>
          <h3 className="info-compra__titulo">Antes de pedir, ten en cuenta</h3>
          <ul className="info-compra__lista">
            {INFO.map((dato) => (
              <li key={dato.titulo} className="info-compra__dato">
                <span className="info-compra__icono">
                  <Icono nombre={dato.icono} tamano={24} />
                </span>
                <div>
                  <h4 className="info-compra__nombre">{dato.titulo}</h4>
                  {dato.pagos ? (
                    <ul className="info-compra__pagos">
                      {dato.pagos.map((pago) => (
                        <li key={pago}>{pago}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="info-compra__valor">{dato.valor}</p>
                  )}
                  <p className="info-compra__nota">{dato.nota}</p>
                </div>
              </li>
            ))}
          </ul>
        </Revelar>
      </div>
    </section>
  )
}
