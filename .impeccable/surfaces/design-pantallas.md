---
version: 1
slug: "design-pantallas"
primary_target: "design/pantallas"
related_targets: []
---

# Pantallas de Chup Chup

- **Alcance:** prototipos HTML navegables en `design/pantallas/` (Hoy, Semana, Receta, Modo cocina, Lista de la compra, Recetario, Ingredientes, Retoques de receta, Resumen de lo comido, Inicio de sesión), móvil primero a 400 px, claro y oscuro, datos reales de `cc_`.
- **Modo:** Operate.
- **Quién y para qué:** la pareja, a diario en Android (PWA), con una mano, cocinando con las manos ocupadas, planificando en el sofá y en el súper con mala cobertura. Producto en `PRODUCTO.md` y `PRODUCT.md`.
- **Prueba:** las 16 recetas y el catálogo reales; datos de cuadrante y lista de ejemplo, marcados como tales.
- **Restricciones:** español de España, lunes primero, coma decimal; macros siempre como aproximados; recetas sin foto; nada de cajas con borde para todo, degradados, emojis decorativos ni textos de relleno.
- **Abierto:** navegación entre secciones (barra inferior de Android por defecto), cómo se añade algo al cuadrante y cómo se genera la lista; se decide pantalla a pantalla con el usuario.

## Direction contract

- **THESIS:** Una app de recetas, plan y compra hecha como las mejores de su categoría, sin disfraz: el usuario eligió lo conocido. Rechaza la plantilla descuidada, no la convención.
- **OWN-WORLD:** Fondo blanco o casi negro, superficies gris muy claro (o gris oscuro) redondeadas, acento naranja para acciones, selección y temporizadores; letra del sistema (Roboto en Android); iconos de trazo de 2 px; controles de Material You. Listón de acabado: apps de Google con Material You, Samsung Food y Paprika.
- **STORY:** Al abrir se sabe qué se come hoy y qué hay que preparar; se cocina con la receta delante, escalada; la lista sale del plan y se tacha en el súper.
- **FIRST VIEWPORT:** Barra superior de la app con su acción, contenido principal de la pantalla arriba del todo y la acción principal al alcance del pulgar (botón fijo abajo o FAB); barra de navegación inferior en las pantallas de primer nivel.
- **FORM:** canon («Lo de siempre»), tercera tarjeta de la ronda; seed:23ebad14a4032714.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
