# CLAUDE.md — Contexto del proyecto SUBLIARTE

Lee este archivo completo antes de hacer cualquier cambio.

---

## 1. Qué es Subliarte y qué hace la página

**SUBLIARTE** ("Tus ideas a todo color") es un emprendimiento familiar de estampado por **sublimación y DTF** en **Paipa, Boyacá (Colombia)**, con envíos a todo el país.

- Productos del catálogo (los mismos del catálogo de WhatsApp): mugs mágicos y blancos (11 oz y mini) y camisetas de mujer, hombre, niña y niño.
- Otros productos (buzos, gorras, bolsos, cojines, termos, mousepads, rompecabezas, llaveros, uniformes, etc.) **no tienen precio en la página**: se cotizan directamente por WhatsApp desde la sección "Personaliza".
- **No hay backend ni pasarela de pago.** El cliente arma su pedido en un carrito y lo envía como mensaje de WhatsApp; la venta se cierra por chat.

Secciones, en orden: Header fijo → Carrusel (hero) → Categorías → Catálogo → Diseña tu producto (personalizador, `#prueba`) → Personaliza (otros productos) → ¿Cómo pedir? (pasos + barra de pago/entrega/mínimo/envíos) → Trabajos realizados (galería + lightbox) → Footer (mapa, contacto, horario, redes) + botón flotante de WhatsApp + panel lateral del carrito.

Menú: Inicio (`#inicio`), Catálogo (`#catalogo`), Personaliza (`#personaliza`), Trabajos (`#trabajos`), Contacto (`#contacto`).

---

## 2. Stack, estructura y cómo correrlo

- **React 19 + Vite**. CSS normal (un `.css` por componente + `src/styles/global.css`).
- **Cero librerías extra.** El carrusel, el lightbox, los íconos (SVG a mano) y las animaciones están hechos con React puro y CSS. El carrusel se cambia con flechas, puntos, teclado, deslizando con el dedo o arrastrando con el mouse.
- Tipografías desde Google Fonts (enlace en `index.html`). Mapa con iframe de Google Maps (no requiere clave de API).

```
subliarte/
├── CLAUDE.md, README.md, index.html, package.json, vite.config.js
├── public/
│   ├── favicon.svg                    (copia del logo circular)
│   └── img/
│       ├── logo/                      (logos originales — NO MODIFICAR)
│       ├── productos/  trabajos/  carrusel/   (fotos del cliente)
└── src/
    ├── main.jsx                       (monta App dentro de CarritoProvider)
    ├── App.jsx                        (orden de secciones + estado del filtro de categoría)
    ├── data/tienda.js                 ← ÚNICO archivo de datos editables
    ├── context/CarritoContext.jsx     (estado del carrito + localStorage + aviso)
    ├── hooks/useRevelar.js            (animación al hacer scroll, IntersectionObserver)
    ├── hooks/useDialogo.js            (Escape, foco atrapado, bloqueo de scroll para carrito y lightbox)
    ├── utils/formato.js               (precios en COP)
    ├── utils/whatsapp.js              (enlace wa.me y texto ordenado del pedido)
    ├── utils/imagenesDiseno.js        (PNG de las maquetas, compartir y descargar)
    ├── utils/almacenImagenes.js       (guarda los PNG en el navegador con IndexedDB)
    ├── utils/subirImagen.js           (sube el PNG a Cloudinary para mandarlo como enlace)
    ├── styles/global.css              (variables de marca, botones, títulos, utilidades)
    └── components/                    (un componente por sección, cada uno con su .css)
        Header, Carrusel, Categorias, Catalogo, TarjetaProducto, Precio, VentanaProducto, Personalizador (+ formasProductos.js, Maqueta, Pocillo3D), PruebaDiseno, Personaliza,
        ComoPedir, Trabajos, Lightbox, Footer, CarritoPanel,
        BotonWhatsApp, EnviarDiseno (guía para enviar las imágenes), AvisoNavegadorApp (aviso dentro de Instagram/Facebook/TikTok),
        Aviso (+ Confeti al agregar al pedido), Imagen (foto o marcador), Icono, Revelar
```

Comandos (requiere Node.js 20 o superior):

```bash
npm install       # instala dependencias (solo la primera vez)
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run build     # genera la versión final en la carpeta dist/
npm run preview   # prueba localmente la versión de dist/
```

Publicación: Netlify o Vercel. Comando de build `npm run build`, carpeta de salida `dist`.

Vista previa al compartir el enlace (WhatsApp, Facebook): etiquetas `og:` en `index.html` con la imagen `public/img/compartir.jpg` (1200×630). `vite.config.js` cambia `%URL_SITIO%` por la dirección de la página al publicar (Netlify y Vercel la dan solos; con dominio propio, define la variable `SITIO_URL`).

Datos para Google (JSON-LD de negocio local): `vite.config.js` los arma solos desde `NEGOCIO` en `tienda.js` al compilar; los datos que siguen entre `[corchetes]` no se incluyen. El horario para Google va en `NEGOCIO.horarioGoogle`.

Ícono al guardar la página en el celular: `public/apple-touch-icon.png`, `public/icono-192.png`, `public/icono-512.png` (hechos con el logo circular, sin modificarlo) y `public/manifest.webmanifest`.

---

## 3. Guía de marca

**Colores** (variables en `src/styles/global.css`):

| Uso | Variable | Valor |
|---|---|---|
| Magenta del logo (fondos, bordes, adornos) | `--magenta` | `#E6007E` |
| Cian del logo | `--cian` | `#00AEEF` |
| Amarillo del logo | `--amarillo` | `#FFED00` |
| Negro | `--negro` | `#111111` |
| Magenta para **texto** o botón con letra blanca | `--magenta-texto` | `#B8006A` |
| Cian para **texto** | `--cian-texto` | `#00749F` |
| Botones de WhatsApp | `--verde-whatsapp` | `#15803D` |

- Fondo blanco, con degradados suaves magenta → cian → amarillo (`--degradado-suave` en las secciones `.seccion--suave`, `--degradado-marca` en la barra arcoíris bajo los títulos). Las tarjetas del catálogo llevan arriba una franja que turna magenta, cian y amarillo; el filtro elegido va en `--magenta-texto`. Las secciones suaves tienen manchitas difuminadas de color. El botón "Personalizar" de las tarjetas tiene degradado `--magenta-texto` → `--cian-texto` con letra blanca. Fondo del carrusel: la "ola" de color de cada diapositiva y las manchas de pintura de `Manchas.jsx` (no cambiarlo). La foto del carrusel va en un marco blanco rodeado de manchas de pintura (`public/img/carrusel/marco-manchas.webp`, imagen con fondo transparente; se pone con `.carrusel__marco::before`). La última palabra del eslogan ("color") lleva detrás una mancha de pintura amarilla-naranja-rosada. El carrusel muestra `NEGOCIO.eslogan` con cada palabra de un color, meciéndose (si el título es el eslogan, el título mismo lleva las palabras de colores). El pie de página empieza con una ola arcoíris (`mask` con un SVG). Al agregar al pedido sale confeti (`Confeti.jsx`). Con "reducir movimiento" no hay confeti y las palabras quedan quietas.
- ⚠️ Contraste: el cian y el amarillo puros **no** sirven para texto sobre blanco, y el magenta puro con letra blanca queda justo en el límite. Para texto usa las variables `-texto`. Sobre amarillo, el texto va en negro.

**Tipografías:** títulos (también los del carrusel) en **Poppins** (600–700); textos en **Nunito**. Variables `--fuente-titulos` y `--fuente-texto`.
- Letras del personalizador (`PERSONALIZADOR.letras`): Moderna, Redondeada, Clásica, Divertida (Pacifico), Retro (Lobster), Impacto (Bebas Neue), Elegante (Dancing Script), Marcador (Permanent Marker) e Infantil (Fredoka). Cada letra de Google debe estar también en el enlace de fuentes de `index.html` (con su grosor), si no, no sale en la vista previa ni en el PNG.

**Logo:**
- Archivos: `public/img/logo/subliarte-logo.svg` (horizontal, header) y `public/img/logo/subliarte-logo-circular.svg` (circular, footer y favicon).
- **Nunca redibujar, recolorear, recortar ni editar el SVG.** Solo se puede cambiar su tamaño con CSS. Siempre sobre fondo blanco o claro (en el footer oscuro va dentro de un círculo blanco).

---

## 4. Cómo agregar contenido (todo en `src/data/tienda.js`)

Las fotos van en `public/img/...` y en `tienda.js` se escriben empezando con `/img/`. Nombres en minúscula, sin espacios ni tildes (`camiseta-adulto.jpg`). Si `imagen` es `''` o la foto no carga, el componente `Imagen` muestra un marcador "Foto próximamente".

### Agregar un producto
1. Copia la foto (cuadrada, ~800×800 px, .jpg/.webp) en `public/img/productos/`.
2. En `PRODUCTOS`, copia un producto parecido y pégalo debajo (respeta las comas).
3. Cambia `id` (único, con guiones), `nombre`, `categoria` (un `id` de `CATEGORIAS`), `precio` (número sin puntos), `descripcion` e `imagen: '/img/productos/archivo.jpg'`.
4. Tallas (opcional): `TALLAS_ADULTO`, `TALLAS_NINO`, `TAMANOS_POCILLO` o una lista propia `['S','M']`. Para cambiar el nombre de la opción usa `nombreTalla: 'Tamaño'`. Sin tallas → no pongas el campo.
5. Colores (opcional): usa los ya definidos (`BLANCO`, `NEGRO`…) o escribe `{ nombre: 'Verde', hex: '#2E7D32' }`.
6. Oferta (opcional): `precioAntes: 25000` muestra el precio anterior tachado (`Precio.jsx`); la cinta `etiqueta: 'Oferta'` sale en magenta.
7. Más fotos (opcional): `fotos: [{ imagen: '/img/productos/otra.webp', alt: 'qué se ve' }]`. Salen como miniaturas en la ventana del producto (ideas de diseño).

Las fotos de productos son cuadradas (`.webp`, máx. 800 px); si la original no es cuadrada se rellena con el color de su borde para que se vea completa.

### Poner la foto de un producto que ya existe
Copia la foto a `public/img/productos/` y cambia `imagen: ''` por `imagen: '/img/productos/nombre.jpg'`.

### Agregar una foto de trabajo realizado
1. Copia la foto en `public/img/trabajos/`.
2. En `TRABAJOS`, agrega `{ id: 't7', titulo: 'Texto corto', imagen: '/img/trabajos/foto.jpg', alt: 'Descripción de lo que se ve' }`. El `id` no se puede repetir.

### Agregar o editar una diapositiva del carrusel
1. Copia una foto horizontal (~1600×900 px) en `public/img/carrusel/`.
2. En `DIAPOSITIVAS`, agrega un objeto con `id`, `titulo`, `texto`, `imagen`, `alt`, `icono` (para el marcador) y `mensaje` (texto que se escribe solo en WhatsApp).

### Otros
- Otros productos que se cotizan por WhatsApp: lista de textos `OTROS_PRODUCTOS`.
- Tarjetas de "¿Qué quieres estampar?": `CATEGORIAS` (cada una con `color` magenta/cian/amarillo y una frase corta `detalle`) y la última, "Algo más", en `CATEGORIA_OTROS` (lleva a Personaliza). Son tarjetas horizontales y compactas para que el carrusel y esta sección quepan juntos en la primera pantalla del computador (probado en 1366 × 633 y 1280 × 600).
- Formas de pago, tiempo de entrega, pedido mínimo y envíos: lista `INFO_COMPRA` (cada dato con `icono`, `titulo` corto y `detalle`). Sale como barra en "¿Cómo pedir?"; los que tienen `enVentana: true` salen también en la ventana de cada producto.
- Personalizador: `PERSONALIZADOR` (peso máximo de la imagen, calidad mínima `pppMinimo`, ejemplo de "Notas para el diseñador" por categoría `ejemploNotas`, texto de privacidad `avisoPrivacidad` (sale junto a "Cotizar" en el personalizador y el carrito), tamaños de estampado con su medida en `cm`, técnicas, ubicaciones del frente, tipos de letra, colores del texto y cuenta de Cloudinary en `nube`). Se pueden personalizar todos los productos cuya categoría tiene dibujo (hoy camisetas y mugs; también hay dibujos listos de buzos, gorras y bolsos por si vuelven al catálogo). Los dibujos (frente/espalda) y las zonas de impresión (frente, espalda, mangas…) están en `src/components/formasProductos.js`; las zonas sin tamaño (mangas, pocillo, gorra) llevan su medida real en `cm`.
- Guía de tallas: `MEDIDAS_TALLAS` (ancho y largo en cm por talla). La ventana del producto muestra "Guía de tallas" solo si sus tallas tienen medidas.
- Datos del negocio (WhatsApp, dirección, horario, redes, mapa): objeto `NEGOCIO`. Si una red social queda en `''`, no se muestra.

---

## 5. Cómo funciona el carrito y el mensaje de WhatsApp

- Estado en `src/context/CarritoContext.jsx`; se usa con `useCarrito()`.
- Cada línea del carrito tiene una `clave` = `id|talla|color`. Agregar el mismo producto con la misma talla y color **suma cantidad**; con otra talla o color crea otra línea. Los productos personalizados llevan además `|p:<id>` y nunca se mezclan con los normales.
- Se guarda en `localStorage` con la clave `subliarte-carrito` (con `try/catch` por si el navegador no deja guardar).
- La tarjeta del catálogo (`TarjetaProducto.jsx`) muestra foto, nombre, precio y un botón "Personalizar" (abre el personalizador directo; todo el catálogo se puede personalizar). Los productos sin dibujo tendrían "Agregar". Tocar la foto abre la ventana del producto (agregar tal cual o personalizar). Si el producto tiene tallas o varios colores, el botón (o la foto) abre `VentanaProducto.jsx` (usa `useDialogo` y `createPortal`) para elegirlas; si no, lo agrega directo.
- Las tallas se eligen con botones (radios escondidos dentro de un `fieldset`); "Guía de tallas" abre una tabla de medidas dentro de la misma ventana.
- Validación: si el producto tiene tallas, no se puede agregar sin elegir una (mensaje de error accesible con `role="alert"` y el foco va a las tallas).
- Al agregar, aparece un aviso (`Aviso.jsx`, `role="status"`), el contador del carrito rebota y el botón de la tarjeta muestra ✓ "Agregado" por un momento.
- `CarritoPanel.jsx`: lista, botones +/− (mínimo 1), quitar, vaciar (pide confirmación con una tarjeta encima del panel, `role="alertdialog"`) y **total estimado**.
  - Cada producto tiene una casilla (checkbox) para elegir si entra en la cotización (`seleccionado`, guardado en localStorage). "Marcar todo / Desmarcar todo". El total y el mensaje usan solo lo marcado; sin nada marcado muestra un error.
- Personalizador (`Personalizador.jsx`): se usa en la sección "Diseña tu producto" (`PruebaDiseno.jsx`) y en una ventana a pantalla completa (`VentanaPersonalizador`) que se abre con el botón "Personalizar" de la ventana del producto. Tocar la foto de una tarjeta abre la ventana del producto.
  - Pasos: producto y color → diseño por zona (imagen o texto con letra y color; ubicación y tamaño bolsillo/carta/doble carta en frente y espalda) → técnica (DTF, sublimación, asesoría; avisa si se elige sublimación en prenda oscura) → cantidad por talla → detalles del pedido (fecha y notas, opcionales).
  - Ajuste manual (paso 2, "Ajustar tamaño y posición"): cada zona guarda `ajuste = { escala, x, y }` en su diseño. `escala` (20 % a 100 %) es qué parte del marco ocupa (el marco es el tamaño elegido o toda la zona); `x`, `y` es cuánto se movió, como parte del área. Se cambia con un deslizador, flechas (`PASO_MOVER` = 4 %), "Restablecer" o arrastrando el diseño en la vista previa (`alMover` de `Maqueta`, con `touch-action: none` solo sobre el diseño). Las funciones están en `Maqueta.jsx` (`marcoDe`, `colocar`, `rectDiseno`, `nuevoAjuste`): el diseño nunca se sale del área. Lo usan igual la vista previa, el PNG y el pocillo 3D (`crearTextura`). Al cambiar tamaño, ubicación o imagen, el diseño vuelve a su lugar (conserva la escala). `medidaDe(zona)` da la medida real aproximada en cm (sale junto al deslizador y en el mensaje: "unos 14 × 18 cm", "posición ajustada, ver imagen") y la calidad se calcula con esa medida.
  - Vista previa en SVG (`Maqueta.jsx`) con botones Frente/Espalda. El pocillo (`en3d: true` en `formasProductos.js`) se ve en 3D con `Pocillo3D.jsx`: un `<canvas>` que dibuja el cilindro columna por columna con el diseño envuelto; toma las luces y brillos de fotos reales del mug blanco y negro (`PERSONALIZADOR.fotosPocillo` en `tienda.js`: fotos de 400 × 348 px en `public/img/pocillo/`, de frente y sin asa; se promedia cada columna del cuerpo y esa franja de luz se estira sobre el mug dibujado, con "multiply" en el blanco y "screen" en el negro). Así gira suave y nítido. Un color sin foto usa luces dibujadas. El asa se dibuja como un tubo (borde oscuro, centro del color y un brillo). El mug gira solo (salvo "menos movimiento"), se arrastra, se gira con un deslizador (de colores de la marca) o con los botones Frente / Lado / Atrás. Lleva el sello "Vista 3D · 360°". Brillos y sombras son capas semitransparentes, así sirven para mug blanco o negro.
  - Diseño del personalizador: la vista previa es una tarjeta con luces suaves de colores; cada paso es una tarjeta blanca con su número en un cuadrito magenta → morado; la opción elegida va en rosado con borde `--magenta-texto` (el producto lleva además un visto), y las pestañas Subir imagen / Escribir texto van en negro.
  - Mientras el cliente diseña, la imagen **no sale de su dispositivo** (`URL.createObjectURL`, se libera con `revokeObjectURL`). Solo se sube a Cloudinary al cotizar o agregar, si `PERSONALIZADOR.nube` está configurado.
  - Calidad de la imagen: al subirla se mide (ancho × alto en px). `calidadDe(zona)` calcula sus puntos por pulgada en el tamaño real del estampado (`cm` del tamaño o de la zona); si queda por debajo de `pppMinimo`, sale un aviso amarillo (`.perso__alerta`, `role="status"`) con la medida recomendada. **No impide pedir.** La medida y "baja calidad para este tamaño" también salen en el diseño de esa zona (carrito y mensaje).
  - Fondo blanco: al subir la imagen, `tieneFondoBlanco()` (en `imagenesDiseno.js`) la dibuja pequeña y revisa si no tiene transparencia y su borde es casi blanco. Si la prenda (o el fondo de la zona) es oscura, sale un aviso amarillo y "tiene fondo blanco" en el diseño de esa zona.
  - Si el navegador no puede abrir la imagen (por ejemplo una foto HEIC de iPhone en el computador), se muestra un error y no se cambia la imagen anterior.
  - Archivo original: además de la maqueta, se envía el archivo que subió el cliente **sin cambios** (calidad completa para imprimir), uno por zona con imagen (`originales: [{ zona, blob, nombre, url }]`).
  - PNG del diseño (`utils/imagenesDiseno.js`): al agregar se crea un PNG con la maqueta (frente, espalda…) y se guarda en el carrito (`imagenes`, por `idPersonalizacion`: `{ blob, nombre, url, originales }`) y en el navegador con IndexedDB (`utils/almacenImagenes.js`, guarda el objeto completo, también los enlaces y los originales), así no se pierde al recargar; se borra cuando el diseño sale del pedido. El PNG se rehace solo medio segundo después de cada cambio, para tenerlo listo al tocar "Cotizar".
  - Letra del texto en el PNG: `svgALienzo` mete dentro del SVG las fuentes de Google (solo la familia y el grosor que usa el texto, versión "latin") como `@font-face` en base64; sin internet sale con la letra del sistema.
  - Dentro de Instagram, Facebook o TikTok (`navegadorDeApp()`): esos navegadores no dejan compartir archivos ni abrir pestañas. Sale `AvisoNavegadorApp` ("ábrela en Chrome o Safari" + botón "Copiar enlace") en el personalizador y en el carrito (si hay imágenes), y si el navegador bloquea la pestaña nueva, WhatsApp se abre en la misma pestaña.
  - Envío de las imágenes: si la subida a Cloudinary está configurada (ver "Imágenes en línea"), en **celular y computador** se suben y se abre directo el chat de SUBLIARTE con los enlaces. Sin subida (o si falla), en **celular o tableta** se usa el menú "Compartir" (`navigator.share` con los PNG, los originales + el mensaje, que también se copia; `archivosParaCompartir`): el cliente elige WhatsApp y el chat de SUBLIARTE, y todo llega junto. En el **computador** (o si compartir falla) se abre `EnviarDiseno.jsx`, una guía de 3 pasos: **Copiar** la imagen (portapapeles, solo PNG; o Descargar; los originales JPG solo se descargan), **Abrir WhatsApp** (mensaje ya escrito) y **pegar con Ctrl + V**. Un enlace de WhatsApp no puede llevar archivos.
  - Imágenes en línea (opcional, `utils/subirImagen.js`): si `PERSONALIZADOR.nube` tiene `cloudName` y `uploadPreset` (preset *Unsigned* de Cloudinary; pasos en el README), en el **celular y el computador** se suben la maqueta y los originales (`subirDiseno`) y el mensaje lleva `• Ver diseño: <enlace>` y `• Archivo original (Frente): <enlace>` en vez de los nombres de archivo, sin guía. Al "Agregar al pedido" se sube en segundo plano (el enlace se guarda con la imagen, `url`), así el carrito ya lo tiene. En el computador, para que el navegador no bloquee la pestaña, se abre en blanco dentro del clic y se lleva a WhatsApp cuando termina la subida; en el celular WhatsApp se abre desde la misma página. Si la subida falla: en el celular, menú "Compartir"; en el computador (o si compartir también falla), la guía de copiar y pegar. (Antes el celular usaba siempre "Compartir", pero el cliente tenía que buscar el chat entre sus contactos y en iPhone el texto a veces no llegaba.) Vacíos = no se sube nada.
  - El mensaje **no usa emojis "grandes"** (👋 📎 💰): WhatsApp para computador los muestra como "�" cuando llegan por enlace. Usar solo símbolos como ━ • ◦ ✔.
  - "Agregar al pedido" agrega una línea por talla con `agregar(producto, talla, color, { cantidad, personalizacion, idPersonalizacion })`. `personalizacion` es una lista de textos (zonas, técnica, fecha, notas) que sale en el carrito ("ver diseño") y en el mensaje de WhatsApp. "Cotizar por WhatsApp" envía solo ese diseño.
  - Validación: al menos una zona con diseño y, para agregar, al menos una unidad.
- "Cotizar por WhatsApp": `mensajePedido(items, { imagenes })` en `src/utils/whatsapp.js` arma un mensaje ordenado por bloques (las tallas de un mismo diseño se juntan: color, tallas, diseño por zona, técnica, fecha, notas, valor, enlace o nombre de la maqueta y de los originales) y el total; `enlaceWhatsApp()` crea `https://wa.me/<NEGOCIO.whatsapp>?text=<encodeURIComponent(mensaje)>`. Se abre en otra pestaña.
- El carrito **no se vacía** al enviar (por si el cliente vuelve); tiene botón "Vaciar pedido".

---

## 6. Reglas de trabajo para la IA ("lazy senior dev")

- Haz **el cambio más pequeño** que resuelva la tarea completa.
- **Reutiliza** lo que ya existe antes de crear algo nuevo (`Imagen`, `Icono`, `Revelar`, `useDialogo`, clases `.boton`, `.seccion`, variables CSS).
- **No agregues dependencias** por unas pocas líneas de código. Si una librería de verdad ahorra mucho, explícale al usuario por qué antes de instalarla.
- **No inventes funciones** que no se pidieron.
- **Nunca sacrifiques** accesibilidad (alt, contraste, teclado, foco visible, `aria-*`), validación ni algo que el usuario pidió.
- Los datos editables van **solo** en `src/data/tienda.js`; no los escribas dentro de los componentes.
- No modifiques los archivos del logo.
- Código y comentarios en español, claros para alguien que está aprendiendo.
- Después de cambiar código, corre `npm run build` para verificar que compila.
- **Al final de cada respuesta**, escribe una o dos líneas sobre lo que no se hizo o no se revisó.

---

## 7. Pendientes e ideas futuras

Pendientes de datos (están entre `[corchetes]` o vacíos en `tienda.js`):
- Probar la subida a Cloudinary (cuenta `cteskpis`, preset `disenos_subliarte`) con la página publicada.
- **Antes de publicar:** cambiar `NEGOCIO.whatsapp` en `tienda.js` por el número del negocio, `573246841550` (el del catálogo de WhatsApp). Hoy tiene un número de pruebas.
- Enlaces de redes sociales.
- Fotos reales: trabajos y carrusel (hoy usan fotos del catálogo de WhatsApp; las del carrusel son collages de 3 fotos de productos, 1280 × 720).
- Fotos de productos: hoy son las del catálogo de WhatsApp (varias sacadas de internet). Cambiarlas por fotos propias. No se pusieron las de personajes con marca (Disney, Marvel, Warner, bandas, etc.) ni las que tienen marca de agua de otra tienda.
- Confirmar los colores de cada camiseta (se tomaron de las fotos).
- Mapa: confirmar que el punto de `NEGOCIO.mapa` cae en la Calle 26 # 20-17 (si no, copiar el enlace de "Insertar un mapa").
- Confirmar `INFO_COMPRA` (medios de pago, anticipo, tiempo de entrega, pedido mínimo) y medir las prendas para `MEDIDAS_TALLAS` (ambos son de ejemplo).

Ideas futuras (no implementar sin que se pidan):
- Backend y base de datos para pedidos.
- Pasarela de pagos (por ejemplo Wompi, Mercado Pago o PSE).
- Panel de administración para que el negocio gestione productos y fotos sin editar código.
- Guardar en un servidor propio el diseño que sube el cliente (hoy, sin Cloudinary configurado, el cliente adjunta el PNG en el chat).
- Dominio propio (ej. subliarte.com.co).
