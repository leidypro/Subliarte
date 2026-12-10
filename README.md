# SUBLIARTE — Tus ideas a todo color

Página web de SUBLIARTE (estampados por sublimación y DTF en Paipa, Boyacá). Hecha con React + Vite, solo frontend: los pedidos se envían por WhatsApp.

> Contexto completo del proyecto (marca, estructura, reglas): **[CLAUDE.md](./CLAUDE.md)**

## Correrlo en tu computador

1. Instala **Node.js** (versión 20 o superior) desde https://nodejs.org
2. Abre una terminal en esta carpeta y ejecuta:

```bash
npm install      # solo la primera vez
npm run dev      # abre http://localhost:5173
```

Para generar la versión final: `npm run build` (crea la carpeta `dist/`).

## Lo primero que debes cambiar

Abre `src/data/tienda.js` y reemplaza lo que está entre `[corchetes]`:
- `whatsapp: '57XXXXXXXXXX'` → tu número con 57 adelante, sin espacios. Ej: `'573001234567'`
- Dirección, horario y enlaces de Instagram, Facebook y TikTok.
- **Precios**: los que vienen son de ejemplo.

## Cómo agregar tus fotos cuando las tengas

| Qué foto | Carpeta | Dónde escribir el nombre en `tienda.js` |
|---|---|---|
| Producto del catálogo | `public/img/productos/` | En el producto: `imagen: '/img/productos/camiseta-mujer-amor-propio.webp'` |
| Trabajo realizado | `public/img/trabajos/` | En `TRABAJOS`: `imagen: '/img/trabajos/uniformes.jpg'` |
| Carrusel de arriba | `public/img/carrusel/` | En `DIAPOSITIVAS`: `imagen: '/img/carrusel/pocillos.jpg'` |
| Nuestra historia | `public/img/nosotros/` | En `HISTORIA`: `imagen: '/img/nosotros/familia.jpg'` |

Consejos: nombres en minúscula, sin espacios ni tildes; fotos livianas (menos de 400 KB). Mientras una foto esté vacía (`imagen: ''`), la página muestra "Foto próximamente".

Para **agregar un producto nuevo**: en `PRODUCTOS` copia uno parecido, pégalo debajo y cámbiale `id`, `nombre`, `categoria`, `precio`, `tallas`, `colores` e `imagen`. Más detalle en CLAUDE.md, sección 4.

## Imágenes en línea (para que el diseño llegue como enlace a WhatsApp)

WhatsApp no deja que una página web adjunte archivos. Por eso, si conectas una cuenta **gratis** de Cloudinary, la imagen del diseño se sube sola y en el mensaje llega una línea `• Ver diseño: https://res.cloudinary.com/…png`. Tú la tocas y ves el diseño, también desde el computador. Si no la conectas, todo sigue funcionando: en el celular la imagen se comparte con el mensaje y en el computador sale la guía de copiar y pegar.

1. Entra a **cloudinary.com** → *Sign up for free*. Puedes registrarte con tu correo o con Google.
2. Al entrar, en el **Dashboard** (inicio) busca **Cloud name** (también sale en *Settings → Product environment*). Cópialo; es una palabra como `dxyz12abc`.
3. Ve a **Settings** (el engranaje ⚙) → **Upload** → **Upload presets** → **Add upload preset**:
   - **Upload preset name**: `disenos_subliarte`
   - **Signing mode**: **Unsigned** ← importante; sin esto no funciona.
   - **Folder** (o *Asset folder*): `disenos` (así quedan todos juntos).
   - Si aparece **Allowed formats**, escribe `png`.
   - **Save** (guardar).
4. En `src/data/tienda.js`, en `PERSONALIZADOR`, llena:
   ```js
   nube: {
     cloudName: 'dxyz12abc',          // tu Cloud name
     uploadPreset: 'disenos_subliarte', // el nombre del preset
   },
   ```
5. `npm run build` y vuelve a publicar.

En el mensaje llegan dos enlaces por diseño: **Ver diseño** (cómo queda en la prenda) y **Archivo original** (la imagen tal cual la subió el cliente, con su calidad completa: esa es la que se usa para imprimir). Si en el preset pusiste *Allowed formats*, agrega también `jpg, jpeg, webp`, porque los originales suelen ser fotos JPG.

Para ver los diseños de tus clientes: en Cloudinary, menú **Media Library** → carpeta `disenos`. El plan gratis alcanza para miles de imágenes; puedes borrar las viejas cuando quieras.
Estos dos datos **no son contraseñas** (van dentro de la página). Nunca pegues aquí el *API Secret* de Cloudinary.

## Cuidar tu cuenta de Cloudinary

El preset *Unsigned* deja subir imágenes sin contraseña (así funciona desde la página), por eso:
- En el preset `disenos_subliarte`, en **Allowed formats**, deja solo `jpg, jpeg, png, webp`.
- Revisa de vez en cuando **Dashboard → Usage**: si el uso sube sin pedidos, alguien lo está usando. Borra el preset, crea otro con otro nombre y cámbialo en `tienda.js` (`uploadPreset`).
- Borra los diseños viejos (Media Library → carpeta `disenos`) cuando ya entregaste los pedidos.

## Privacidad

Junto al botón "Cotizar" sale un aviso corto (`PERSONALIZADOR.avisoPrivacidad` en `tienda.js`), por la Ley 1581 de 2012 de protección de datos. Si tienes otra política (por ejemplo, cada cuánto borran las imágenes), cambia ese texto.

## Calidad de las imágenes

Si la imagen del cliente es muy pequeña para el tamaño de estampado que eligió, la página le muestra un aviso con la medida recomendada (y en el mensaje sale "baja calidad para este tamaño"). El mínimo está en `tienda.js`: `PERSONALIZADOR.pppMinimo` (150 puntos por pulgada). Las medidas en cm de cada tamaño están en `PERSONALIZADOR.tamanos`.

La página también avisa si el cliente sube una imagen con **fondo blanco** para una prenda oscura (se imprimiría un recuadro blanco) y si sube una foto que el navegador no puede abrir (por ejemplo HEIC de iPhone).

## Publicarla gratis

**Opción A — Netlify Drop (la más fácil, sin cuenta de GitHub)**
1. Ejecuta `npm run build`.
2. Entra a https://app.netlify.com/drop e inicia sesión.
3. Arrastra la carpeta `dist` a la página. Te da un enlace al momento.
4. Cada vez que cambies algo: `npm run build` y vuelve a arrastrar `dist` (en tu sitio → *Deploys*).

**Opción B — GitHub + Vercel o Netlify (se actualiza sola)**
1. Sube esta carpeta a un repositorio de GitHub (sin `node_modules` ni `dist`).
2. En https://vercel.com (o Netlify) → *Add New Project* → importa el repositorio.
3. Detecta Vite automáticamente: build `npm run build`, carpeta `dist`. Clic en *Deploy*.
4. Cada vez que subas cambios a GitHub, la página se actualiza sola.
