/* =====================================================================
   ÍCONOS
   Íconos sencillos dibujados en SVG (sin librerías).
   Uso: <Icono nombre="carrito" />   El color lo toma del texto (currentColor).
   Son decorativos (aria-hidden): el texto accesible lo pone quien los usa.
   ===================================================================== */

const TRAZOS = {
  camiseta: (
    <path d="M9 3 4 5.5 2 10l3 1.5 1.5-1.5V21h11V10l1.5 1.5L22 10l-2-4.5L15 3a3 3 0 0 1-6 0Z" />
  ),
  buzo: (
    <>
      <path d="M8.5 4 5 6 2 16l3 1 2-5.5V21h10v-9.5l2 5.5 3-1-3-10-3.5-2" />
      <path d="M8.5 4c0 2.5 1.5 4 3.5 4s3.5-1.5 3.5-4c0-1-1.5-1.5-3.5-1.5S8.5 3 8.5 4Z" />
      <path d="M9 15h6v3H9z" />
    </>
  ),
  pocillo: (
    <>
      <path d="M4 8h12v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z" />
      <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8 2.5c-.6.8-.6 1.7 0 2.5M12 2.5c-.6.8-.6 1.7 0 2.5" />
    </>
  ),
  gorra: (
    <>
      <path d="M3 15a9 8 0 0 1 18 0Z" />
      <path d="M12 7v8M3 15h18.5a1.5 1.5 0 0 1-1.5 2H3.5" />
      <circle cx="12" cy="6" r=".6" />
    </>
  ),
  bolso: (
    <>
      <path d="M5 9h14l-1.2 12H6.2Z" />
      <path d="M9 9V7a3 3 0 0 1 6 0v2" />
    </>
  ),
  magia: (
    <>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
      <path d="M12 8.5 13.2 11 16 12l-2.8 1.1L12 15.5l-1.2-2.4L8 12l2.8-1Z" />
      <path d="m5.6 5.6 1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  carrito: (
    <>
      <path d="M2.5 3.5h2.2l2.6 11.3a1.6 1.6 0 0 0 1.6 1.2h8.2a1.6 1.6 0 0 0 1.5-1.1L21 8H6" />
      <circle cx="9.5" cy="20" r="1.3" />
      <circle cx="17.5" cy="20" r="1.3" />
    </>
  ),
  whatsapp: (
    // Burbuja de chat con un teléfono (ícono genérico de chat/llamada).
    <>
      <path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3Z" />
      <path d="M9 8.5c.3-.5.9-.6 1.2-.2l.8 1.3c.2.4 0 .8-.3 1.1-.3.2-.3.6-.1.9a6 6 0 0 0 2.2 2.2c.3.2.7.2.9-.1.3-.3.7-.5 1.1-.3l1.3.8c.4.3.3.9-.2 1.2-1.4 1-3.5.2-5.2-1.6S8 9.9 9 8.5Z" />
    </>
  ),
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  cerrar: <path d="M6 6l12 12M18 6 6 18" />,
  izquierda: <path d="m15 5-7 7 7 7" />,
  derecha: <path d="m9 5 7 7-7 7" />,
  arriba: <path d="m5 15 7-7 7 7" />,
  abajo: <path d="m5 9 7 7 7-7" />,
  mas: <path d="M12 5v14M5 12h14" />,
  listo: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  menos: <path d="M5 12h14" />,
  basura: (
    <>
      <path d="M4 7h16M10 11v6M14 11v6" />
      <path d="M6 7l1 13h10l1-13M9 7V4h6v3" />
    </>
  ),
  pausa: <path d="M8 5v14M16 5v14" />,
  play: <path d="M7 4.5v15l12-7.5Z" />,
  ubicacion: (
    <>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  reloj: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  pago: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3 10h18M7 15h3" />
    </>
  ),
  capas: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </>
  ),
  camion: (
    <>
      <path d="M2 6h12v10H2zM14 9.5h4l3 3.5v3h-7" />
      <circle cx="6.5" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </>
  ),
  pausa: <path d="M8 5v14M16 5v14" />,
  girar: (
    <>
      <path d="M20 12a8 8 0 1 1-2.3-5.6" />
      <path d="M20 4v5h-5" />
    </>
  ),
  pincel: (
    <>
      <path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4Z" />
      <path d="M7 17.5c-1.5 0-3 1-3 3v1h1.5c2 0 3.5-1.5 3.5-3" />
    </>
  ),
  recortar: <path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14" />,
  regla: <path d="M3 16.5 16.5 3 21 7.5 7.5 21 3 16.5ZM7.5 12.5l2 2M10.5 9.5l2 2M13.5 6.5l2 2" />,
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r=".6" />
    </>
  ),
  facebook: (
    <path d="M14 21v-8h3l.5-3.5H14V7.8c0-1 .4-1.8 1.8-1.8H18V3a17 17 0 0 0-2.8-.2C12.6 2.8 11 4.3 11 7v2.5H8V13h3v8" />
  ),
  tiktok: (
    <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.3 2.6 2 4.4 5 4.6" />
  ),
  // Pasos de "¿Cómo pedir?"
  elegir: (
    <>
      <path d="M9 11l3 3 8-8" />
      <path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" />
    </>
  ),
  enviar: (
    <>
      <path d="M21 3 10 14" />
      <path d="M21 3 14.5 21 10 14 3 9.5Z" />
    </>
  ),
  recibir: (
    <>
      <path d="M3 8l9-5 9 5v8l-9 5-9-5Z" />
      <path d="M3 8l9 5 9-5M12 13v8" />
    </>
  ),
  foto: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="m21 16-5-5-9 8" />
    </>
  ),
}

export default function Icono({ nombre, tamano = 24, grosor = 2, className = '' }) {
  return (
    <svg
      className={className}
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {TRAZOS[nombre] || TRAZOS.magia}
    </svg>
  )
}
