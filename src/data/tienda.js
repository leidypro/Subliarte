/* =====================================================================
   TIENDA SUBLIARTE — ÚNICO ARCHIVO DE DATOS
   ---------------------------------------------------------------------
   Aquí está TODO lo que cambia con frecuencia: datos del negocio,
   carrusel, categorías, productos, tallas, otros productos, quiénes somos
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
  // Dirección de la página publicada (para la vista previa al compartir el enlace).
  // Si algún día tienes dominio propio, cámbiala aquí, ej. 'https://subliarte.com.co'
  sitio: 'https://subliarte.leidyxcalderon2910.workers.dev',
  eslogan: 'Tus ideas a todo color',
  // Número de WhatsApp con indicativo de Colombia (57), sin +, espacios ni guiones.
  whatsapp: '573246841550',
  ciudad: 'Paipa, Boyacá',
  direccion: 'Calle 26 # 20-17, Centro',
  horario: [
    // Cada línea es un renglón del horario en el pie de página.
    'Lunes a viernes: 8:00 a. m. – 6:00 p. m.',
    'Sábados: 8:00 a. m. – 2:00 p. m.',
    'Domingos: cerrado',
  ],
  // El mismo horario, pero en el formato que entiende Google (días en inglés:
  // Mo Tu We Th Fr Sa Su). Ejemplo: ['Mo-Fr 08:00-18:00', 'Sa 09:00-13:00']
  // Los días que no aparecen (domingo) Google los muestra como cerrado.
  horarioGoogle: ['Mo-Fr 08:00-18:00', 'Sa 08:00-14:00'],
  // Deja la dirección en '' si aún no tienes esa red social: no se mostrará.
  redes: {
    // Ejemplo: instagram: 'https://instagram.com/subliarte'
    instagram: 'https://www.instagram.com/sublimacionsubliarte',
    facebook: 'https://www.facebook.com/share/1E8uz1fbqZ/',
    tiktok: '',
  },
  // Mapa de Google Maps. Para tu ubicación exacta: en Google Maps busca
  // tu local → Compartir → Insertar un mapa → copia solo la dirección que
  // está dentro de src="..." y pégala aquí.
  mapa: 'https://www.google.com/maps?q=Calle+26+%2320-17,+Paipa,+Boyac%C3%A1,+Colombia&z=17&output=embed',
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
const AZUL_CLARO = { nombre: 'Azul claro', hex: '#8FD3F5' }
const CRUDO = { nombre: 'Crudo', hex: '#EFE6D2' }
const NARANJA = { nombre: 'Naranja', hex: '#D9661F' }
const MORADO = { nombre: 'Morado', hex: '#7B3FA0' }
const AZUL_REY = { nombre: 'Azul rey', hex: '#2D4FC4' }
const AMARILLO = { nombre: 'Amarillo', hex: '#F5C400' }

// Colores de todas las camisetas (mujer, hombre, niña y niño). El primero es el que sale elegido.
const CAMISETAS_COLORES = [BLANCO, AZUL_CLARO, AMARILLO, ROJO]

/* ---------- 4. Carrusel (parte de arriba de la página) ----------
   Puedes tener las diapositivas que quieras. Las fotos (1280 × 720, .webp) están
   armadas con 3 fotos de productos; cámbialas cuando tengas fotos propias. "mensaje" es el texto que
   se escribe solo en WhatsApp al tocar "Cotiza por WhatsApp".
   - resaltar: (opcional) palabra o frase del título que lleva el subrayado
               amarillo. Debe estar escrita igual que en "titulo". */
export const DIAPOSITIVAS = [
  {
    id: 'principal',
    titulo: 'Tus ideas a todo color',
    resaltar: 'a todo color',
    texto: 'Estampamos camisetas para toda la familia y mugs con sublimación y DTF en Paipa. Enviamos a toda Colombia.',
    imagen: '/img/carrusel/principal.webp',
    alt: 'Camiseta Amor propio, mugs mágicos con foto y camiseta de niño con un astronauta',
    icono: 'camiseta',
    mensaje: '¡Hola SUBLIARTE! Quiero cotizar un estampado.',
  },
  {
    id: 'regalos',
    titulo: 'Regalos que se recuerdan',
    resaltar: 'se recuerdan',
    texto: 'Mugs, camisetas y cojines con tus fotos y frases para cumpleaños, aniversarios y fechas especiales.',
    imagen: '/img/carrusel/regalos.webp',
    alt: 'Mugs para regalar: con foto de pareja y calendario, mug mágico para mamá y mug Madre hay una sola',
    icono: 'pocillo',
    mensaje: '¡Hola SUBLIARTE! Quiero cotizar un regalo personalizado.',
  },
  {
    id: 'grupos',
    titulo: 'Uniformes para tu equipo',
    resaltar: 'equipo',
    texto: 'Camisetas y buzos para empresas, colegios, equipos y eventos. Pregunta por precios especiales por cantidad.',
    imagen: '/img/carrusel/grupos.webp',
    alt: 'Camisetas estampadas con tu diseño, un gato con luna roja y una lagartija de mosaico',
    icono: 'buzo',
    mensaje: '¡Hola SUBLIARTE! Quiero cotizar uniformes o un pedido por cantidad.',
  },
  {
    id: 'otra-idea',
    titulo: '¿Tienes otra idea? ¡Cuéntanos!',
    resaltar: '¡Cuéntanos!',
    texto: 'También estampamos cojines, termos, mousepads, rompecabezas, llaveros y mucho más.',
    imagen: '/img/carrusel/otra-idea.webp',
    alt: 'Mugs para parejas, camiseta con diseño adelante y atrás y camiseta de niña con gatitos',
    icono: 'magia',
    mensaje: '¡Hola SUBLIARTE! Tengo una idea y quiero cotizarla.',
    manchas: true, // adorno de manchas de pintura (true = se muestran)
  },
]

/* ---------- 5. Categorías ----------
   "id" debe coincidir con la "categoria" de cada producto.
   "icono" puede ser: camiseta, buzo, pocillo, gorra, bolso.
   "color" es el color de la tarjeta: magenta, cian o amarillo.
   "detalle" es la frase cortita debajo del nombre. */
export const CATEGORIAS = [
  { id: 'camisetas', nombre: 'Camisetas', icono: 'camiseta', color: 'magenta', detalle: 'Sublimación y DTF a todo color' },
  { id: 'pocillos', nombre: 'Mugs', icono: 'pocillo', color: 'cian', detalle: 'Cerámica, mágicos y regalos únicos' },
]

/* Última tarjeta de "¿Qué quieres estampar?": lleva a la sección Personaliza */
export const CATEGORIA_OTROS = { nombre: 'Algo más', icono: 'magia', color: 'amarillo', detalle: 'Buzos, gorras, cojines y detalles' }

/* Fotos de camisetas para el personalizador (blancas, sin fondo). La página las pinta
   del color elegido. x, y, w, h: dónde va la foto en el cuadro de 400 × 400 del dibujo
   (así las zonas de estampado caen sobre el pecho, la espalda y las mangas).
   izquierda / derecha: fotos de lado (perfil), donde se diseñan las mangas.
   "zonas" cambia el lugar de una zona para que caiga sobre la foto (ej. las mangas). */
const MAQUETA_MUJER = {
  frente: { imagen: '/img/personalizar/camiseta-mujer-frente.webp', x: 64, y: 50, w: 272, h: 300 },
  espalda: { imagen: '/img/personalizar/camiseta-mujer-espalda.webp', x: 64, y: 50, w: 272, h: 300 },
  izquierda: { imagen: '/img/personalizar/camiseta-mujer-izquierda.webp', x: 133, y: 50, w: 134, h: 299 },
  derecha: { imagen: '/img/personalizar/camiseta-mujer-derecha.webp', x: 133, y: 50, w: 134, h: 300 },
  zonas: {
    'manga-izquierda': { x: 193, y: 94, w: 48, h: 50 },
    'manga-derecha': { x: 160, y: 94, w: 48, h: 50 },
  },
}
const MAQUETA_HOMBRE = {
  frente: { imagen: '/img/personalizar/camiseta-hombre-frente.webp', x: 55, y: 50, w: 290, h: 304 },
  espalda: { imagen: '/img/personalizar/camiseta-hombre-espalda.webp', x: 55, y: 50, w: 290, h: 304 },
  izquierda: { imagen: '/img/personalizar/camiseta-hombre-izquierda.webp', x: 130, y: 50, w: 139, h: 304 },
  derecha: { imagen: '/img/personalizar/camiseta-hombre-derecha.webp', x: 130, y: 50, w: 139, h: 304 },
  zonas: {
    'manga-izquierda': { x: 187, y: 101, w: 54, h: 58 },
    'manga-derecha': { x: 157, y: 101, w: 54, h: 58 },
  },
}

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
   - precioAntes: (opcional) precio anterior; sale tachado al lado (ofertas).
   - etiqueta:    (opcional) cinta sobre la foto, ej. 'Más vendido', 'Nuevo' u 'Oferta'.
   - fotos:       (opcional) más fotos o ideas de diseño. Salen en la ventana del
                  producto como miniaturas: { imagen: '/img/productos/…', alt: 'qué se ve' }.
   - fotosMaqueta: (opcional) foto realista para el personalizador (ver MAQUETA_MUJER arriba).
   Precios tomados del catálogo de WhatsApp. */
export const PRODUCTOS = [
  {
    id: 'mug-magico',
    nombre: 'Mug mágico 11 oz',
    categoria: 'pocillos',
    precio: 30000,
    etiqueta: 'Más vendido', // cámbiala o bórrala según tus ventas reales
    descripcion: 'Es negro y, al servir una bebida caliente, aparece tu foto o diseño.',
    imagen: '/img/productos/mug-magico-padre-hijo.webp',
    fotos: [
      { imagen: '/img/productos/mug-magico-pareja.webp', alt: 'Mug mágico negro que muestra la foto de una pareja con el calor' },
      { imagen: '/img/productos/mug-magico-mama.webp', alt: 'Mug mágico con la palabra Amá hecha con fotos' },
      { imagen: '/img/productos/mug-magico-foto.webp', alt: 'Mug mágico pasando de negro a foto al servir café' },
      { imagen: '/img/productos/mug-magico-cumpleanos.webp', alt: 'Mug mágico con foto de cumpleaños sobre un mug negro' },
    ],
    colores: [NEGRO],
  },
  {
    id: 'mug-blanco',
    nombre: 'Mug blanco 11 oz',
    categoria: 'pocillos',
    precio: 20000,
    precioAntes: 25000,
    etiqueta: 'Oferta',
    descripcion: 'Mug de cerámica blanco con tu foto, frase o diseño.',
    imagen: '/img/productos/mug-blanco-best-mom.webp',
    fotos: [
      { imagen: '/img/productos/mug-blanco-calendario.webp', alt: 'Dos mugs blancos: uno con un calendario y otro con la foto de una pareja' },
      { imagen: '/img/productos/mug-blanco-madre.webp', alt: 'Mug blanco con la frase Madre hay una sola y flores' },
      { imagen: '/img/productos/mug-blanco-familia.webp', alt: 'Mug blanco con la frase Una familia feliz' },
    ],
    colores: [BLANCO],
  },
  {
    id: 'mug-magico-mini',
    nombre: 'Mug mágico mini 6 oz',
    categoria: 'pocillos',
    precio: 15000,
    precioAntes: 18000,
    etiqueta: 'Oferta',
    descripcion: 'La versión pequeña del mug mágico, de 6 oz (180 ml): tu diseño aparece con el calor.',
    imagen: '/img/productos/mug-magico-mini-vaca.webp',
    colores: [NEGRO],
  },
  {
    id: 'mug-blanco-mini',
    nombre: 'Mug blanco mini 6 oz',
    categoria: 'pocillos',
    precio: 12000,
    precioAntes: 15000,
    etiqueta: 'Oferta',
    descripcion: 'Mug blanco pequeño de 6 oz (180 ml), ideal para regalar en pareja o en recordatorios.',
    imagen: '/img/productos/mug-blanco-mini-lugar-favorito.webp',
    colores: [BLANCO],
  },
  {
    id: 'camiseta-mujer',
    nombre: 'Camiseta de mujer',
    categoria: 'camisetas',
    precio: 25000,
    descripcion: 'Camiseta en piel de durazno con tu diseño adelante, atrás o en los dos lados.',
    imagen: '/img/productos/camiseta-mujer-amor-propio.webp',
    fotos: [
      { imagen: '/img/productos/camiseta-mujer-gato-luna.webp', alt: 'Camiseta negra con un gato y luna rosada atrás y un detalle pequeño adelante' },
      { imagen: '/img/productos/camiseta-mujer-y-si-pudiste.webp', alt: 'Camiseta blanca con la frase Y sí pudiste' },
      { imagen: '/img/productos/camiseta-mujer-travel.webp', alt: 'Camiseta blanca con una chica y un carro rosado' },
      { imagen: '/img/productos/camiseta-mujer-flores.webp', alt: 'Camiseta blanca con una chica con flores en el pelo' },
      { imagen: '/img/productos/camiseta-mujer-perrito-calabaza.webp', alt: 'Camiseta naranja con un perrito y calabazas' },
    ],
    tallas: TALLAS_ADULTO,
    fotosMaqueta: MAQUETA_MUJER, // foto realista en el personalizador
    colores: CAMISETAS_COLORES,
  },
  {
    id: 'camiseta-hombre',
    nombre: 'Camiseta de hombre',
    categoria: 'camisetas',
    precio: 25000,
    descripcion: 'Camiseta con estampado adelante, atrás o en los dos lados.',
    imagen: '/img/productos/camiseta-hombre-flores.webp',
    fotos: [
      { imagen: '/img/productos/camiseta-hombre-gato-luna-roja.webp', alt: 'Camiseta negra con un gato, una luna roja y una montaña' },
      { imagen: '/img/productos/camiseta-hombre-lagartija.webp', alt: 'Camiseta blanca con una lagartija de mosaico' },
      { imagen: '/img/productos/camiseta-hombre-sant-medir.webp', alt: 'Camiseta blanca con la silueta de un niño y confeti' },
      { imagen: '/img/productos/camiseta-hombre-tu-diseno.webp', alt: 'Camiseta blanca de frente y de espalda con el texto Tu diseño personalizado aquí' },
    ],
    tallas: TALLAS_ADULTO,
    fotosMaqueta: MAQUETA_HOMBRE, // foto realista en el personalizador
    colores: CAMISETAS_COLORES,
  },
  {
    id: 'camiseta-nina',
    nombre: 'Camiseta niña',
    categoria: 'camisetas',
    precio: 25000,
    descripcion: 'Camiseta en piel de durazno con su personaje o frase favorita.',
    imagen: '/img/productos/camiseta-nina-gatitos.webp',
    fotos: [{ imagen: '/img/productos/camiseta-nina-momia.webp', alt: 'Camiseta color crudo con una momia y una calabaza' }],
    tallas: TALLAS_NINO,
    fotosMaqueta: MAQUETA_MUJER, // foto realista en el personalizador
    colores: CAMISETAS_COLORES,
  },
  {
    id: 'camiseta-nino',
    nombre: 'Camiseta niño',
    categoria: 'camisetas',
    precio: 25000,
    descripcion: 'Camiseta en piel de durazno para cumpleaños, el colegio o salir a jugar.',
    imagen: '/img/productos/camiseta-nino-astronauta.webp',
    fotos: [
      { imagen: '/img/productos/camiseta-nino-animales.webp', alt: 'Camiseta blanca con animales de la selva' },
      { imagen: '/img/productos/camiseta-nino-tung-tung.webp', alt: 'Camiseta azul oscuro con el personaje Tung Tung Tung Sahur' },
    ],
    tallas: TALLAS_NINO,
    fotosMaqueta: MAQUETA_HOMBRE, // foto realista en el personalizador
    colores: CAMISETAS_COLORES,
  },
]

/* ---------- 7. Otros productos que también estampamos ----------
   Aparecen en la sección "Personaliza". No tienen precio: el cliente
   los cotiza directamente por WhatsApp. Agrega o quita los que quieras. */
export const OTROS_PRODUCTOS = [
  'Buzos con capota',
  'Gorras',
  'Bolsos tote',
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
   Se pueden personalizar los productos cuya categoría tiene dibujo en
   formasProductos.js (hoy: camisetas y pocillos/mugs; también hay dibujos de buzos, gorras y bolsos).
   - pesoMaximoMB: tamaño máximo de cada imagen.
   - tamanos: tamaños del estampado. "escala" es qué parte del área ocupa (0 a 1) y
     "cm" la medida real (sirve para revisar si la imagen tiene buena calidad).
   - pppMinimo: puntos por pulgada mínimos para que la imagen quede nítida al estampar.
     Si la imagen del cliente no alcanza para el tamaño elegido, se le avisa (150 es lo usual en DTF y sublimación).
   - tecnicas: "soloClaras: true" avisa si se elige en una prenda oscura.
   - ubicaciones: dónde va el diseño del frente. "bolsillo: true" obliga tamaño bolsillo.
   - letras y coloresTexto: opciones cuando el cliente escribe un texto.
   - ejemploNotas: ejemplo que sale (en gris) en "Notas para el diseñador", según la
     categoría del producto; "otro" es para las categorías que no están en la lista.
   - avisoPrivacidad: texto corto que sale junto al botón "Cotizar" (Ley 1581 de 2012,
     protección de datos). Cámbialo si tu política es otra (por ejemplo, cuándo borran las imágenes).
   - nube: datos de tu cuenta de Cloudinary para subir la imagen del diseño y
     mandarla como enlace en el mensaje de WhatsApp (ver README, "Imágenes en línea").
     Si los dejas en '', la imagen no se sube: el cliente la adjunta en el chat. */
export const PERSONALIZADOR = {
  pesoMaximoMB: 10,
  pppMinimo: 150,
  ejemploNotas: {
    camisetas: 'Ej: el logo más pequeño, un nombre distinto en cada camiseta, es para un uniforme…',
    pocillos: 'Ej: que la foto dé toda la vuelta al mug, el nombre en letra cursiva, es para un regalo de cumpleaños…',
    otro: 'Ej: el diseño un poco más pequeño, un nombre distinto en cada uno, es para un regalo…',
  },
  avisoPrivacidad:
    'Al enviarla, aceptas que la usemos solo para preparar tu pedido. No la publicamos sin tu permiso.',
  // Fotos del mug (400 × 348 px, de frente y sin asa) de donde la vista 3D toma las luces
  // y brillos, según el color del mug. Un color que no esté aquí usa luces dibujadas.
  fotosPocillo: {
    [BLANCO.hex]: '/img/pocillo/mug-blanco.webp',
    [NEGRO.hex]: '/img/pocillo/mug-negro.webp',
  },
  nube: {
    cloudName: 'rfypiquz', // "Cloud name" de tu cuenta (sale en el Dashboard), ej. 'subliarte'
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
      detalle: 'Colores que no se sienten al tacto. Para telas claras de poliéster y mugs.',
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
    // Letras de Google Fonts: si agregas otra, súmala también al enlace de fuentes en index.html
    { id: 'divertida', nombre: 'Divertida', familia: "'Pacifico', cursive", peso: 400 },
    { id: 'retro', nombre: 'Retro', familia: "'Lobster', cursive", peso: 400 },
    { id: 'impacto', nombre: 'Impacto', familia: "'Bebas Neue', sans-serif", peso: 400 },
    { id: 'elegante', nombre: 'Elegante', familia: "'Dancing Script', cursive", peso: 700 },
    { id: 'marcador', nombre: 'Marcador', familia: "'Permanent Marker', cursive", peso: 400 },
    { id: 'infantil', nombre: 'Infantil', familia: "'Fredoka', sans-serif", peso: 600 },
    { id: 'caligrafia', nombre: 'Caligrafía', familia: "'Great Vibes', cursive", peso: 400 },
    { id: 'pincel', nombre: 'Pincel', familia: "'Kaushan Script', cursive", peso: 400 },
    { id: 'a-mano', nombre: 'A mano', familia: "'Caveat', cursive", peso: 700 },
    { id: 'comic', nombre: 'Cómic', familia: "'Bangers', cursive", peso: 400 },
    { id: 'deportiva', nombre: 'Deportiva', familia: "'Graduate', serif", peso: 400 },
    { id: 'lujo', nombre: 'Lujo', familia: "'Playfair Display', serif", peso: 700 },
    { id: 'maquina', nombre: 'Máquina', familia: "'Special Elite', monospace", peso: 400 },
    { id: 'vaquera', nombre: 'Vaquera', familia: "'Rye', serif", peso: 400 },
    { id: 'gotica', nombre: 'Gótica', familia: "'UnifrakturMaguntia', serif", peso: 400 },
  ],
  coloresTexto: [
    { nombre: 'Negro', hex: '#111111' },
    { nombre: 'Blanco', hex: '#FFFFFF' },
    { nombre: 'Magenta', hex: '#E6007E' },
    { nombre: 'Cian', hex: '#00AEEF' },
    { nombre: 'Amarillo', hex: '#FFED00' },
  ],
}

/* ---------- 8. Quiénes somos ---------- */
export const QUIENES_SOMOS = {
  titulo: 'Quiénes somos',
  // Cada texto entre comillas es un párrafo. Cámbialos por tu propia historia.
  parrafos: [
    'SUBLIARTE es un emprendimiento familiar de Paipa, Boyacá. Nació de las ganas de convertir las ideas de la gente en algo que se pueda usar, regalar y guardar de recuerdo.',
    'Trabajamos con sublimación y DTF para que cada diseño quede con colores vivos y duraderos. Revisamos cada pedido con cuidado, como si fuera para nuestra propia familia.',
    'Desde Paipa enviamos a toda Colombia. Escríbenos: con gusto te ayudamos a hacer realidad tu idea.',
  ],
  imagen: '/img/nosotros/taller.webp', // foto horizontal, ideal 1200 × 900 px
  alt: 'Taller de estampado con plancha térmica, prensa para mugs, impresora y mugs, camisetas y bolsos de colores',
}

/* ---------- 9. Trabajos realizados (galería) ----------
   Agrega un elemento por cada foto. Al tocarla se ve en grande. */
export const TRABAJOS = [
  // ⚠️ Por ahora son las fotos del catálogo de WhatsApp. Cámbialas por fotos de tus propios trabajos.
  { id: 't1', titulo: 'Mug mágico con foto', imagen: '/img/productos/mug-magico-padre-hijo.webp', alt: 'Mugs mágicos que muestran la foto de un papá con su hijo' },
  { id: 't2', titulo: 'Camiseta frente y espalda', imagen: '/img/productos/camiseta-mujer-gato-luna.webp', alt: 'Camiseta negra con un gato y luna rosada atrás y un detalle pequeño adelante' },
  { id: 't3', titulo: 'Mugs para parejas', imagen: '/img/productos/mug-blanco-calendario.webp', alt: 'Dos mugs blancos: uno con un calendario y otro con la foto de una pareja' },
  { id: 't4', titulo: 'Camiseta para niño', imagen: '/img/productos/camiseta-nino-astronauta.webp', alt: 'Camiseta azul de niño con un astronauta sobre un cohete' },
  { id: 't5', titulo: 'Amor propio', imagen: '/img/productos/camiseta-mujer-amor-propio.webp', alt: 'Camiseta blanca con el diseño Amor propio' },
  { id: 't6', titulo: 'Regalo para mamá', imagen: '/img/productos/mug-magico-mama.webp', alt: 'Mug mágico con la palabra Amá hecha con fotos' },
]
