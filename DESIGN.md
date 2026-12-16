---
name: Chup Chup
description: Recetas, cuadrante de comidas y lista de la compra para dos. Móvil primero, claro y oscuro.
colors:
  fondo: "#ffffff"
  superficie: "#f5f5f7"
  superficie-alta: "#ececf0"
  tinta: "#1b1b1f"
  tinta-suave: "#64646d"
  linea: "#e6e6ea"
  contorno: "#7b7b84"
  pista: "#d4d4da"
  naranja-sofrito: "#c2410c"
  sobre-naranja: "#ffffff"
  melocoton: "#ffefe6"
  tostado: "#9a3209"
  alvaro-fondo: "#dfe9ff"
  alvaro-tinta: "#1d4ed8"
  chon-fondo: "#dcf3e2"
  chon-tinta: "#17703a"
  macro-proteinas: "#7c3aed"
  macro-hidratos: "#a16207"
  macro-grasas: "#00918a"
  planificado: "#ebb19b"
  error: "#b3261e"
  inverso: "#2e2e33"
  sobre-inverso: "#f2f2f5"
  naranja-sobre-inverso: "#ffb595"
  fondo-oscuro: "#121214"
  superficie-oscuro: "#1d1d21"
  superficie-alta-oscuro: "#28282e"
  tinta-oscuro: "#ededf0"
  tinta-suave-oscuro: "#a6a6af"
  linea-oscuro: "#2c2c32"
  contorno-oscuro: "#8e8e98"
  pista-oscuro: "#3a3a42"
  naranja-sofrito-oscuro: "#ff7a45"
  sobre-naranja-oscuro: "#17110e"
  melocoton-oscuro: "#3b2319"
  tostado-oscuro: "#ffb595"
  alvaro-fondo-oscuro: "#1f2a47"
  alvaro-tinta-oscuro: "#a9c2ff"
  chon-fondo-oscuro: "#173222"
  chon-tinta-oscuro: "#8fd8a8"
  macro-proteinas-oscuro: "#9b74f0"
  macro-hidratos-oscuro: "#bf9520"
  macro-grasas-oscuro: "#14a39c"
  planificado-oscuro: "#7a4431"
  error-oscuro: "#f2b8b5"
  inverso-oscuro: "#e4e4e8"
  sobre-inverso-oscuro: "#1b1b1f"
  naranja-sobre-inverso-oscuro: "#a8380a"
typography:
  portada:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  titulo-receta:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "27px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  paso-cocina:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "23px"
    fontWeight: 500
    lineHeight: 1.45
  hoja:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.25
  barra:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.2
  seccion:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.3
  cuerpo:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  secundario:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.35
  etiqueta:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  enfoque: "10px"
  campo: "14px"
  tarjeta: "16px"
  foto: "20px"
  hoja: "28px"
  pildora: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  base: "16px"
  lg: "24px"
components:
  boton:
    backgroundColor: "{colors.naranja-sofrito}"
    textColor: "{colors.sobre-naranja}"
    rounded: "{rounded.pildora}"
    padding: "0 22px"
    height: "48px"
  boton-grande:
    backgroundColor: "{colors.naranja-sofrito}"
    textColor: "{colors.sobre-naranja}"
    rounded: "{rounded.pildora}"
    height: "56px"
  boton-tonal:
    backgroundColor: "{colors.melocoton}"
    textColor: "{colors.tostado}"
    rounded: "{rounded.pildora}"
    padding: "0 22px"
    height: "48px"
  boton-texto:
    textColor: "{colors.naranja-sofrito}"
    rounded: "{rounded.pildora}"
    padding: "0 12px"
    height: "48px"
  chip:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.tinta}"
    typography: "{typography.secundario}"
    rounded: "{rounded.pildora}"
    padding: "4px 14px"
    height: "36px"
  chip-elegido:
    backgroundColor: "{colors.melocoton}"
    textColor: "{colors.tostado}"
    rounded: "{rounded.pildora}"
  segmentado-elegido:
    backgroundColor: "{colors.melocoton}"
    textColor: "{colors.tostado}"
    rounded: "{rounded.pildora}"
    height: "44px"
  tarjeta:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.tarjeta}"
  fila:
    padding: "12px 16px"
    height: "56px"
  campo:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    typography: "{typography.cuerpo}"
    rounded: "{rounded.campo}"
    padding: "14px 16px"
    height: "52px"
  navegacion:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta-suave}"
    typography: "{typography.etiqueta}"
  navegacion-indicador:
    backgroundColor: "{colors.melocoton}"
    textColor: "{colors.tostado}"
    rounded: "{rounded.pildora}"
    width: "60px"
    height: "32px"
  hoja-inferior:
    backgroundColor: "{colors.fondo}"
    rounded: "{rounded.hoja}"
    padding: "8px 16px 20px"
  aviso:
    backgroundColor: "{colors.inverso}"
    textColor: "{colors.sobre-inverso}"
    rounded: "12px"
    height: "48px"
  boton-flotante:
    backgroundColor: "{colors.melocoton}"
    textColor: "{colors.tostado}"
    rounded: "{rounded.tarjeta}"
    height: "56px"
---

# Design System: Chup Chup

Prototipo de referencia: `design/pantallas/` (abrir `index.html`; `comparar4.html` enseña las piezas que salen al tocar algo, con `?demo=`). Los valores de este archivo salen de `design/pantallas/app.css`.

## Overview

**Creative North Star: "Lo de siempre, bien hecho"**

Chup Chup es una app de recetas al uso, con la forma que cualquiera reconoce de las apps de Google y del Android de siempre (Material You): barra arriba, navegación abajo, listas en tarjetas suaves, hojas que suben desde abajo. No intenta sorprender con la forma; se gana la confianza con el acabado. Se usa con una mano, en la cocina con las manos ocupadas o en el pasillo del súper con mala cobertura, así que todo es grande, claro y está donde se espera.

La sensación es fresca y luminosa: mucho blanco (o casi negro en oscuro), grises neutros sin tinte y un único color de acción, el naranja sofrito. Fuera del naranja, el color solo identifica cosas: quién come (Álvaro en azul, Chon en verde) y qué macro es cuál. Nada de decoración: si algo tiene color o fondo, es porque significa algo.

Se rechaza expresamente el aspecto de la web antigua («se ve genérica») y todo lo que parezca hecho con IA: cajas con borde y fondo para todo, degradados, emojis decorativos y textos de relleno.

**Key Characteristics:**
- Familiar antes que original: patrones de Material 3 (navegación con indicador en píldora, botones segmentados, hojas inferiores, aviso con «Deshacer», botón flotante extendido).
- Un solo acento, el naranja sofrito, reservado para acciones y para «dónde estás».
- Superficies por tono, no por borde: fondo → superficie → superficie alta.
- Tipografía del sistema, sin fuentes cargadas: rápida con mala cobertura y nativa en Android.
- Claro y oscuro de primera, cada uno con sus propios valores (el oscuro no es el claro invertido).

## Colors

Neutros limpios casi sin tinte y un naranja cálido de cocina como única voz de acción; los demás colores solo identifican.

### Primary
- **Naranja sofrito** (#c2410c en claro, #ff7a45 en oscuro): botones principales, enlaces de acción, el día elegido, el anillo de foco, el temporizador en marcha dentro de la cocina. 5,2:1 sobre blanco.
- **Melocotón** (#ffefe6 / #3b2319) con **tostado** encima (#9a3209 / #ffb595): la versión tonal del acento. Botones secundarios, chips y segmentos elegidos, indicador de la navegación, botón flotante.

### Secondary
- **Azul de Álvaro** (#dfe9ff con #1d4ed8; oscuro #1f2a47 con #a9c2ff) y **verde de Chon** (#dcf3e2 con #17703a; oscuro #173222 con #8fd8a8): solo en los avatares de comensales y en quién ha cogido algo de la lista.
- **Macros**: proteínas violeta (#7c3aed / #9b74f0), hidratos ocre (#a16207 / #bf9520) y grasas verde azulado (#00918a / #14a39c). Paleta validada para daltonismo en claro (sobre #ffffff y #f5f5f7) y en oscuro (sobre #1d1d21). Solo en las marcas de los gráficos; el texto siempre en tinta.
- **Planificado** (#ebb19b / #7a4431): la parte de un gráfico que aún no se ha comido, en los días que no han llegado.

### Neutral
- **Fondo** (#ffffff / #121214), **superficie** (#f5f5f7 / #1d1d21) para tarjetas y campos, **superficie alta** (#ececf0 / #28282e) para lo que va encima de una tarjeta.
- **Tinta** (#1b1b1f / #ededf0) y **tinta suave** (#64646d / #a6a6af) para lo secundario y los textos de ayuda.
- **Línea** (#e6e6ea / #2c2c32) para separar filas dentro de una tarjeta; **contorno** (#7b7b84 / #8e8e98) para los controles que tienen que verse aunque estén vacíos (casillas, segmentados); **pista** (#d4d4da / #3a3a42) para barras de progreso vacías.
- **Inverso** (#2e2e33 / #e4e4e8) con su texto (#f2f2f5 / #1b1b1f) y su naranja (#ffb595 / #a8380a): avisos y temporizador flotante, que tienen que destacar sobre cualquier pantalla.
- **Error** (#b3261e / #f2b8b5): mensajes de error y acciones que quitan algo («Quitar», «Descartar»).

### Named Rules
**The Un Solo Naranja Rule.** El naranja es de las acciones y de «dónde estás». Si algo es naranja y no se puede tocar ni marca la posición, sobra.

**The El Color Identifica Rule.** Azul y verde son personas; violeta, ocre y verde azulado son macros. No se usan para nada más, y nunca solos: van con la inicial, la etiqueta o el número.

## Typography

**Fuente:** la del sistema (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`), Roboto en Android. Sin fuentes web: carga al instante y se siente nativa. Las cifras que cambian (cantidades, kcal, temporizadores) van con `font-variant-numeric: tabular-nums`.

### Hierarchy
- **Portada** (700, 30px, 1.15, -0.01em): el título de las cuatro secciones (Hoy, Semana, Recetario, Compra).
- **Título de receta** (700, 27px, 1.2, -0.01em): el nombre de la receta en su ficha.
- **Paso de cocina** (500, 23px, 1.45): el texto del paso en el modo cocina, para leerlo a un brazo de distancia; las menciones a ingredientes en 700 con la tinta normal.
- **Hoja** (700, 22px, 1.25): título de hojas inferiores y diálogos.
- **Barra** (600, 20px, 1.2): título de las pantallas interiores en la barra superior.
- **Sección** (700, 18px, 1.3): cabeceras dentro de una pantalla («Comidas», «Para preparar»); 21px en los bloques de la receta.
- **Cuerpo** (400, 16px, 1.5): texto y primera línea de las filas (en 600).
- **Secundario** (400, 14px, 1.35): segunda línea de las filas, chips, ayudas.
- **Etiqueta** (600, 12px): navegación inferior y días de la semana.

**The Texto Que Respira Rule.** Los textos cortos van con `text-wrap: pretty` para no dejar una palabra sola en la última línea, y nada se corta con puntos suspensivos salvo en barras de una línea.

## Layout

- **Móvil primero**: se diseña a 400 px. El contenido se centra con un ancho máximo de 560 px; en escritorio solo se ensancha el fondo.
- **Márgenes**: 16 px a los lados. Las secciones se separan 24 px; las filas, 12 px por 16 px de relleno y 56 px de alto mínimo.
- **Ritmo**: 4, 8, 12, 16 y 24 px.
- **Barra superior** fija de 64 px con el fondo de la pantalla. **Navegación inferior** fija con cuatro secciones: Hoy, Semana, Recetario y Compra.
- **Pie de acción**: la acción principal de una pantalla interior va abajo, a mano del pulgar. Con un solo botón flota con sombra; con dos, es una barra sólida con el fondo y una línea arriba.
- **Lo flotante se apila** de abajo arriba: navegación o pie, temporizador en marcha, botón flotante y aviso. Nada tapa a nada.
- **Zonas táctiles** de 48 px aunque el control se vea más pequeño (chips de 36 px, botones redondos de 40 px).

## Elevation & Depth

Plana, con capas por tono: fondo → superficie → superficie alta. Las sombras son solo para lo que flota por encima del contenido.

**Shadow Vocabulary:**
- **Leve** (`0 1px 2px rgba(0,0,0,.06), 0 4px 14px rgba(0,0,0,.06)`; en oscuro `0 1px 2px rgba(0,0,0,.5)`): botones redondos de los contadores de raciones.
- **Flotante** (`0 1px 3px rgba(0,0,0,.14), 0 6px 16px rgba(0,0,0,.12)`; en oscuro `0 2px 10px rgba(0,0,0,.6)`): botón del pie, botón flotante, aviso y temporizador flotante. Siempre neutra, nunca con el color del botón.
- **Velo** (`rgba(20,20,24,.4)`; en oscuro `rgba(0,0,0,.6)`): detrás de hojas inferiores y diálogos.

**The Sin Bordes Para Todo Rule.** Una tarjeta es un fondo de superficie con las esquinas redondeadas, sin borde. Los bordes son para separar filas (línea) o para controles que deben verse vacíos (contorno).

## Shapes

- **Píldora** (999 px): botones, chips, segmentados, indicador de navegación, interruptores.
- **Tarjeta** (16 px): listas agrupadas, bloques de información, botón flotante, temporizadores.
- **Campo** (14 px): campos de texto y días de la semana.
- **Foto** (20 px): la foto de la receta, si la tiene. **Sin foto, el dibujo de su tipo** (los de la web antigua, a petición del usuario): trazo fino en tinta suave sobre una superficie de 20 px de radio encima del título, y en las listas una miniatura de 48 px (12 px de radio) con la foto o el dibujo. El mismo dibujo, a 20 px, acompaña al tipo en los chips.
- **Hoja** (28 px arriba): hojas inferiores y diálogos.
- Iconos de trazo de 2 px, 24 px (18 px dentro de chips), esquinas redondeadas.

## Components

### Botones
Píldoras claras y llenas de dedo.
- **Principal**: naranja con texto blanco (oscuro: naranja con texto casi negro), 48 px; **grande**, 56 px y 17 px de texto, para la acción del pie.
- **Tonal**: melocotón con texto tostado, para la acción secundaria al lado de la principal («Al cuadrante», «Ver la receta», «Empezar»).
- **De texto**: solo el texto en naranja, para acciones terciarias («Mover», «Cambiar», «Hacer la lista»); en rojo de error si quitan algo.
- **Estados**: al pulsar bajan 1 px; desactivados al 40 % de opacidad; foco con anillo naranja de 2 px separado 2 px.

### Chips
Para filtrar y elegir entre pocas cosas. Contorno de línea sobre el fondo, 36 px, texto de 14 px. **Elegido**: melocotón con texto tostado y sin contorno. Los que solo informan (tiempo, dificultad) van en superficie, sin contorno. Una acción entre chips («Nueva lista», «Más huecos») es texto naranja con un +, no un chip.

### Botones segmentados
Material 3: contorno, segmentos separados por el contorno, el elegido en melocotón y, si hay tres segmentos o menos, con una marca ✓ delante. Para elegir variante, tema, dificultad o tienda.

### Tarjetas y filas
Superficie con 16 px de radio. Dentro, filas de 56 px mínimo separadas por una línea: primera línea en 600, segunda en tinta suave de 14 px, y a la derecha un dato, un avatar o un chevrón. Las filas que se tocan son botones enteros.

### Campos
Superficie, 14 px de radio, 52 px de alto, sin borde. Al enfocarlos, contorno interior naranja de 2 px. Etiqueta encima en 14 px y 600; ayuda o error debajo en 13 px.

### Navegación
Barra inferior en superficie con cuatro destinos: icono y etiqueta. El activo lleva el indicador en píldora melocotón (60 × 32 px) y la etiqueta en tinta.

### Hoja inferior
Se abre al tocar una comida del cuadrante, la fase del modo cocina o un temporizador. Fondo de pantalla, 28 px de radio arriba, asa, título de 22 px y acciones en una fila abajo (la principal a la izquierda en tonal, las de texto a la derecha). El foco va al título al abrirla y vuelve a lo que la abrió al cerrarla; se cierra con el velo o con Escape.

### Aviso con «Deshacer»
Barra inverso de 48 px con el texto y, si se puede deshacer, «Deshacer» en el naranja del inverso. Sustituye a las confirmaciones: se marca, se mueve, se quita o se termina la compra y luego se puede deshacer. Dura 6 s (3,5 s si no hay nada que deshacer).

### Diálogo
Solo para lo que no se puede deshacer, como descartar los cambios de una receta: título, una frase y dos botones de texto («Seguir editando», «Descartar» en rojo).

### Temporizador en marcha
Dentro del modo cocina, bloque naranja con lo que se espera, la cuenta atrás y pausar o seguir. Fuera de la cocina, barra inverso flotante sobre la navegación con el paso, la receta y la cuenta atrás; al tocarla vuelve a ese paso.

### Signature: el modo cocina
Una acción por pantalla, el paso en 23 px, «En este paso» con las cantidades ya escaladas, progreso en tramos por fase (el actual lleno hasta el paso), la fase arriba para saltar a otra y «Anterior»/«Siguiente» grandes abajo. La pantalla se queda encendida y se avisa al entrar.

## Do's and Don'ts

### Do:
- **Do** usar el naranja sofrito (#c2410c / #ff7a45) solo para acciones, lo elegido y el foco.
- **Do** separar por tono: tarjetas en superficie (#f5f5f7 / #1d1d21) sobre el fondo, filas con línea (#e6e6ea / #2c2c32).
- **Do** dar 48 px de zona táctil a todo lo que se toca y poner la acción principal abajo.
- **Do** ofrecer «Deshacer» en un aviso en lugar de preguntar antes, salvo que no se pueda deshacer.
- **Do** escribir cifras con tabular-nums, en español de España (coma decimal, lunes primero) y con «≈» donde los macros son aproximados.
- **Do** validar cualquier color nuevo de datos con el validador de paleta en claro y en oscuro.

### Don't:
- **Don't** poner cajas con borde y fondo para todo, degradados, emojis decorativos ni textos de relleno.
- **Don't** dejar marcos vacíos: sin foto va el dibujo del tipo, nunca un recuadro en blanco ni un icono genérico.
- **Don't** usar el color de una persona o de un macro para otra cosa, ni pintar texto con esos colores.
- **Don't** usar sombras de color: la sombra flotante es siempre neutra.
- **Don't** cargar fuentes web ni iconos de paquetes: fuente del sistema e iconos SVG de trazo propios.
- **Don't** invertir el tema claro para hacer el oscuro: cada token tiene su valor en los dos.
