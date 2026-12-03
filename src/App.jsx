import { useState } from 'react'
import Header from './components/Header.jsx'
import Carrusel from './components/Carrusel.jsx'
import Categorias from './components/Categorias.jsx'
import Catalogo from './components/Catalogo.jsx'
import Personaliza from './components/Personaliza.jsx'
import ComoPedir from './components/ComoPedir.jsx'
import Historia from './components/Historia.jsx'
import Trabajos from './components/Trabajos.jsx'
import Footer from './components/Footer.jsx'
import CarritoPanel from './components/CarritoPanel.jsx'
import BotonWhatsApp from './components/BotonWhatsApp.jsx'
import Aviso from './components/Aviso.jsx'
import { ManchasPagina } from './components/Manchas.jsx'

// Página completa: las secciones van en el mismo orden en que se ven.
export default function App() {
  // Categoría elegida para filtrar el catálogo ('todas' = sin filtro).
  // Vive aquí porque la usan dos secciones: Categorias y Catalogo.
  const [categoria, setCategoria] = useState('todas')

  return (
    <>
      <a href="#contenido" className="saltar">Saltar al contenido</a>
      <Header />
      <main id="contenido" className="principal">
        <Carrusel />
        <Categorias activa={categoria} alElegir={setCategoria} />
        <Catalogo categoria={categoria} alElegir={setCategoria} />
        <Personaliza />
        <ComoPedir />
        <Historia />
        <Trabajos />
        {/* Adorno: manchitas de pintura en los bordes de la página */}
        <ManchasPagina />
      </main>
      <Footer />
      <CarritoPanel />
      <Aviso />
      <BotonWhatsApp />
    </>
  )
}
