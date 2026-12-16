# Chup Chup 2 · instrucciones para Claude

App de recetas, cuadrante de comidas y lista de la compra para dos personas (el usuario y su pareja).
Sustituye a la web antigua (repo `alvgm98/chup-chup`, publicada en https://alvgm98.github.io/chup-chup/),
que era un recetario estático en Markdown. Las recetas de allí se migrarán a esta app.

## Plan de trabajo

El desarrollo sigue `PLAN.md`: al empezar cada sesión, léelo y continúa con la primera fase sin marcar, respetando sus paradas.
Qué hace la app y cómo se usa está en `PRODUCTO.md`: en lo de producto, manda sobre este archivo (por ejemplo, de momento no hay objetivos de kcal).

## Stack

- React + Vite + TypeScript. PWA (instalable en el móvil, usable con mala cobertura en el súper).
- Desplegada en Vercel desde la rama `main`.
- Datos y autenticación en Supabase (ver «Datos»).
- **Móvil primero.** La app se piensa, diseña y prueba para el móvil (Android, PWA instalada, ~400 px, uso con una mano). El escritorio es secundario: solo tiene que verse y funcionar bien.
- Interfaz en **español de España**: textos, fechas (lunes como primer día de la semana), números (`1,5`), unidades métricas.

## Datos: Supabase compartido

Proyecto Supabase **«tandem»** (ref `uhflxccisnlwdlsihhrh`). Es compartido con otras apps, así que:

- **Todo lo de esta app lleva el prefijo `cc_`**: tablas, vistas, funciones, triggers, políticas RLS, tipos, índices, buckets de Storage.
- **Nunca modifiques nada sin el prefijo `cc_`**, ni para «arreglar» algo de otra app. Puedes leer la **estructura** de lo demás
  (tablas, funciones, políticas) para no chocar con nada, pero **nunca sus datos**, salvo `auth.users`.
  Si una tarea parece necesitar más, para y pregunta.
- **Cambios de esquema, siempre por migración** en `supabase/migrations/` (nunca a mano en el panel ni con SQL suelto).
  Cada migración se copia también, con el mismo nombre de archivo, en el repo `alvgm98/tandem-app`.
- RLS activado en todas las tablas `cc_`. Las políticas también llevan el prefijo (`cc_recetas_select`, …).
- Excepción autorizada por el usuario (16-12-2026): las extensiones `pg_cron` y `pg_net` están activadas en tandem para los avisos. Sus trabajos de cron también llevan el prefijo (`cc_avisos`, `cc_vispera`).

### Usuarios
- `auth.users` es común a todas las apps de Tandem. **No hay registro**: entramos con las cuentas de Tandem que ya existen.
- La app no crea, edita ni borra usuarios. Solo los lee para saber quién ha iniciado sesión.
- **Qué es común y qué es de cada uno:**
  - Comunes a los dos: el recetario y el catálogo de ingredientes.
  - Cuadrante: cada comida tiene comensales (uno de los dos o ambos). Las compartidas salen en el cuadrante de los dos; las individuales, solo en el de su dueño. Las raciones pueden ser distintas para cada comensal.
  - Listas de la compra: comunes o personales.
  - Objetivos de kcal y macros, y el seguimiento de lo comido: de cada persona.

## Cómo trabajamos

- **Diseño antes de programar.** Pantallas y flujos se piensan y se enseñan antes de escribir código.
- **Lo técnico lo decide Claude** (modelo de datos, arquitectura, código) sin pedir permiso. Al usuario solo se le consultan el producto (preguntas con opciones sugeridas) y lo visual.
- **Commits directamente en `main`**, con mensaje en español, en imperativo y concreto (`Añade el cuadrante semanal`).
- **Tras cada push, comprueba que el despliegue de Vercel queda en READY.** Si falla, mira el log del build y arréglalo antes de dar nada por terminado.
- Prueba en móvil (400 px) y escritorio, claro y oscuro, y manda una captura del resultado cuando cambie algo visible.
- No cambies textos que haya escrito el usuario si no lo pide.

### Estilo visual
- El diseño se hace **desde cero**, con el skill Impeccable, antes de programar. El de la web antigua no es punto de partida.
- El sistema visual está en [`DESIGN.md`](DESIGN.md) (dirección «Lo de siempre») y todo el código lo sigue. Los prototipos de referencia están en `design/pantallas/`.
- Nada que parezca hecho con IA: sin cajas con borde y fondo para todo, degradados, emojis decorativos ni textos de relleno.

## Recetas

Las recetas pasan de Markdown a la base de datos. Esto es lo que el modelo de datos debe recoger:

- **Catálogo común de ingredientes**, uno por concepto, con el nombre genérico con el que alguien diría que lo tiene en la nevera
  (`patatas`, `pimiento verde`) y reutilizado entre recetas. Sirve para buscar por lo que hay en la nevera, para juntar la lista de la compra
  y para apuntar alimentos sueltos en el cuadrante. Cada ingrediente del catálogo lleva sus **macros por 100 g**, su fuente,
  su pasillo del súper y sus **equivalencias de unidad** (cuánto pesa 1 unidad, 1 diente, 1 cda, 1 lata…; densidad si se mide en ml).
  `sal`, `aceite de oliva` y `agua` se dan por hechos en la búsqueda por la nevera.
- Cada ingrediente de una receta: ingrediente del catálogo, nombre y plural tal como se lee en la lista, cantidad (admite fracciones), unidad,
  nota («al gusto», «para servir»), grupo («Para la salsa»), opcional y opciones intercambiables («queso camembert, o brie, o reblochon»).
- **Pasos agrupados en fases ordenadas**: el día antes, previa, preparación, al servir (y las que hagan falta). Una acción por paso,
  con menciones a ingredientes (para mostrar «En este paso» con la cantidad escalada), temporizador opcional (uno por paso, solo cuando hay que esperar)
  y consejo de paso opcional.
- **Notas** con etiqueta: Consejo, Variante, Se conserva, Para servir, Truco.
- **Variantes** de un mismo plato en una sola receta (otro ingrediente u otro método), con sus propios ingredientes, pasos, tiempos y macros cuando cambian.
- **`rinde`**: lo que se hace entero y se reparte (pizza, tarta, bizcocho) cuenta por unidades enteras, no por raciones, con porciones opcionales.
- Tipos: `carne`, `pescado`, `arroz`, `pasta`, `guisos`, `legumbres`, `verduras`, `sopas-y-cremas`, `ensaladas`,
  `masas-y-panes`, `pizzas`, `salsas`, `aperitivos`, `postres`.
- Preparación, cocción y reposo en minutos, raciones, dificultad (fácil, media, difícil), etiquetas y foto opcional
  (en Supabase Storage, WebP, máximo 1600 px de ancho y ~200 KB). Cómo se ve una receta sin foto lo decide el diseño.

### Cómo redactar una receta

**Lo bueno, si breve, dos veces bueno.** Cada palabra tiene que ayudar a cocinar. Si quitándola la receta sale igual, sobra.
Español de España, tuteo, frases cortas e imperativas. Tiempos realistas.

**Pasos**
- Un paso, una acción (o varias que se hacen seguidas sin parar). «Dora», «Pica», «Añade».
- Di solo lo que no es obvio: qué hacer, cómo (fuego, corte, tamaño) y cuándo está listo.
- Señal de punto antes que minutos: «hasta que la cebolla esté transparente», «hasta que espese y brille».
- No repitas el tiempo si hay temporizador, ni las cantidades (están en la lista). Excepción: un ingrediente que se usa en varias tandas.
- Máximo unas 25 palabras por paso. Si pasa de 35, probablemente son dos.
- El porqué va en las notas. Solo se queda en el paso si evita un error en ese momento («sin dorarlo»).
- Sobra siempre: lo que cualquiera hace sin que se lo digan («tira el agua», «lava la verdura», «con cuidado», «sírvelo y disfruta»),
  conectores de relleno («a continuación», «procede a»), adjetivos de adorno («deliciosa», «perfecta») y avisos genéricos que no son de esta receta.

> ✗ Descongela las gambas en un colador dentro de la nevera, tira el agua del glaseado y sécalas muy bien con papel de cocina.
> ✓ Descongela las gambas en la nevera y sécalas bien.

**Descripción:** una frase, máximo 20 palabras. Qué es y por qué apetece. Sin «receta de» ni «deliciosa».

**Ingredientes:** nombre corto y concreto («patata grande», no «patata grande de buena calidad»). Nota solo cuando cambia algo.

**Notas:** máximo 3, de una o dos frases. Solo lo que aporte: un consejo que marque la diferencia, una variante real o cómo se conserva.
La seguridad alimentaria (huevo crudo, pescado crudo, temperaturas) va en la nota que corresponda, en una frase.

### Preferencias de cocina
- Si el usuario pasa una receta suya, respeta cantidades, ingredientes y pasos. Mejora la redacción, pero dile qué has añadido tú para que lo valide.
- Si pide una receta nueva, propónla en el chat y guárdala cuando lo diga.
- Jengibre siempre **en polvo**, nunca fresco.
- Gambas **congeladas**. Pepino **holandés**.
- Carne y salchichas **en gramos**; cebollas y verduras contables **en unidades**.
- Cuando el tamaño del molde no importa, no lo menciones.
- Pizzas, tartas y similares, con `rinde` (por unidad entera), no por raciones.

### Valor nutricional (macros)
Los macros **no se escriben a mano en las recetas**: la fuente de verdad es el catálogo de ingredientes (valores por 100 g y equivalencias de unidad),
y la base de datos calcula los de cada receta y variante, por ración (o por unidad entera si va con `rinde`).
Obligatorios kcal, proteínas, hidratos y grasas; opcionales fibra, azúcares, saturadas y sal, en gramos.

- Al dar de alta un ingrediente, rellena siempre sus macros por 100 g y equivalencias realistas (cebolla mediana ≈ 150 g, diente de ajo ≈ 4 g,
  cda de aceite ≈ 13 g). Comprueba que kcal ≈ 4·proteínas + 4·hidratos + 9·grasas.
- En el cálculo de una receta no cuentan lo opcional ni «al gusto», ni lo que se desecha (líquido de curado, aceite de freír que no se absorbe).
  El alcohol cocinado apenas suma.
- **Fuentes de los macros del catálogo, según el producto (compramos en Mercadona):**
  - **Envasados** (masas, nata, quesos, embutidos, chocolate, salsas, pasta…): valores por 100 g de la etiqueta Hacendado, en mercaapi
    (API no oficial de Mercadona, gratuita): `https://mercaapi.sgn.space/api/products/closest?name=<producto>&limit=3`, campo `nutritional_information`.
    Si la shell no llega, usa WebFetch. Elige el producto que mejor encaje.
  - **Frescos o genéricos** (verdura, fruta, carne, pescado, huevos, especias) o lo que no esté en Mercadona: **BEDCA** primero, **USDA** si no está.
  - Si un producto es de otra marca y el usuario pasa la etiqueta, usa la etiqueta.
- La app los muestra como aproximados.

## Preferencias del usuario (memoria entre sesiones)
Cuando el usuario diga una preferencia nueva o corrija algo de forma general, añádela a este archivo
(en el mismo commit que el cambio o en uno aparte, `Preferencias: …`).
