# Product

<!-- impeccable:product-schema 1 -->

Resumen para el diseño. El detalle de producto está en `PRODUCTO.md` y las reglas del proyecto en `CLAUDE.md`; si algo choca, manda `PRODUCTO.md`.

## Platform

web

## Stack

React + Vite + TypeScript, como PWA instalable en Android. Datos y sesión en Supabase (proyecto compartido `tandem`, todo con prefijo `cc_`). Desplegada en Vercel desde `main`.

## Users

Una pareja que cocina en casa: Álvaro y Chon (dietista). Usan la app a diario en el móvil (Android, PWA instalada, ~400 px, a menudo con una mano):
cocinando con las manos ocupadas o manchadas, planificando la semana en el sofá y haciendo la compra en el súper con mala cobertura.

## Product Purpose

Sustituye a un recetario estático en Markdown. Reúne en un sitio las recetas de casa, el cuadrante semanal de comidas de los dos,
la lista de la compra que sale de ese cuadrante y lo que come cada uno (kcal y macros aproximados, sin objetivos).
Funciona si al abrirla cada día se sabe qué toca comer y preparar, cocinar con ella es más fácil que con papel y la compra sale sola del plan.

## Positioning

Es la cocina de una casa concreta, no un recetario público: recetas escritas a su manera (breves, por fases, con «el día antes» separado),
cantidades que se escalan solas, un cuadrante con comensales y sobras que se recolocan, y una lista ordenada por los pasillos de su Mercadona.

## Operating Context

- **Hoy**, al abrir: comidas del día, lo que toca preparar (incluido lo de mañana que se deja hecho hoy) y lo comido.
- **Cuadrante** de lunes a domingo con cinco momentos (desayuno, almuerzo, comida, merienda, cena); cada cosa tiene uno o dos comensales.
- **Modo cocina**: pantalla siempre encendida, pasos por fases, «En este paso» con las cantidades escaladas, temporizadores que suenan con el móvil bloqueado.
- **Lista de la compra** por tienda y pasillo, en tiempo real entre los dos y usable sin cobertura; al marcar, se tacha y baja.
- Las recetas nuevas las carga Claude; en la app solo se retocan.

## Capabilities and Constraints

- Interfaz en español de España: fechas con lunes primero, números con coma (`1,5`), unidades métricas.
- Claro y oscuro, según el ajuste del móvil.
- Recetario visible sin iniciar sesión; el resto, con las cuentas de Tandem (no hay registro).
- Recetas con variantes (otro método u otro ingrediente), grupos de ingredientes, opciones intercambiables, notas etiquetadas (consejo, variante, se conserva, para servir, truco)
  y `rinde` (pizzas o tartas por unidad entera, con porciones).
- Fases de los pasos: el día antes, antes (con horas de antelación), preparación y al servir.
- Macros siempre como aproximados. Las fotos de receta son opcionales y hoy no hay ninguna: la receta sin foto tiene que verse completa.
- Fuera por ahora: objetivos de kcal, despensa, importar recetas con IA, comparar números con la pareja.

## Brand Commitments

- Nombre: Chup Chup.
- Voz: breve y práctica, tuteo, frases imperativas («Dora», «Pica»); lo que no ayuda a cocinar sobra.
- Nada que parezca hecho con IA: sin cajas con borde y fondo para todo, sin degradados, sin emojis decorativos, sin textos de relleno.
- La web antigua se veía genérica: no es punto de partida.
- **Dirección visual elegida (14-12-2026): «Lo de siempre».** Una app de recetas convencional, con los controles de Android que ya conocen, hecha con el acabado
  de las apps de Google con Material You, Samsung Food y Paprika. Lo conocido gana a lo original; la diferencia está en el cuidado y en el contenido, no en el disfraz.

## Evidence on Hand

- 16 recetas reales en las tablas `cc_` (gyros, wellington, carrilladas, pizzas, ramen, tarta de queso…), con macros calculados.
- Catálogo de 112 ingredientes con macros por 100 g, tienda y pasillo.
- No hay fotos de recetas, ni logotipo, ni ilustraciones.

## Product Principles

- Se usa con las manos ocupadas: lo que importa en cada momento se lee de un vistazo y se toca sin apuntar.
- La receta manda: cantidades, pasos y tiempos claros antes que adornos.
- Un sitio para todo lo de comer en casa, compartido entre los dos pero con los números de cada uno.
- Funciona con mala cobertura.

## Accessibility & Inclusion

Contraste suficiente para leer en la cocina con luz fuerte o de noche, objetivos táctiles grandes y texto que aguante el tamaño de letra del sistema.
