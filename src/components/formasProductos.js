/* =====================================================================
   FORMAS DE LOS PRODUCTOS (para el personalizador)
   Cada tipo de producto (según su "categoria" en tienda.js) tiene:
   - vistas:  los lados que se pueden ver (frente / espalda) con su dibujo SVG
              en un cuadro de 400 × 400.
   - zonas:   dónde se puede estampar. Cada zona pertenece a una vista y
              tiene su área máxima (x, y, ancho w, alto h).
   - conTamano: si la zona deja elegir tamaño (bolsillo, carta, doble carta).
   - conUbicacion: si deja elegir centro / pecho izquierdo / pecho derecho.
   - cm: medida real máxima del estampado en las zonas sin tamaño (para revisar
     si la imagen del cliente tiene buena calidad; las demás usan PERSONALIZADOR.tamanos).
   - En "cuerpo", sombra: true oscurece un poco esa parte y blanco: true
     la pinta siempre blanca (panel de la gorra trucker).
   - tecnicas: ids de PERSONALIZADOR.tecnicas que sirven para este producto.
   ===================================================================== */

// ---------- Trazos reutilizables ----------
const CAMISETA =
  'M150,60 Q200,84 250,60 L292,72 Q322,84 340,110 L354,150 Q334,168 306,172 L297,160 Q292,250 298,342 Q200,358 102,342 Q108,250 103,160 L94,172 Q66,168 46,150 L60,110 Q78,84 108,72 Z'
// Camiseta de lado (perfil): cuerpo y manga. Lado izquierdo de quien la usa;
// el lado derecho es el mismo dibujo al revés (espejo).
const LADO_IZQUIERDO = {
  cuerpo: 'M168,62 Q200,52 236,62 Q258,110 256,180 L262,342 Q200,354 140,342 L146,180 Q140,110 168,62 Z',
  manga: 'M200,70 Q252,72 264,112 L270,172 Q240,182 210,174 L204,120 Q200,92 200,70 Z',
}
const LADO_DERECHO = {
  cuerpo: 'M232,62 Q200,52 164,62 Q142,110 144,180 L138,342 Q200,354 260,342 L254,180 Q260,110 232,62 Z',
  manga: 'M200,70 Q148,72 136,112 L130,172 Q160,182 190,174 L196,120 Q200,92 200,70 Z',
}
const BUZO =
  'M146,92 Q200,110 254,92 L296,104 Q322,116 332,150 L352,302 Q338,314 316,312 L300,206 L298,326 Q200,340 102,326 L100,206 L84,312 Q62,314 48,302 L68,150 Q78,116 104,104 Z'
const BOLSO = 'M88,140 L312,140 L318,350 L82,350 Z'

export const FORMAS = {
  camisetas: {
    icono: 'camiseta',
    vistas: {
      frente: {
        cuerpo: [{ d: CAMISETA }],
        // Cuello redondo y costuras de las mangas
        lineas: 'M147,58 Q200,92 253,58 M103,162 L94,172 M297,162 L306,172',
        interior: 'M150,60 Q200,50 250,60 Q200,84 150,60 Z',
      },
      espalda: {
        cuerpo: [{ d: CAMISETA }],
        lineas: 'M150,60 Q200,72 250,60 M103,162 L94,172 M297,162 L306,172',
      },
      // Vistas de lado: ahí se ven bien los diseños de las mangas
      izquierda: { cuerpo: [{ d: LADO_IZQUIERDO.cuerpo }, { d: LADO_IZQUIERDO.manga, sombra: true }] },
      derecha: { cuerpo: [{ d: LADO_DERECHO.cuerpo }, { d: LADO_DERECHO.manga, sombra: true }] },
    },
    zonas: {
      frente: { nombre: 'Frente', vista: 'frente', area: { x: 142, y: 108, w: 116, h: 150 }, conTamano: true, conUbicacion: true },
      espalda: { nombre: 'Espalda', vista: 'espalda', area: { x: 134, y: 92, w: 132, h: 180 }, conTamano: true },
      // Cada manga se diseña en su vista de lado, donde se ve grande
      'manga-derecha': { nombre: 'Manga derecha', vista: 'derecha', area: { x: 142, y: 108, w: 46, h: 52 }, cm: { ancho: 8, alto: 8 } },
      'manga-izquierda': { nombre: 'Manga izquierda', vista: 'izquierda', area: { x: 212, y: 108, w: 46, h: 52 }, cm: { ancho: 8, alto: 8 } },
    },
    tecnicas: ['dtf', 'sublimacion', 'asesoria'],
  },

  buzos: {
    icono: 'buzo',
    vistas: {
      frente: {
        // Primero la capota (atrás) y luego el cuerpo
        cuerpo: [{ d: 'M136,108 Q116,26 200,14 Q284,26 264,108 Q232,90 200,90 Q168,90 136,108 Z' }, { d: BUZO }],
        interior: 'M158,102 Q152,44 200,36 Q248,44 242,102 Q224,112 200,114 Q176,112 158,102 Z',
        // Bolsillo canguro, resorte de abajo y cordones
        lineas:
          'M140,252 L260,252 L278,314 Q200,324 122,314 Z M102,318 Q200,332 298,318 M186,104 Q183,124 188,146 M214,104 Q217,124 212,146',
      },
      espalda: {
        // La capota cae sobre la espalda
        cuerpo: [{ d: BUZO }, { d: 'M140,110 Q120,22 200,12 Q280,22 260,110 Q230,128 200,128 Q170,128 140,110 Z' }],
        lineas: 'M200,14 L200,126 M102,318 Q200,332 298,318',
      },
    },
    zonas: {
      frente: { nombre: 'Frente', vista: 'frente', area: { x: 148, y: 152, w: 104, h: 92 }, conTamano: true, conUbicacion: true },
      espalda: { nombre: 'Espalda', vista: 'espalda', area: { x: 130, y: 140, w: 140, h: 160 }, conTamano: true },
      'manga-derecha': { nombre: 'Manga derecha', vista: 'frente', area: { x: 72, y: 166, w: 26, h: 26 }, cm: { ancho: 8, alto: 8 } },
      'manga-izquierda': { nombre: 'Manga izquierda', vista: 'frente', area: { x: 302, y: 166, w: 26, h: 26 }, cm: { ancho: 8, alto: 8 } },
    },
    tecnicas: ['dtf', 'sublimacion', 'asesoria'],
  },

  pocillos: {
    icono: 'pocillo',
    // en3d: se muestra con Pocillo3D.jsx (cilindro que gira) en vez del dibujo plano
    en3d: true,
    vistas: {
      frente: {
        asa: 'M279,150 C345,142 348,280 279,272',
        cuerpo: [{ d: 'M100,112 L280,112 L280,306 Q280,326 262,328 Q190,338 118,328 Q100,326 100,306 Z' }],
        // Boca del pocillo
        boca: { cx: 190, cy: 112, rx: 90, ry: 15 },
      },
    },
    zonas: {
      frente: { nombre: 'Frente', vista: 'frente', area: { x: 122, y: 145, w: 136, h: 150 }, cm: { ancho: 9, alto: 9 } },
    },
    tecnicas: ['sublimacion'],
  },

  gorras: {
    icono: 'gorra',
    vistas: {
      frente: {
        // Malla de atrás y visera del color elegido; panel de adelante siempre blanco
        malla: 'M80,252 Q74,104 202,92 Q328,104 322,252 Z',
        cuerpo: [
          { d: 'M114,252 Q110,114 202,96 Q292,114 288,252 Z', blanco: true },
          { d: 'M66,246 Q200,226 336,246 Q364,262 352,284 Q200,264 48,284 Q36,262 66,246 Z', sombra: true },
        ],
        lineas: 'M200,98 L200,140 M70,254 Q200,236 332,254',
        boton: { cx: 202, cy: 94, r: 8 },
      },
    },
    zonas: {
      // sobreBlanco: el diseño va sobre el panel blanco, aunque la gorra sea de color
      frente: { nombre: 'Frente', vista: 'frente', area: { x: 146, y: 140, w: 112, h: 84 }, sobreBlanco: true, cm: { ancho: 10, alto: 6 } },
    },
    tecnicas: ['dtf', 'sublimacion', 'asesoria'],
  },

  bolsos: {
    icono: 'bolso',
    vistas: {
      frente: { asa: 'M140,146 Q138,44 200,44 Q262,44 260,146', cuerpo: [{ d: BOLSO }], lineas: 'M88,154 L312,154' },
      espalda: { asa: 'M140,146 Q138,44 200,44 Q262,44 260,146', cuerpo: [{ d: BOLSO }], lineas: 'M88,154 L312,154' },
    },
    zonas: {
      frente: { nombre: 'Frente', vista: 'frente', area: { x: 118, y: 176, w: 164, h: 150 }, conTamano: true },
      espalda: { nombre: 'Reverso', vista: 'espalda', area: { x: 118, y: 176, w: 164, h: 150 }, conTamano: true },
    },
    tecnicas: ['dtf', 'sublimacion', 'asesoria'],
  },
}

// Nombre de cada vista para las pestañas
export const NOMBRES_VISTAS = { frente: 'Frente', espalda: 'Espalda', izquierda: 'Lado izquierdo', derecha: 'Lado derecho' }
