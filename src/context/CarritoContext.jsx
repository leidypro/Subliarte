import { createContext, useContext, useEffect, useState } from 'react'

/* =====================================================================
   CARRITO
   Guarda los productos que el cliente va agregando. Cualquier
   componente puede usarlo con:  const carrito = useCarrito()
   El carrito se guarda en localStorage para que no se pierda al recargar.
   ===================================================================== */

const CLAVE_STORAGE = 'subliarte-carrito'
const CarritoContext = createContext(null)

// Lee el carrito guardado. Si no hay nada o está dañado, empieza vacío.
function leerCarritoGuardado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_STORAGE))
    return Array.isArray(guardado) ? guardado : []
  } catch {
    return []
  }
}

export function CarritoProvider({ children }) {
  const [items, setItems] = useState(leerCarritoGuardado)
  const [abierto, setAbierto] = useState(false)
  // Texto que se anuncia a lectores de pantalla y se muestra como aviso.
  const [aviso, setAviso] = useState('')

  // Cada vez que cambian los productos, se guardan en localStorage.
  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify(items))
    } catch {
      // Si el navegador no deja guardar (modo privado), el carrito igual funciona.
    }
  }, [items])

  // El aviso desaparece solo después de 2,5 segundos.
  useEffect(() => {
    if (!aviso) return
    const temporizador = setTimeout(() => setAviso(''), 2500)
    return () => clearTimeout(temporizador)
  }, [aviso])

  // Agrega un producto. Si ya existe con la misma talla y color, suma la cantidad.
  // "extra" (opcional) lo usa el personalizador:
  //   { cantidad, personalizacion: ['Frente: ...', 'Técnica: DTF'], idPersonalizacion }
  // Un producto personalizado nunca se mezcla con el mismo producto sin diseño.
  function agregar(producto, talla, color, extra = {}) {
    const { cantidad = 1, personalizacion, idPersonalizacion } = extra
    const clave = `${producto.id}|${talla || ''}|${color || ''}${idPersonalizacion ? `|p:${idPersonalizacion}` : ''}`
    setItems((actuales) => {
      const existente = actuales.find((item) => item.clave === clave)
      if (existente) {
        return actuales.map((item) =>
          item.clave === clave ? { ...item, cantidad: item.cantidad + cantidad } : item
        )
      }
      return [
        ...actuales,
        {
          clave,
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          nombreTalla: producto.nombreTalla,
          talla,
          color,
          cantidad,
          personalizacion,
        },
      ]
    })
    setAviso(`${producto.nombre} agregado al pedido`)
  }

  // Suma o resta unidades (+1 o -1). Nunca baja de 1: para quitar se usa "quitar".
  function cambiarCantidad(clave, cambio) {
    setItems((actuales) =>
      actuales.map((item) =>
        item.clave === clave ? { ...item, cantidad: Math.max(1, item.cantidad + cambio) } : item
      )
    )
  }

  function quitar(clave) {
    setItems((actuales) => actuales.filter((item) => item.clave !== clave))
  }

  function vaciar() {
    setItems([])
  }

  const cantidadTotal = items.reduce((suma, item) => suma + item.cantidad, 0)
  const total = items.reduce((suma, item) => suma + item.precio * item.cantidad, 0)

  const valor = {
    items,
    cantidadTotal,
    total,
    abierto,
    abrir: () => setAbierto(true),
    cerrar: () => setAbierto(false),
    agregar,
    cambiarCantidad,
    quitar,
    vaciar,
    aviso,
  }

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>
}

export function useCarrito() {
  return useContext(CarritoContext)
}
