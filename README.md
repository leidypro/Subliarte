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
| Producto del catálogo | `public/img/productos/` | En el producto: `imagen: '/img/productos/camiseta-adulto.jpg'` |
| Trabajo realizado | `public/img/trabajos/` | En `TRABAJOS`: `imagen: '/img/trabajos/uniformes.jpg'` |
| Carrusel de arriba | `public/img/carrusel/` | En `DIAPOSITIVAS`: `imagen: '/img/carrusel/pocillos.jpg'` |
| Nuestra historia | `public/img/nosotros/` | En `HISTORIA`: `imagen: '/img/nosotros/familia.jpg'` |

Consejos: nombres en minúscula, sin espacios ni tildes; fotos livianas (menos de 400 KB). Mientras una foto esté vacía (`imagen: ''`), la página muestra "Foto próximamente".

Para **agregar un producto nuevo**: en `PRODUCTOS` copia uno parecido, pégalo debajo y cámbiale `id`, `nombre`, `categoria`, `precio`, `tallas`, `colores` e `imagen`. Más detalle en CLAUDE.md, sección 4.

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
