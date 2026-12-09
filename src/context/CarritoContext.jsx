import { createContext, useContext, useEffect, useState } from 'react'
import { borrarImagenGuardada, guardarImagenGuardada, leerImagenesGuardadas } from '../utils/almacenImagenes.js'
import { idDiseno } from '../utils/whatsapp.js'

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
  // PNG de los diseños personalizados: { idPersonalizacion: { blob, nombre } }.
  // Se guardan en el navegador con IndexedDB (son muy pesados para localStorage).
  const [imagenes, setImagenes] = useState({})
  const [imagenesLeidas, setImagenesLeidas] = useState(false)

  // Al abrir la página se recuperan las imágenes guardadas
  useEffect(() => {
    leerImagenesGuardadas().then((guardadas) => {
      setImagenes((actuales) => ({ ...guardadas, ...actuales }))
      setImagenesLeidas(true)
    })
  }, [])

  // Si un diseño ya no está en el pedido (se quitó o se vació), se borra su imagen
  useEffect(() => {
    if (!imagenesLeidas) return
    const enUso = new Set(items.map(idDiseno).filter(Boolean))
    const sobrantes = Object.keys(imagenes).filter((id) => !enUso.has(id))
    if (sobrantes.length === 0) return
    sobrantes.forEach(borrarImagenGuardada)
    setImagenes((actuales) => Object.fromEntries(Object.entries(actuales).filter(([id]) => enUso.has(id))))
  }, [items, imagenes, imagenesLeidas])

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
          item.clave === clave ? { ...item, cantidad: item.cantidad + cantidad, seleccionado: true } : item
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
          idPersonalizacion,
          seleccionado: true, // marcado para cotizar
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

  // Marca o desmarca un producto para incluirlo (o no) en la cotización
  function alternarSeleccion(clave) {
    setItems((actuales) =>
      actuales.map((item) => (item.clave === clave ? { ...item, seleccionado: item.seleccionado === false } : item))
    )
  }

  function seleccionarTodo(valor) {
    setItems((actuales) => actuales.map((item) => ({ ...item, seleccionado: valor })))
  }

  function guardarImagen(idPersonalizacion, imagen) {
    setImagenes((actuales) => ({ ...actuales, [idPersonalizacion]: imagen }))
    guardarImagenGuardada(idPersonalizacion, imagen)
  }

  function quitar(clave) {
    setItems((actuales) => actuales.filter((item) => item.clave !== clave))
  }

  function vaciar() {
    setItems([])
  }

  const cantidadTotal = items.reduce((suma, item) => suma + item.cantidad, 0)
  // Los productos guardados antes de existir la selección cuentan como marcados
  const seleccionados = items.filter((item) => item.seleccionado !== false)
  const total = seleccionados.reduce((suma, item) => suma + item.precio * item.cantidad, 0)

  const valor = {
    items,
    cantidadTotal,
    seleccionados,
    total, // solo de los productos marcados para cotizar
    abierto,
    abrir: () => setAbierto(true),
    cerrar: () => setAbierto(false),
    agregar,
    cambiarCantidad,
    quitar,
    vaciar,
    alternarSeleccion,
    seleccionarTodo,
    imagenes,
    guardarImagen,
    aviso,
    avisar: setAviso,
  }

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>
}

export function useCarrito() {
  return useContext(CarritoContext)
}
