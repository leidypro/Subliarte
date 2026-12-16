import { useEffect, useState } from 'react'
import { useCarrito } from '../context/CarritoContext.jsx'
import Icono from './Icono.jsx'
import './Header.css'

// Enlaces del menú: "href" apunta al id de cada sección.
// Se exportan para reutilizarlos en el pie de página (Footer.jsx).
export const ENLACES = [
  { href: '#inicio', texto: 'Inicio' },
  { href: '#catalogo', texto: 'Catálogo' },
  { href: '#personaliza', texto: 'Personaliza' },
  { href: '#nosotros', texto: 'Nosotros' },
  { href: '#trabajos', texto: 'Trabajos' },
  { href: '#contacto', texto: 'Contacto' },
]

export default function Header() {
  const carrito = useCarrito()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [conSombra, setConSombra] = useState(false)
  const [activo, setActivo] = useState('#inicio')

  // Pone sombra al header cuando la página baja un poco.
  useEffect(() => {
    const alHacerScroll = () => setConSombra(window.scrollY > 10)
    alHacerScroll()
    window.addEventListener('scroll', alHacerScroll, { passive: true })
    return () => window.removeEventListener('scroll', alHacerScroll)
  }, [])

  // Marca en el menú la sección que se está viendo.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) setActivo(`#${entrada.target.id}`)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )
    ENLACES.forEach(({ href }) => {
      const seccion = document.querySelector(href)
      if (seccion) observador.observe(seccion)
    })
    return () => observador.disconnect()
  }, [])

  // Cierra el menú del celular con la tecla Escape.
  useEffect(() => {
    if (!menuAbierto) return
    const alPresionar = (e) => e.key === 'Escape' && setMenuAbierto(false)
    document.addEventListener('keydown', alPresionar)
    return () => document.removeEventListener('keydown', alPresionar)
  }, [menuAbierto])

  return (
    <header className={`header ${conSombra ? 'header--sombra' : ''}`}>
      <div className="contenedor header__barra">
        <a href="#inicio" className="header__logo">
          {/* Logo original, sin modificar */}
          <img src="/img/logo/subliarte-logo.svg" alt="SUBLIARTE, tus ideas a todo color. Ir al inicio" width="226" height="41" />
        </a>

        <nav aria-label="Menú principal">
          <ul id="menu-principal" className={`header__menu ${menuAbierto ? 'header__menu--abierto' : ''}`}>
            {ENLACES.map((enlace) => (
              <li key={enlace.href}>
                <a
                  href={enlace.href}
                  className={activo === enlace.href ? 'activo' : ''}
                  aria-current={activo === enlace.href ? 'true' : undefined}
                  onClick={() => setMenuAbierto(false)}
                >
                  {enlace.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header__acciones">
          <button type="button" className="header__carrito" onClick={carrito.abrir} id="boton-carrito">
            <Icono nombre="carrito" tamano={26} />
            <span className="solo-lector">Ver pedido, {carrito.cantidadTotal} productos</span>
            {carrito.cantidadTotal > 0 && (
              <span className="header__contador" key={carrito.cantidadTotal} aria-hidden="true">
                {carrito.cantidadTotal}
              </span>
            )}
          </button>

          <button
            type="button"
            className="header__hamburguesa"
            aria-expanded={menuAbierto}
            aria-controls="menu-principal"
            onClick={() => setMenuAbierto(!menuAbierto)}
          >
            <Icono nombre={menuAbierto ? 'cerrar' : 'menu'} tamano={26} />
            <span className="solo-lector">{menuAbierto ? 'Cerrar menú' : 'Abrir menú'}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
