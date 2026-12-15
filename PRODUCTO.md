# Chup Chup 2 · producto

Qué hace la app y cómo se usa. Sale de las respuestas del usuario en la fase 1 (14-12-2026) y es la referencia de producto
para el diseño y el código. Las reglas del proyecto están en `CLAUDE.md`; si algo de producto choca, manda este archivo.

## Al abrir: Hoy

Lo primero que se ve es **Hoy**, de quien ha iniciado sesión:

- Las comidas de hoy, por momentos.
- Lo que toca preparar: lo de hoy y lo que hay que dejar hecho hoy para mañana (fase «el día antes»: descongelar, marinar…).
  Se dice para qué comida es («para la cena»), sin horas (decisión del 15-12-2026).
- Lo comido en el día: kcal, proteínas, hidratos y grasas.

## Cuadrante

- **Semana de lunes a domingo.**
- **Cinco momentos fijos:** desayuno, almuerzo, comida, merienda y cena. Un hueco vacío apenas ocupa.
- En un hueco puede haber varias cosas:
  - **Receta**, con sus raciones para cada comensal (pueden ser distintas).
  - **Alimento suelto** del catálogo, con cantidad (un yogur, 150 g de fresas).
  - **Comida fuera** («cena en casa de mis padres», «restaurante»), con kcal aproximadas opcionales.
  - **Texto libre** («lo que haya»), sin macros o con kcal aproximadas opcionales.
- **Comensales:** cada cosa es de uno de los dos o de ambos. Lo compartido sale en el cuadrante de los dos; lo individual, solo en el de su dueño.
- **Sobras:** si se cocinan más raciones de las que se comen, las que quedan pasan a ser «sobras de gyros», pendientes de colocar en otro hueco.
  Colocar sobras no vuelve a sumar ingredientes en la lista de la compra.
- Lo que se hace entero (tartas, bizcochos, pizzas: lo que va con `rinde`) no se coloca en huecos: lo que sobra queda **«en la nevera»**
  y se apunta en el cuadrante cuando alguien se come una porción (decisión del 15-12-2026).
- Al añadir una receta a un hueco, se propone cocinar **solo lo que coméis**. Si quieres sobras, subes las raciones a mano.
- **Lo planificado cuenta como comido** salvo que se cambie. No hay que confirmar nada.

## Lo comido

- Kcal y macros (proteínas, hidratos, grasas) por día y por semana, siempre como aproximados.
- **Sin objetivos**: es informativo.
- **Cada uno ve solo los suyos.**
- En el resumen de la semana, los días que aún no han llegado se distinguen de los pasados: cuentan lo planificado.

## Lista de la compra

- **Tiendas:** Mercadona y alguna más (frutería, carnicería…). Cada ingrediente del catálogo tiene su tienda habitual y su pasillo,
  y la lista se agrupa por tienda y, dentro, por pasillo.
- **Se llena desde el cuadrante:** eliges los días, la app junta los ingredientes de esas recetas y alimentos (sin las sobras), los repasas quitando
  lo que ya tienes y los guardas en una lista. Lo que falte se añade a mano (del catálogo o como texto).
- **Cantidades en lo que se compra** («1 cabeza de ajos»), con lo que piden las recetas debajo («15 dientes: gyros y wellington»).
  Para eso, cada ingrediente del catálogo lleva su envase de compra (decisión del 15-12-2026).
- **Al marcar**, se tacha y baja al final. Al terminar la compra, lo tachado se vacía.
- **Listas:** las que queráis, con nombre, comunes o personales.
- En tiempo real entre los dos y usable con mala cobertura en el súper.

## Recetas

- Recetario común, visible también sin iniciar sesión.
- **Las recetas nuevas se las pasáis a Claude**, que las carga en la base de datos siguiendo `CLAUDE.md`.
  La app no tiene alta de recetas: solo un **editor sencillo para retoques** (textos, cantidades, pasos, notas, foto).
- Búsqueda por nombre, tipo y etiquetas, y por lo que hay en la nevera (sal, aceite de oliva y agua se dan por hechos).
- Cantidades escaladas a las raciones que se cocinan; las de `rinde`, por unidades enteras.
- **Modo cocina:** pantalla siempre encendida, pasos por fases, «En este paso» con las cantidades escaladas y temporizadores.

## Ingredientes

- Catálogo común, con macros por 100 g, equivalencias de unidad, tienda y pasillo.
- La app permite consultarlo y retocarlo, y dar de alta un alimento suelto al apuntarlo en el cuadrante o en una lista,
  con los macros propuestos desde Mercadona o BEDCA.

## Avisos en el móvil

- **La víspera:** por la noche, si mañana toca algo con preparación «el día antes», un aviso con qué hay que hacer.
- **Temporizadores:** suenan aunque el móvil esté bloqueado o en otra app.
- Nada más.

## Fuera, por ahora

- Objetivos de kcal y macros.
- Despensa (lo que hay en casa).
- Importar recetas con IA desde la propia app.
- Ver o comparar los números de la pareja.
