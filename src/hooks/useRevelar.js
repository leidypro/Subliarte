import { useEffect, useRef, useState } from 'react'

// Devuelve [ref, visible]. Cuando el elemento con esa ref entra en la
// pantalla al hacer scroll, "visible" pasa a true (una sola vez).
// Se usa para las animaciones suaves de aparición.
export function useRevelar() {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const elemento = ref.current
    if (!elemento) return
    // Navegadores muy viejos sin IntersectionObserver: se muestra de una vez.
    if (!('IntersectionObserver' in window)) {
      setVisible(true)
      return
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setVisible(true)
          observador.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    observador.observe(elemento)
    return () => observador.disconnect()
  }, [])

  return [ref, visible]
}
