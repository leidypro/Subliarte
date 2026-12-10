import { useEffect, useRef } from 'react'

/* Comportamiento común de las ventanas que se abren encima de la página
   (el carrito y la foto en grande):
   - Cierra con la tecla Escape.
   - Bloquea el scroll de la página de fondo.
   - Mueve el foco a la ventana y lo mantiene dentro mientras está abierta (Tab).
   - Al cerrar, devuelve el foco al botón que la abrió.
   Uso: const ref = useDialogo(abierto, alCerrar)  y  <div ref={ref}>...</div> */
// Cuántas ventanas hay abiertas (una puede abrirse encima de otra):
// el scroll de la página se libera solo cuando se cierra la última.
let ventanasAbiertas = 0

export function useDialogo(abierto, alCerrar) {
  const ref = useRef(null)
  // Guardamos alCerrar en una ref para no reiniciar el efecto en cada render.
  const cerrarRef = useRef(alCerrar)
  cerrarRef.current = alCerrar

  useEffect(() => {
    if (!abierto) return
    const anterior = document.activeElement
    const contenedor = ref.current
    ventanasAbiertas++
    document.body.classList.add('sin-scroll')

    // Elementos que se pueden enfocar (se ignoran los que están dentro de algo inerte)
    const enfocables = () =>
      [...contenedor.querySelectorAll('a[href], button:not([disabled]), select, input, textarea, [tabindex]:not([tabindex="-1"])')].filter(
        (el) => !el.closest('[inert]'),
      )

    // Foco al primer elemento (normalmente el botón "Cerrar")
    enfocables()[0]?.focus()

    const alPresionar = (e) => {
      if (e.key === 'Escape') cerrarRef.current()
      if (e.key !== 'Tab') return
      const lista = enfocables()
      if (lista.length === 0) return
      const primero = lista[0]
      const ultimo = lista[lista.length - 1]
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault()
        primero.focus()
      }
    }

    document.addEventListener('keydown', alPresionar)
    return () => {
      document.removeEventListener('keydown', alPresionar)
      ventanasAbiertas--
      if (ventanasAbiertas === 0) document.body.classList.remove('sin-scroll')
      anterior?.focus?.()
    }
  }, [abierto])

  return ref
}
