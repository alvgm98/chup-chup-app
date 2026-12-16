# Chup Chup 2 · plan de trabajo

Este es el plan que sigue Claude Code para construir la app. Las reglas del proyecto están en `CLAUDE.md`.

## Cómo usar este plan

- Al empezar una sesión, lee este archivo y sigue con **la primera fase sin marcar**. No empieces otra hasta terminarla.
- **Lo técnico lo decides tú.** El modelo de datos, la arquitectura, el SQL, las migraciones, la carga de recetas y el código no se consultan al usuario:
  decide con criterio, compruébalo tú mismo y deja constancia en el «Registro». Al usuario solo le importan el resultado y la interfaz.
- **El usuario solo interviene en dos cosas**, marcadas con ⛔:
  - **Preguntas de producto**: qué tipo de app quiere. Hazlas con la herramienta de preguntas (`AskUserQuestion`), de pocas en pocas,
    cada una con 2 a 4 opciones sugeridas y la recomendada primero. Nunca preguntas técnicas.
  - **Aprobación visual**: direcciones, pantallas y sistema de diseño.
  En una ⛔ espera su respuesta antes de seguir. Fuera de ellas, no te pares a pedir permiso.
- Al terminar una fase: marca `[x]` en sus tareas, apunta en el «Registro» lo decidido y lo pendiente, haz commit y push,
  y **sigue con la siguiente fase sin esperar**, salvo que empiece con una ⛔. Este archivo y el «Registro» son la memoria entre sesiones:
  si la sesión se corta o se compacta, basta con «sigue el plan» para retomarlo.
- Si una decisión de producto o de diseño posterior deja algo del plan sin sentido, cambia el plan y apúntalo en el «Registro».
- Si te falta una herramienta (MCP de Supabase o Vercel, el skill Impeccable), díselo al usuario: no busques atajos.
- Que el usuario no revise lo técnico no relaja las reglas de `CLAUDE.md`: nada fuera del prefijo `cc_`, migraciones siempre por archivo y copiadas en `tandem-app`,
  RLS en todo. Antes de aplicar una migración, repásala tú buscando cualquier cosa que toque otras apps.

## Fase 0 · Requisitos (los hace el usuario)

- [x] Esta carpeta es un repo git conectado a GitHub `alvgm98/chup-chup-app`.
- [x] Impeccable instalado (`/plugin marketplace add pbakaus/impeccable` y `/plugin install impeccable@impeccable`).
- [x] MCP de Supabase limitado al proyecto `tandem` y MCP de Vercel, con sesión iniciada (`/mcp`).

Al empezar la fase 1, comprueba estos tres puntos y avisa si falta alguno.

## Fase 1 · Qué app queremos

- ⛔ **Preguntas de producto** (con `AskUserQuestion`, opciones sugeridas). Parte de lo que ya dice `CLAUDE.md` y pregunta solo lo que cambie la app. Por ejemplo:
  - Momentos del día que usamos (desayuno, comida, merienda, cena, picoteo…) y si el cuadrante se piensa por semana o por mes.
  - Cómo se añade una comida al cuadrante y qué pasa con las sobras («comida con lo que sobró del gyros»).
  - Qué queremos ver de macros: solo kcal, macros completos, objetivos, comparar con la pareja o no.
  - Cómo se usa la lista en el súper: un solo súper o varios, orden por pasillos, qué significa marcar.
  - Qué es lo primero que hay que ver al abrir la app.
  - Si se siguen añadiendo recetas a mano, pegando una receta para que Claude la pase, o las dos cosas.
- [x] Resume las respuestas en `PRODUCTO.md` y enlázalo desde `CLAUDE.md`. Es la referencia de producto para todo lo demás.

## Fase 2 · Modelo de datos y carga de recetas (sin el usuario)

- [x] Inspecciona la estructura del proyecto `tandem` (nunca datos de otras apps) y cómo resuelve Tandem la pareja (`profiles`, `private.my_partner_id`).
- [x] Diseña y aplica las tablas `cc_` según `CLAUDE.md` y `PRODUCTO.md`, con RLS. Guarda la migración en `supabase/migrations/` y cópiala en `alvgm98/tandem-app`.
- [x] Genera los tipos TypeScript de las tablas `cc_`.
- [x] Migra las 16 recetas de `alvgm98/chup-chup` (clónalo fuera de este repo; no cambies nada de él): catálogo de ingredientes unificado con macros por 100 g,
  fuente y equivalencias de unidad; pasos por fases (lo del día antes o con horas de antelación en su fase); variantes, grupos, temporizadores y consejos; fotos a Storage.
- [x] Comprueba tú mismo los macros calculados frente a los que tenía cada Markdown. Investiga y corrige cualquier diferencia de más del 10 %, y apunta en el «Registro» las que se queden.
- [x] Explica al usuario en cuatro líneas, sin tecnicismos, qué ha quedado montado.

## Fase 3 · Dirección visual

- ⛔ **Preguntas de diseño** (con `AskUserQuestion`): qué no le gusta de la web actual, qué sensación quiere (cálida, sobria, juguetona…), claro, oscuro o los dos,
  y si tiene referencias (capturas o enlaces) que quiera pasar.
- [x] Con `/impeccable shape`, propón 2 o 3 direcciones distintas (tipografía, color, densidad) como prototipos HTML en `design/direcciones/`, todas con la misma
  pantalla de receta y datos reales de `cc_`. Contexto: uso diario en el móvil (Android, PWA), cocinando con las manos ocupadas y en el súper; nada que parezca hecho con IA.
- ⛔ **Aprobación visual:** el usuario elige una dirección (o pide mezclar o repetir).

## Fase 4 · Pantallas

- [x] Con `/impeccable shape` y la dirección elegida, prototipos HTML navegables en `design/pantallas/`, móvil primero (400 px), claro y oscuro, con datos reales:
  Hoy, Semana (cuadrante), Receta, Modo cocina, Lista de la compra, Recetario, Ingredientes, Retoques de receta, Resumen de lo comido, Inicio de sesión.
  Lo que deba mostrar cada una sale de `PRODUCTO.md`.
- ⛔ **Aprobación visual:** el usuario revisa las pantallas, de pocas en pocas. Cuando haya que elegir entre dos soluciones de interacción, pregúntalo con `AskUserQuestion`.
- [x] `/impeccable critique` sobre todo lo aprobado y aplica las mejoras claras.
- [x] Escribe `DESIGN.md` (tokens de color en claro y oscuro, tipografía, espaciado, componentes y reglas de uso) y enlázalo desde `CLAUDE.md`.
- ⛔ **Aprobación visual:** el usuario aprueba el resultado final. A partir de aquí todo el código sigue `DESIGN.md`.

## Fase 5 · Construir la app (sin el usuario)

Cada bloque termina publicado en Vercel (despliegue en READY) y probado por ti en móvil (400 px) y escritorio, claro y oscuro.

- [x] Base: React + Vite + TypeScript, supabase-js con los tipos `cc_`, inicio de sesión sin registro, navegación, PWA, proyecto nuevo de Vercel conectado al repo.
  Avisa al usuario de que añada la URL de Vercel a las Redirect URLs del proyecto `tandem` en Supabase (Authentication → URL Configuration).
- [x] Recetario, receta y modo cocina (pantalla siempre encendida, temporizadores con aviso). Recetario y recetas, visibles sin sesión.
- [x] Ingredientes (alta rápida con macros propuestos desde mercaapi o BEDCA; Edge Function `cc_` si mercaapi no se puede llamar desde el navegador) y retoques de receta.
- [x] Cuadrante: Hoy y Semana.
- [x] Lista de la compra, generada desde el cuadrante, en tiempo real entre los dos y usable con mala cobertura. Pruébala con dos sesiones a la vez.
- [x] Resumen de lo comido (sin objetivos) y avisos en el móvil: la víspera y temporizadores con el móvil bloqueado.
- [x] Al terminar cada bloque, da al usuario la URL y qué puede probar ya. No esperes su respuesta para seguir; si después cuenta algo que falla, arréglalo antes de continuar.

## Fase 6 · Auditoría y pulido

- [x] `/impeccable audit` en móvil y escritorio, claro y oscuro: accesibilidad, contraste, tamaños táctiles, estados vacíos, de carga y de error, coherencia con `DESIGN.md`.
- [x] Arregla lo técnico directamente.
- ⛔ **Aprobación visual:** los cambios que se vean (`/impeccable polish`), con capturas de antes y después.

## Fase 7 · Relevo de la web antigua

- ⛔ **Pregunta de producto:** confirma que la app nueva ya cubre todo lo que se usaba de la web antigua. Es lo único que se publica fuera de este repo: no lo hagas sin su sí.
- [ ] En `alvgm98/chup-chup`: la web publicada pasa a redirigir a la app nueva (cada receta a su equivalente) y el README avisa de que el repo queda archivado.
- [ ] Recuerda al usuario archivar el repo en GitHub y actualizar las instrucciones del proyecto Chup Chup en claude.ai.

## Registro

Decisiones y pendientes de cada fase, para la sesión siguiente.

- **Fase 0 (14-12-2026):** repo conectado a GitHub, Impeccable instalado, MCP de Supabase (solo `tandem`) y de Vercel (equipo `alvgm98s-projects`) con sesión.
  `gh` y Python no están instalados; git y Node 24 sí, con acceso a `chup-chup` y `tandem-app`.
- **Fase 1 (14-12-2026):** respuestas en `PRODUCTO.md`. Cambios al plan por ellas: no hay objetivos de kcal (la pantalla pasa a «Resumen de lo comido»);
  las recetas nuevas solo entran a través de Claude, así que el «Editor de recetas» pasa a «Retoques de receta»; se añaden los avisos (víspera y temporizadores) a la fase 5.
- **Fase 2 (14-12-2026):** migraciones en `supabase/migrations/` (esquema, catálogo, recetas y un arreglo de la burrata), aplicadas en `tandem` y copiadas en `tandem-app`.
  - **Pareja:** hogar propio (`cc_hogares`, `cc_miembros`) en vez de `profiles.partner_id`, que son datos de Tandem. Álvaro y Chon en «Casa»; la cuenta «Prueba» en «Pruebas».
    Se dieron de alta por SQL directo, no por migración, para no dejar cuentas en el repo. Las comidas son visibles para todo el hogar en la base de datos;
    la app filtra por comensal y cada uno ve solo sus números.
  - **Recetas:** entran y se cambian con `cc_guardar_receta(jsonb)` (una migración por receta nueva); `cc_receta_json(slug)` la devuelve en el mismo formato.
    Menciones en los pasos como `[texto|clave]`. Macros por ración (o por unidad entera con `rinde`) en la vista `cc_variantes_macros`, calculados desde el catálogo.
  - **Catálogo:** 112 ingredientes, tiendas Mercadona (19 pasillos), Frutería y Carnicería. La API de BEDCA devolvía respuestas vacías, así que los frescos van con USDA.
    Algunos datos de mercaapi traían errores; se corrigieron con la comprobación de kcal y queda anotado en `fuente_detalle`.
  - **Tipos:** `src/lib/tipos-db.ts`, filtrados a lo `cc_` con `scripts/tipos-cc.mjs`.
  - **Asesor de seguridad:** `cc_es_miembro` y `cc_mi_hogar` son security definer y los puede llamar cualquiera con sesión. Aceptado: solo devuelven datos de quien llama.
  - **Macros frente a la web antigua:** corregido el peso de la burrata (150 g escurrida, no 250 g). Diferencias de más del 10 % que se quedan, porque la fuente nueva es mejor:
    carrilladas +16 % kcal y +29 % proteínas (etiqueta de la carrillada ibérica de Mercadona); salchichas +17/19 % proteínas y −14 % hidratos con patatas
    (cerdo de USDA, no hay etiqueta de salchicha fresca; hidratos sin fibra), kcal dentro del 3 %; noodles de gambas −17 % proteínas y −15 % grasas
    (gambas Hacendado con 14 g de proteína; las yemas cuentan como huevo entero); wellington +11 % proteínas y +13 % hidratos (láminas de hojaldre de 260 g);
    gyros al horno −18 % hidratos (el dato antiguo no cuadraba con la versión airfryer); pizza de pepperoni y de gorgonzola con ricotta −11 % proteínas
    (mozzarella rallada Hacendado con 21 g); tzatziki −17 % hidratos (1 g de diferencia).
  - **Pendiente para la fase 5:** Realtime de las tablas `cc_` de listas y comidas, bucket `cc_fotos` (las recetas antiguas no tienen fotos) y avisos.
    No hay pg_cron en el proyecto y no se activa (es compartido): la víspera, con Vercel Cron; los temporizadores con el móvil bloqueado, por decidir.
  - Aún no hay proyecto de Vercel (se crea en la fase 5), así que estos commits no despliegan nada.
- **Fase 3 (14-12-2026):** preguntas de diseño: la web antigua «se ve genérica»; sensación fresca y luminosa; claro y oscuro según el móvil; sin referencias propias.
  Tres prototipos en `design/direcciones/` con los gyros reales: Hule (cuadros amarillos), Azulejo (blanco y cobalto) y Lo de siempre (app de recetas al uso).
  También publicados como artefacto privado para verlos en el móvil. **Elegida: «Lo de siempre»**, con las apps de Google (Material You), Samsung Food y Paprika
  como listón de acabado; queda como compromiso de marca en `PRODUCT.md`. Impeccable pidió un `PRODUCT.md` (en inglés por esquema, resume `PRODUCTO.md`, que sigue mandando)
  y guarda su ficha de pantallas en `.impeccable/surfaces/`.
- **Fase 4 (14 y 15-12-2026):** prototipos navegables en `design/pantallas/` (artefacto privado «Chup Chup · pantallas»), en tres tandas aprobadas,
  y la aprobación final del 15-12-2026. Decisiones por el camino: navegación de cuatro secciones (Hoy, Semana, Recetario, Compra); modo cocina de un paso por pantalla;
  en Lo comido, los días que no han llegado más claros porque cuentan lo planificado; paleta de macros validada para daltonismo (hidratos en ocre `#a16207` / `#bf9520`);
  al añadir una receta a un hueco se propone cocinar solo lo que coméis.
  - **Crítica de Impeccable:** 25/40 («aceptable»), 62 hallazgos (1 P0, 10 P1, 29 P2, 22 P3). Aplicadas las mejoras claras: hoja inferior al tocar una comida
    (raciones, mover, quitar), avisos con «Deshacer» en vez de confirmaciones, temporizadores visibles fuera de la cocina y paso recordado, saltar de fase,
    compra sin conexión, sobras al congelador, diálogo al descartar cambios, alta y edición de ingredientes, acento `#c2410c` (4,3:1 → 5,2:1), contorno visible,
    segmentados de Material 3 y zonas táctiles de 48 px. La crítica la guarda Impeccable en `.impeccable/critique/` (fuera de git a propósito).
  - **`DESIGN.md`** con tokens en claro y oscuro (y `.impeccable/design.json` para el panel de Impeccable); enlazado desde `CLAUDE.md`.
  - **Respuestas de producto de la aprobación final**, ya en `PRODUCTO.md`: la lista en lo que se compra con lo de las recetas debajo (hace falta el envase de compra
    en el catálogo); lo que va con `rinde` sobra «en la nevera», no en huecos; sin horas por momento. La despensa sigue fuera.
  - **Para la fase 5:** la tarta de queso pasa a `rinde` (por tarta entera, como pide `CLAUDE.md`); volver a detectar las menciones de ingredientes al guardar un retoque;
    mensajes de error de inicio de sesión y aviso sin conexión en Entrar. Quedan para la auditoría de la fase 6 (P3 de la crítica): marcar solo lo individual en vez de «Á C» en todo,
    los huecos vacíos de Semana en otro orden que en Hoy, preguntar para quién es una ración de sobras y la barra de lo planificado a 1,7:1.
- **Fase 5 (15-12-2026), en curso:** app en https://chup-chup.vercel.app (proyecto Vercel `chup-chup`, variables `VITE_SUPABASE_*`). Hechos y publicados la base y el recetario
  (recetario, receta, modo cocina con temporizadores y la nevera; migración `cc_recetario`, tarta de queso con `rinde`). Enrutador propio (History API), caché de consultas en IndexedDB.
  - Ingredientes y retoques (16-12-2026): mercaapi va por la función de Vercel `api/mercaapi.ts` (no manda CORS; en desarrollo la sirve un middleware de Vite).
    Pasillo propuesto por la categoría de Mercadona. Retocar guarda con `cc_guardar_receta`: probado que las 16 recetas salen idénticas sin cambios y que un borrador con
    cambios pasa todas sus comprobaciones (en una transacción deshecha). En un paso editado solo se conservan sus menciones y las de ingredientes nuevos; en un paso nuevo
    se detectan todas. Fotos en el bucket `cc_fotos` (migración `cc_fotos`), en WebP de 1600 px y ~200 KB hechas en el móvil, y en caché del service worker.
  - Cuadrante (16-12-2026): Hoy (comidas, para preparar, en la nevera, lo comido), Semana (huecos, sobras sin colocar, se abre en hoy), hoja de cada comida
    (raciones por persona, mover, quitar con deshacer), Añadir (receta, alimento, fuera, otro; sobras y nevera primero) y Colocar sobras. Sincronía entre los dos
    por Realtime Broadcast en el canal `cc-hogar-<hogar>` (solo una señal para recargar), sin tocar la publicación `supabase_realtime`, que no es `cc_`.
    Probado con un simulador local de `cc_comidas` en el navegador y, contra la base real, inserciones, `upsert` de comensales, trigger de sobras y borrado en cascada
    con RLS como el usuario de «Pruebas» (en una transacción deshecha).
  - Logos de la web antigua (pedido del usuario, 16-12-2026): el dibujo de cada tipo de plato (`src/componentes/Motivo.tsx`) en las filas de recetas
    (o la foto si la hay), encima del título de una receta sin foto y en los chips de tipo. `DESIGN.md` actualizado.
  - Lista de la compra (16-12-2026): Compra (listas comunes o tuyas, por tienda y pasillo, añadir del catálogo o como texto, marcar con quién lo cogió,
    «En el carro», terminar la compra con deshacer) y Hacer la lista (días del cuadrante, sin sobras; quitar lo que ya tienes; lo que ya está en la lista
    empieza quitado y, si se vuelve a marcar, suma). Cantidades en lo que se compra con la columna `envase` del catálogo (migración `cc_lista_compra`,
    con los tamaños de Mercadona) y «Se compra por» en el alta de ingredientes. Los cambios se ven al momento y se envían en orden, también sin cobertura
    (cola persistida, se reintenta hasta que entra). Arreglado de paso: los ids de recetas se guardaban en el móvil como `Map` y al reabrir la app fallaban.
    Probado con el simulador (dos personas, sin red y vuelta) y, contra la base real, con RLS como el usuario de «Pruebas» (en una transacción deshecha).
    Falta probarla con dos sesiones reales a la vez: necesita que el usuario entre.
  - Lo comido (16-12-2026): `/comido`, desde Hoy. Media de kcal al día de la semana, reparto de proteínas, hidratos y grasas y barras por día;
    los días que faltan cuentan lo planificado y se distinguen. Solo los números de quien mira, sin objetivos.
  - Avisos en el móvil (16-12-2026): Web Push propio (cifrado aes128gcm y firma VAPID con Web Crypto, comprobados contra la librería de referencia)
    en la Edge Function `cc-avisos`. Claves VAPID y secreto del cron guardados solo en el servidor (`cc_ajustes_servidor`, con RLS y sin políticas).
    Con permiso del usuario se activaron `pg_cron` y `pg_net` en tandem (migración `cc_avisos`): el trabajo `cc_avisos` mira cada 15 s si toca mandar
    algo y `cc_vispera` prepara a las 19:30 UTC (20:30 en invierno) el aviso «Para mañana» de las recetas con pasos del día antes.
    Los temporizadores suben su aviso al arrancar y lo retiran al pausar o terminar, así suenan con el móvil bloqueado; con la app delante no se repite.
    En Cuenta, «Avisos en este móvil» los activa (llega uno de prueba) o desactiva. Probado: cron, función y borrado de avisos contra la base real, y la
    sincronía de temporizadores con el simulador. Falta probar un aviso real en el móvil (el navegador del panel los tiene bloqueados).
- **Fase 6 (16-12-2026):** auditoría en 16 pantallas, a 400 px y 1280 px, claro y oscuro (con el simulador). Sin fallos de contraste, de nombres accesibles,
  de etiquetas ni desbordes; carga, vacío y error cubiertos en todas. Arreglado: zona táctil de 48 px en los enlaces de cabecera de sección, «Empezar» de Hoy,
  «Colocar», los interruptores de Cuenta y «Quitar» de Retocar (sin cambio visible); el stepper de Raciones en Retocar ya no se encoge; el buscador enseña el
  anillo de foco como los demás campos; en las hojas el foco de teclado no se sale y Escape cierra solo la de arriba. Se quedan como están, por ser diseño
  aprobado: el dibujo del tipo encima del título de una receta sin foto y el logo de Entrar (el detector los marca como «icono en caja»), y los tamaños de
  letra intermedios (13, 15, 17 px…) que `DESIGN.md` no lista.
  - El usuario aprobó los dos cambios visibles (16-12-2026). Fase 6 cerrada.
- **Fase 7, en espera (16-12-2026):** el usuario quiere probar antes la app en el móvil. No se toca `alvgm98/chup-chup` hasta que diga que la app nueva
  ya cubre lo que usaban de la web antigua.
  - **Siguiente: cuando el usuario lo confirme, fase 7.** Siguen sin probar con sesión el guardado real de ingredientes, recetas, cuadrante y listas,
    dos sesiones a la vez y un aviso real en el móvil.
  - Sin sesión no se pueden probar las pantallas con datos del hogar: pedir al usuario que entre (mejor con la cuenta «Prueba») en el panel del navegador en `localhost:5173`.
  - El service worker no se registra en el panel del navegador desde vercel.app (sí en `localhost:4173` con `vite preview`): comprobar la instalación en el móvil.
