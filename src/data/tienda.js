/* =====================================================================
   TIENDA SUBLIARTE — ÚNICO ARCHIVO DE DATOS
   ---------------------------------------------------------------------
   Aquí está TODO lo que cambia con frecuencia: datos del negocio,
   carrusel, categorías, productos, tallas, otros productos, historia
   y fotos de trabajos. Los componentes solo leen este archivo, así
   que para agregar o cambiar algo NO hace falta tocar los componentes.

   Reglas rápidas:
   - Las fotos van en la carpeta public/img/... y aquí se escriben
     empezando con /img/  (ejemplo: '/img/productos/gorra.jpg').
   - Si dejas  imagen: ''  se muestra un marcador de colores
     ("Foto próximamente") hasta que tengas la foto real.
   - Los precios se escriben como número, SIN puntos ni signo $
     (ejemplo: 30000). La página los muestra como "$ 30.000".
   - Los textos entre [corchetes] son datos que debes reemplazar.
   ===================================================================== */

/* ---------- 1. Datos del negocio ---------- */
export const NEGOCIO = {
  nombre: 'SUBLIARTE',
  eslogan: 'Tus ideas a todo color',
  // Número de WhatsApp con indicativo de Colombia (57), sin +, espacios ni guiones.
  whatsapp: '573118995497',
  ciudad: 'Paipa, Boyacá',
  direccion: '[Dirección en Paipa]',
  horario: [
    // Cada línea es un renglón del horario en el pie de página.
    '[Lunes a viernes: 8:00 a. m. – 6:00 p. m.]',
    '[Sábados: 9:00 a. m. – 1:00 p. m.]',
  ],
  // El mismo horario, pero en el formato que entiende Google (días en inglés:
  // Mo Tu We Th Fr Sa Su). Ejemplo: ['Mo-Fr 08:00-18:00', 'Sa 09:00-13:00']
  // Déjalo vacío [] hasta confirmar el horario real.
  horarioGoogle: [],
  // Deja la dirección en '' si aún no tienes esa red social: no se mostrará.
  redes: {
    instagram: '[https://instagram.com/tu-usuario]',
    facebook: '[https://facebook.com/tu-pagina]',
    tiktok: '[https://tiktok.com/@tu-usuario]',
  },
  // Mapa de Google Maps. Para tu ubicación exacta: en Google Maps busca
  // tu local → Compartir → Insertar un mapa → copia solo la dirección que
  // está dentro de src="..." y pégala aquí.
  mapa: 'https://www.google.com/maps?q=Paipa,+Boyac%C3%A1,+Colombia&z=14&output=embed',
}

/* ---------- 2. Tallas ----------
   Listas reutilizables. Un producto usa una de ellas en "tallas".
   Si un producto no lleva talla (ej. un bolso), no le pongas "tallas". */
export const TALLAS_ADULTO = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
export const TALLAS_NINO = ['2', '4', '6', '8', '10', '12', '14', '16']
export const TAMANOS_POCILLO = ['11 oz (325 ml)', '15 oz (440 ml)']

/* Guía de tallas: medidas de la prenda en centímetros.
   - ancho: de axila a axila, con la camiseta acostada.
   - largo: desde el hombro (junto al cuello) hasta el borde de abajo.
   En la ventana del producto aparece "Guía de tallas" solo si sus tallas
   tienen medidas aquí. ⚠️ EJEMPLO: mide sus prendas reales y cámbialas. */
export const MEDIDAS_TALLAS = {
  2: { ancho: 30, largo: 40 },
  4: { ancho: 32, largo: 44 },
  6: { ancho: 35, largo: 48 },
  8: { ancho: 38, largo: 52 },
  10: { ancho: 41, largo: 56 },
  12: { ancho: 44, largo: 60 },
  14: { ancho: 46, largo: 63 },
  16: { ancho: 48, largo: 66 },
  XS: { ancho: 46, largo: 66 },
  S: { ancho: 49, largo: 69 },
  M: { ancho: 52, largo: 72 },
  L: { ancho: 55, largo: 74 },
  XL: { ancho: 58, largo: 76 },
  XXL: { ancho: 61, largo: 78 },
}

/* Cómo se paga, cuánto se demora, pedido mínimo y envíos.
   Sale como una barra en "¿Cómo pedir?". Los que tienen enVentana: true
   también salen debajo del precio en la ventana de cada producto.
   - icono:   nombre de un ícono de Icono.jsx
   - titulo:  frase corta en negrita (mejor si cabe en una línea)
   - detalle: nota corta debajo
   ⚠️ EJEMPLO: confirma cada dato con el negocio antes de publicar. */
export const INFO_COMPRA = [
  { icono: 'pago', titulo: 'Paga con Nequi o Daviplata', detalle: 'También Bancolombia y efectivo · Anticipo del 50 %', enVentana: true },
  { icono: 'reloj', titulo: 'Entrega en 2 a 3 días hábiles', detalle: 'En pedidos grandes, según la cantidad', enVentana: true },
  { icono: 'capas', titulo: 'Pedidos desde 1 unidad', detalle: 'Precio especial por cantidad' },
  { icono: 'camion', titulo: 'Envíos a toda Colombia', detalle: 'O recoge tu pedido en Paipa' },
]

/* ---------- 3. Colores ----------
   Colores disponibles para elegir. "hex" es el color del circulito. */
const BLANCO = { nombre: 'Blanco', hex: '#FFFFFF' }
const NEGRO = { nombre: 'Negro', hex: '#111111' }
const GRIS = { nombre: 'Gris jaspe', hex: '#A9A9AE' }
const AZUL = { nombre: 'Azul oscuro', hex: '#1F2F6B' }
const ROJO = { nombre: 'Rojo', hex: '#C8102E' }
const ROSADO = { nombre: 'Rosado', hex: '#F7A8C8' }
const CELESTE = { nombre: 'Celeste', hex: '#8FD3F5' }
const CRUDO = { nombre: 'Crudo', hex: '#EFE6D2' }

/* ---------- 4. Carrusel (parte de arriba de la página) ----------
   Puedes tener las diapositivas que quieras. "mensaje" es el texto que
   se escribe solo en WhatsApp al tocar "Cotiza por WhatsApp".
   - resaltar: (opcional) palabra o frase del título que lleva el subrayado
               amarillo. Debe estar escrita igual que en "titulo". */
export const DIAPOSITIVAS = [
  {
    id: 'principal',
    titulo: 'Tus ideas a todo color',
    resaltar: 'a todo color',
    texto: 'Estampamos camisetas, buzos, pocillos, gorras y bolsos con sublimación y DTF en Paipa. Enviamos a toda Colombia.',
    imagen: '', // ejemplo: '/img/carrusel/principal.jpg'
    alt: 'Camisetas y pocillos estampados a todo color',
    icono: 'camiseta',
    mensaje: '¡Hola SUBLIARTE! Quiero cotizar un estampado.',
  },
  {
    id: 'regalos',
    titulo: 'Regalos que se recuerdan',
    resaltar: 'se recuerdan',
    texto: 'Pocillos, camisetas y cojines con tus fotos y frases para cumpleaños, aniversarios y fechas especiales.',
    imagen: '',
    alt: 'Pocillos personalizados para regalar',
    icono: 'pocillo',
    mensaje: '¡Hola SUBLIARTE! Quiero cotizar un regalo personalizado.',
  },
  {
    id: 'grupos',
    titulo: 'Uniformes para tu equipo',
    resaltar: 'equipo',
    texto: 'Camisetas y buzos para empresas, colegios, equipos y eventos. Pregunta por precios especiales por cantidad.',
    imagen: '',
    alt: 'Uniformes estampados para equipos y empresas',
    icono: 'buzo',
    mensaje: '¡Hola SUBLIARTE! Quiero cotizar uniformes o un pedido por cantidad.',
  },
  {
    id: 'otra-idea',
    titulo: '¿Tienes otra idea? ¡Cuéntanos!',
    resaltar: '¡Cuéntanos!',
    texto: 'También estampamos cojines, termos, mousepads, rompecabezas, llaveros y mucho más.',
    imagen: '',
    alt: 'Productos personalizados variados',
    icono: 'magia',
    mensaje: '¡Hola SUBLIARTE! Tengo una idea y quiero cotizarla.',
    manchas: true, // adorno de manchas de pintura (true = se muestran)
  },
]

/* ---------- 5. Categorías ----------
   "id" debe coincidir con la "categoria" de cada producto.
   "icono" puede ser: camiseta, buzo, pocillo, gorra, bolso.
   "color" es el color del círculo del ícono: magenta, cian o amarillo. */
export const CATEGORIAS = [
  { id: 'camisetas', nombre: 'Camisetas', icono: 'camiseta', color: 'magenta' },
  { id: 'buzos', nombre: 'Buzos', icono: 'buzo', color: 'cian' },
  { id: 'pocillos', nombre: 'Pocillos', icono: 'pocillo', color: 'amarillo' },
  { id: 'gorras', nombre: 'Gorras', icono: 'gorra', color: 'magenta' },
  { id: 'bolsos', nombre: 'Bolsos', icono: 'bolso', color: 'cian' },
]

/* ---------- 6. Productos del catálogo ----------
   Campos de cada producto:
   - id:          identificador único, en minúscula y con guiones.
   - nombre:      como se verá en la página y en el mensaje de WhatsApp.
   - categoria:   uno de los "id" de CATEGORIAS.
   - precio:      precio base ("Desde"), como número.
   - descripcion: frase corta.
   - imagen:      ruta de la foto, o '' para el marcador.
   - tallas:      (opcional) una lista de tallas.
   - nombreTalla: (opcional) cómo se llama la opción. Por defecto "Talla".
   - colores:     (opcional) lista de colores.
   - etiqueta:    (opcional) cinta sobre la foto, ej. 'Más vendido' o 'Nuevo'.
   ⚠️ LOS PRECIOS SON DE EJEMPLO: cámbialos por tus precios reales. */
export const PRODUCTOS = [
  {
    id: 'camiseta-adulto',
    nombre: 'Camiseta adulto',
    categoria: 'camisetas',
    precio: 30000,
    etiqueta: 'Más vendido', // ejemplo: cámbiala o bórrala según tus ventas reales
    descripcion: 'Camiseta cuello redondo con tu diseño en DTF o sublimación.',
    imagen: '', // ejemplo: '/img/productos/camiseta-adulto.jpg'
    tallas: TALLAS_ADULTO,
    colores: [BLANCO, NEGRO, GRIS, AZUL, ROJO],
  },
  {
    id: 'camiseta-nino',
    nombre: 'Camiseta niño y niña',
    categoria: 'camisetas',
    precio: 25000,
    descripcion: 'Para cumpleaños, salidas del colegio o el personaje favorito.',
    imagen: '',
    tallas: TALLAS_NINO,
    colores: [BLANCO, ROSADO, CELESTE, GRIS],
  },
  {
    id: 'camiseta-deportiva',
    nombre: 'Camiseta deportiva full color',
    categoria: 'camisetas',
    precio: 38000,
    descripcion: 'Sublimación total, ideal para equipos y eventos deportivos.',
    imagen: '',
    tallas: [...TALLAS_NINO, ...TALLAS_ADULTO],
    colores: [BLANCO],
  },
  {
    id: 'buzo-capota',
    nombre: 'Buzo con capota',
    categoria: 'buzos',
    precio: 75000,
    descripcion: 'Buzo abrigado con capota y bolsillo canguro, perfecto para el frío de Boyacá.',
    imagen: '',
    tallas: TALLAS_ADULTO,
    colores: [NEGRO, GRIS, AZUL, BLANCO],
  },
  {
    id: 'buzo-nino',
    nombre: 'Buzo niño y niña',
    categoria: 'buzos',
    precio: 60000,
    descripcion: 'Buzo con capota para los más pequeños de la casa.',
    imagen: '',
    tallas: TALLAS_NINO,
    colores: [GRIS, ROSADO, CELESTE, NEGRO],
  },
  {
    id: 'pocillo-clasico',
    nombre: 'Pocillo clásico',
    categoria: 'pocillos',
    precio: 20000,
    descripcion: 'Pocillo de cerámica blanco con tu foto o frase.',
    imagen: '',
    tallas: TAMANOS_POCILLO,
    nombreTalla: 'Tamaño',
    colores: [BLANCO],
  },
  {
    id: 'pocillo-magico',
    nombre: 'Pocillo mágico',
    categoria: 'pocillos',
    precio: 30000,
    etiqueta: 'Nuevo', // ejemplo: cámbiala o bórrala
    descripcion: 'Es negro y, al servir una bebida caliente, aparece tu diseño.',
    imagen: '',
    colores: [NEGRO],
  },
  {
    id: 'gorra-trucker',
    nombre: 'Gorra trucker',
    categoria: 'gorras',
    precio: 25000,
    descripcion: 'Gorra con malla y frente estampado. Talla única ajustable.',
    imagen: '',
    colores: [
      { nombre: 'Blanco y negro', hex: '#111111' },
      { nombre: 'Blanco y azul', hex: '#1F2F6B' },
      { nombre: 'Blanco y rojo', hex: '#C8102E' },
      BLANCO,
    ],
  },
  {
    id: 'bolso-tote',
    nombre: 'Bolso tote',
    categoria: 'bolsos',
    precio: 22000,
    descripcion: 'Bolso de tela resistente para el mercado, la U o regalar.',
    imagen: '',
    colores: [CRUDO, BLANCO, NEGRO],
  },
]

/* ---------- 7. Otros productos que también estampamos ----------
   Aparecen en la sección "Personaliza". No tienen precio: el cliente
   los cotiza directamente por WhatsApp. Agrega o quita los que quieras. */
export const OTROS_PRODUCTOS = [
  'Cojines',
  'Termos y botilitos',
  'Mousepads',
  'Rompecabezas',
  'Llaveros',
  'Cuadros y placas',
  'Delantales',
  'Cartucheras',
  'Uniformes deportivos',
  'Dotación para empresas',
]

/* ---------- Personalizador ("Diseña tu producto") ----------
   El cliente elige producto, color, sube su imagen o escribe un texto en cada
   zona (frente, espalda, mangas), y ve cómo queda. La imagen NO se sube a
   internet: se queda en su celular o computador; la adjunta por WhatsApp.
   Se pueden personalizar los productos de las categorías camisetas, buzos,
   pocillos, gorras y bolsos (los dibujos están en formasProductos.js).
   - pesoMaximoMB: tamaño máximo de cada imagen.
   - tamanos: tamaños del estampado. "escala" es qué parte del área ocupa (0 a 1) y
     "cm" la medida real (sirve para revisar si la imagen tiene buena calidad).
   - pppMinimo: puntos por pulgada mínimos para que la imagen quede nítida al estampar.
     Si la imagen del cliente no alcanza para el tamaño elegido, se le avisa (150 es lo usual en DTF y sublimación).
   - tecnicas: "soloClaras: true" avisa si se elige en una prenda oscura.
   - ubicaciones: dónde va el diseño del frente. "bolsillo: true" obliga tamaño bolsillo.
   - letras y coloresTexto: opciones cuando el cliente escribe un texto.
   - avisoPrivacidad: texto corto que sale junto al botón "Cotizar" (Ley 1581 de 2012,
     protección de datos). Cámbialo si tu política es otra (por ejemplo, cuándo borran las imágenes).
   - nube: datos de tu cuenta de Cloudinary para subir la imagen del diseño y
     mandarla como enlace en el mensaje de WhatsApp (ver README, "Imágenes en línea").
     Si los dejas en '', la imagen no se sube: el cliente la adjunta en el chat. */
export const PERSONALIZADOR = {
  pesoMaximoMB: 10,
  pppMinimo: 150,
  avisoPrivacidad:
    'Al enviarla, aceptas que la usemos solo para preparar tu pedido. No la publicamos sin tu permiso.',
  nube: {
    cloudName: 'cteskpis', // "Cloud name" de tu cuenta (sale en el Dashboard), ej. 'subliarte'
    uploadPreset: 'disenos_subliarte', // nombre del "Upload preset" de tipo Unsigned, ej. 'disenos_subliarte'
  },
  tamanos: [
    { id: 'bolsillo', nombre: 'Bolsillo', detalle: 'Hasta 10 × 10 cm', escala: 0.38, cm: { ancho: 10, alto: 10 } },
    { id: 'carta', nombre: 'Carta', detalle: 'Hasta 21 × 28 cm', escala: 0.72, cm: { ancho: 21, alto: 28 } },
    { id: 'doble-carta', nombre: 'Doble carta', detalle: 'Hasta 28 × 43 cm', escala: 1, cm: { ancho: 28, alto: 43 } },
  ],
  tecnicas: [
    { id: 'dtf', nombre: 'DTF', detalle: 'Full color en cualquier tela y color de prenda.' },
    {
      id: 'sublimacion',
      nombre: 'Sublimación',
      detalle: 'Colores que no se sienten al tacto. Para telas claras de poliéster y pocillos.',
      soloClaras: true,
    },
    { id: 'asesoria', nombre: 'Que me asesoren', detalle: 'Te recomendamos la mejor según tu diseño y tu prenda.' },
  ],
  ubicaciones: [
    { id: 'centro', nombre: 'Centro' },
    { id: 'pecho-izquierdo', nombre: 'Pecho izquierdo', bolsillo: true },
    { id: 'pecho-derecho', nombre: 'Pecho derecho', bolsillo: true },
  ],
  letras: [
    { id: 'moderna', nombre: 'Moderna', familia: 'Poppins, sans-serif', peso: 700 },
    { id: 'redondeada', nombre: 'Redondeada', familia: 'Nunito, sans-serif', peso: 800 },
    { id: 'clasica', nombre: 'Clásica', familia: 'Georgia, serif', peso: 700 },
  ],
  coloresTexto: [
    { nombre: 'Negro', hex: '#111111' },
    { nombre: 'Blanco', hex: '#FFFFFF' },
    { nombre: 'Magenta', hex: '#E6007E' },
    { nombre: 'Cian', hex: '#00AEEF' },
    { nombre: 'Amarillo', hex: '#FFED00' },
  ],
}

/* ---------- 8. Nuestra historia ---------- */
export const HISTORIA = {
  titulo: 'Nuestra historia',
  // Cada texto entre comillas es un párrafo. Cámbialos por tu propia historia.
  parrafos: [
    'SUBLIARTE es un emprendimiento familiar de Paipa, Boyacá. Nació de las ganas de convertir las ideas de la gente en algo que se pueda usar, regalar y guardar de recuerdo.',
    'Trabajamos con sublimación y DTF para que cada diseño quede con colores vivos y duraderos. Revisamos cada pedido con cuidado, como si fuera para nuestra propia familia.',
    'Desde Paipa enviamos a toda Colombia. Escríbenos: con gusto te ayudamos a hacer realidad tu idea.',
  ],
  imagen: '', // ejemplo: '/img/nosotros/familia.jpg'
  alt: 'La familia SUBLIARTE trabajando en el taller',
}

/* ---------- 9. Trabajos realizados (galería) ----------
   Agrega un elemento por cada foto. Al tocarla se ve en grande. */
export const TRABAJOS = [
  { id: 't1', titulo: 'Camisetas para cumpleaños', imagen: '', alt: 'Camisetas estampadas para un cumpleaños' },
  { id: 't2', titulo: 'Pocillos personalizados', imagen: '', alt: 'Pocillos con fotos y frases personalizadas' },
  { id: 't3', titulo: 'Uniformes deportivos', imagen: '', alt: 'Uniformes deportivos sublimados' },
  { id: 't4', titulo: 'Buzos de promoción', imagen: '', alt: 'Buzos estampados para una promoción de colegio' },
  { id: 't5', titulo: 'Gorras para empresa', imagen: '', alt: 'Gorras con el logo de una empresa' },
  { id: 't6', titulo: 'Bolsos para eventos', imagen: '', alt: 'Bolsos tote estampados para un evento' },
]
