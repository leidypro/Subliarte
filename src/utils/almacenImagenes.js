/* =====================================================================
   ALMACÉN DE IMÁGENES DEL DISEÑO (en el navegador, con IndexedDB)
   localStorage solo guarda texto y poco; las imágenes PNG del
   personalizador se guardan aquí para que no se pierdan al recargar.
   Nada sale del computador o celular del cliente.
   Cada diseño se guarda con su id: { id, blob, nombre, url, originales }
   (la maqueta, su enlace en internet si ya se subió y los archivos originales).
   Si el navegador no deja guardar (modo privado), todo sigue funcionando
   pero las imágenes duran solo mientras la página está abierta.
   ===================================================================== */

const BASE = 'subliarte'
const TABLA = 'imagenes'

// Abre (o crea) la base de datos del navegador
function abrir() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error('Sin IndexedDB'))
    const pedido = indexedDB.open(BASE, 1)
    pedido.onupgradeneeded = () => pedido.result.createObjectStore(TABLA, { keyPath: 'id' })
    pedido.onsuccess = () => resolve(pedido.result)
    pedido.onerror = () => reject(pedido.error)
  })
}

// Hace una operación en la tabla y espera a que termine
async function usarTabla(modo, operacion) {
  const db = await abrir()
  return new Promise((resolve, reject) => {
    const transaccion = db.transaction(TABLA, modo)
    const resultado = operacion(transaccion.objectStore(TABLA))
    transaccion.oncomplete = () => {
      db.close()
      resolve(resultado?.result)
    }
    transaccion.onerror = () => reject(transaccion.error)
  })
}

export const guardarImagenGuardada = (id, imagen) =>
  usarTabla('readwrite', (tabla) => tabla.put({ ...imagen, id })).catch(() => {})

// Devuelve { id: { blob, nombre, url, originales } } con todas las imágenes guardadas
export async function leerImagenesGuardadas() {
  try {
    const lista = await usarTabla('readonly', (tabla) => tabla.getAll())
    return Object.fromEntries((lista || []).map(({ id, ...imagen }) => [id, imagen]))
  } catch {
    return {}
  }
}

export const borrarImagenGuardada = (id) => usarTabla('readwrite', (tabla) => tabla.delete(id)).catch(() => {})
