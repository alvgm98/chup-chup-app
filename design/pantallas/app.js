/* Chup Chup · prototipos de pantallas (fase 4), dirección «Lo de siempre».
   Recetas, macros y catálogo: reales (datos-cc.js). Cuadrante y comensales: de ejemplo. */
{
  const D = window.CC_DATOS;
  const app = document.getElementById('app');

  // ---------- Tema: ?tema= manda; si no, el del visor (data-theme) o el del sistema.
  {
    const q = new URLSearchParams(location.search).get('tema');
    const m = matchMedia('(prefers-color-scheme: dark)');
    const raiz = document.documentElement;
    const poner = () => {
      const v = raiz.getAttribute('data-theme');
      raiz.dataset.tema = q || (v === 'dark' ? 'oscuro' : v === 'light' ? 'claro' : m.matches ? 'oscuro' : 'claro');
    };
    poner();
    m.addEventListener('change', poner);
    new MutationObserver(poner).observe(raiz, { attributes: true, attributeFilter: ['data-theme'] });
  }

  // ---------- Utilidades
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n, d = 0) => Number(n).toLocaleString('es-ES', { maximumFractionDigits: d });
  const FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
  const fraccion = (x) => {
    const r = Math.max(0.25, Math.round(x * 4) / 4);
    const ent = Math.floor(r);
    const f = r - ent;
    return f ? (ent ? ent + ' ' : '') + FRAC[f] : String(ent);
  };
  const minutos = (m) => (m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''));
  const reloj = (s) => {
    s = Math.max(0, Math.round(s));
    const h = Math.floor(s / 3600);
    const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, '0');
    const ss = String(s % 60).padStart(2, '0');
    return (h ? h + ':' : '') + mm + ':' + ss;
  };
  const lista = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]);
  const deVariante = (x, v) => !x.variantes || !v || x.variantes.includes(v);
  const textoPaso = (t, f) => esc(t).replace(/\[([^|\]]+)\|([^\]]+)\]/g, (_, a, k) => f(a, k));
  const claves = (t) => [...t.matchAll(/\[[^|\]]+\|([^\]]+)\]/g)].map((m) => m[1]);

  const I = {
    hoy: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    semana: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
    recetas: '<path d="M5 19.5V5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2 2 2 0 0 0 2 2h12v-4"/><path d="M9 7.5h6"/>',
    compra: '<path d="M3 4h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2"/><circle cx="9.5" cy="19.5" r="1.2"/><circle cx="17" cy="19.5" r="1.2"/>',
    volver: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    buscar: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    izquierda: '<path d="M15 5l-7 7 7 7"/>',
    lapiz: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    cuadrante: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>',
    reloj: '<circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.5l2.5 1.5M9.5 3h5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    menos: '<path d="M5 12h14"/>',
    cubiertos: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.2 1.2-3.5 3.8-3.5 7v3H17"/>',
    bombilla: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    nivel: '<path d="M5 20v-5M12 20V10M19 20V5"/>',
    luna: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    pantalla: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    play: '<path d="M8 5.5v13l10-6.5z"/>',
    pausa: '<path d="M9 5.5v13M15 5.5v13"/>',
    sobras: '<rect x="3.5" y="9" width="17" height="10" rx="2"/><path d="M2.5 9h19M8 9V6.5A1.5 1.5 0 0 1 9.5 5h5A1.5 1.5 0 0 1 16 6.5V9"/>',
    fuera: '<path d="M4 10h16l-1.2-5H5.2zM5 10v9h14v-9M10 19v-5h4v5"/>',
    libre: '<path d="M5 6h14M5 12h14M5 18h9"/>',
    nevera: '<rect x="5.5" y="2.5" width="13" height="19" rx="2.5"/><path d="M5.5 10h13M9 6v1.5M9 13.5v3"/>',
    alimento: '<path d="M12 7.5c-1.5-1.2-4.5-1.5-6 1-1.6 2.7-.5 7.5 2 10 1.3 1.3 2.6 1.3 4 .5 1.4.8 2.7.8 4-.5 2.5-2.5 3.6-7.3 2-10-1.5-2.5-4.5-2.2-6-1z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
  };
  const ic = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  // ---------- Recetas
  const R = Object.fromEntries(D.recetas.map((r) => [r.slug, r]));
  const FASES = { dia_antes: 'El día antes', previa: 'Previa', preparacion: 'Preparación', al_servir: 'Al servir' };
  const ORDEN_FASES = Object.keys(FASES);
  const ETIQUETAS = { consejo: 'Consejo', variante: 'Variante', se_conserva: 'Se conserva', para_servir: 'Para servir', truco: 'Truco' };
  const DIFICULTAD = { facil: 'Fácil', media: 'Media', dificil: 'Difícil' };
  const TIPOS = ['carne', 'pescado', 'arroz', 'pasta', 'guisos', 'legumbres', 'verduras', 'sopas-y-cremas', 'ensaladas', 'masas-y-panes', 'pizzas', 'salsas', 'aperitivos', 'postres'];
  const tipoTexto = (t) => t.charAt(0).toUpperCase() + t.slice(1).replace(/-/g, ' ');
  const variante = (r, v) => r.variantes.find((x) => x.slug === v) || r.variantes[0];
  const unidades = (r, n) => (r.rinde ? `${fraccion(n)} ${n > 1 ? r.rinde_plural : r.rinde}` : `${fraccion(n)} ${n > 1 ? 'raciones' : 'ración'}`);

  function cantidad(l, factor) {
    if (l.cantidad == null) return '';
    const q = l.cantidad * factor;
    const u = l.unidad;
    if (u === 'g' || u === 'ml') {
      const v = q >= 100 ? Math.round(q / 10) * 10 : q >= 20 ? Math.round(q / 5) * 5 : Math.round(q);
      return v >= 1000 ? num(v / 1000, 2) + (u === 'g' ? ' kg' : ' l') : v + ' ' + u;
    }
    if (u === 'pizca') {
      const v = Math.max(1, Math.round(q));
      return v + (v > 1 ? ' pizcas' : ' pizca');
    }
    return fraccion(q) + (u ? ' ' + u : '');
  }
  const nombreLinea = (l, factor) => (!l.unidad && l.plural && (l.cantidad ?? 1) * factor > 1 ? l.plural : l.nombre);
  const opciones = (l) => (l.opciones && l.opciones.length ? ', o ' + l.opciones.map((o) => esc(o.nombre || o)).join(', o ') : '');

  function lineas(r, v, factor) {
    return r.ingredientes
      .map((l, i) => ({ ...l, i }))
      .filter((l) => deVariante(l, v))
      .map((l) => {
        const alGusto = l.cantidad == null && l.nota === 'al gusto';
        return { ...l, alGusto, cant: cantidad(l, factor), nom: nombreLinea(l, factor), nota: alGusto ? null : l.nota };
      });
  }
  function pasos(r, v) {
    let n = 0;
    return r.pasos
      .map((p, i) => ({ ...p, i }))
      .filter((p) => deVariante(p, v))
      .sort((a, b) => ORDEN_FASES.indexOf(a.fase) - ORDEN_FASES.indexOf(b.fase) || a.i - b.i)
      .map((p) => ({ ...p, n: ++n }));
  }
  const tiempoTotal = (va) => va.preparacion + va.coccion + va.reposo;

  // ---------- Catálogo
  const CAT = Object.fromEntries(D.catalogo.map((i) => [i.nombre, i]));
  const gramos = (nombre, cant, unidad) => {
    if (unidad === 'g' || unidad === 'ml') return cant;
    const e = CAT[nombre]?.equivalencias.find((x) => x.unidad === unidad || (unidad === 'ud' && x.unidad == null));
    return e ? e.gramos * cant : 0;
  };

  // ---------- Cuadrante de ejemplo (lunes 14 a domingo 20 de diciembre de 2026)
  const PERSONAS = { a: { nombre: 'Álvaro', inicial: 'Á' }, c: { nombre: 'Chon', inicial: 'C' } };
  const YO = 'a';
  const MOMENTOS = [['desayuno', 'Desayuno'], ['almuerzo', 'Almuerzo'], ['comida', 'Comida'], ['merienda', 'Merienda'], ['cena', 'Cena']];
  const NOMBRE_MOMENTO = Object.fromEntries(MOMENTOS);
  const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const HOY = 0;
  const fechaDia = (d) => 14 + d;
  const ambos = { a: 1, c: 1 };
  const PLAN = [
    { dia: 0, momento: 'desayuno', tipo: 'alimento', ingrediente: 'yogur natural', cantidad: 125, unidad: 'g', comensales: { a: 1 } },
    { dia: 0, momento: 'desayuno', tipo: 'alimento', ingrediente: 'pera', cantidad: 1, unidad: 'ud', comensales: { a: 1 } },
    { dia: 0, momento: 'comida', tipo: 'fuera', texto: 'Menú del trabajo', kcal: 750, comensales: { a: 1 } },
    { dia: 0, momento: 'cena', tipo: 'receta', receta: 'gyros-de-pollo', variante: 'horno', cocinadas: 4, comensales: ambos },
    { dia: 1, momento: 'desayuno', tipo: 'alimento', ingrediente: 'yogur griego', cantidad: 125, unidad: 'g', comensales: { a: 1 } },
    { dia: 1, momento: 'comida', tipo: 'receta', receta: 'espaguetis-con-salmon-anchoas-y-cherry', variante: 'ahumado', cocinadas: 2, comensales: ambos },
    { dia: 1, momento: 'cena', tipo: 'receta', receta: 'wellington-de-solomillo-de-cerdo', cocinadas: 6, comensales: ambos },
    { dia: 2, momento: 'comida', tipo: 'sobras', receta: 'gyros-de-pollo', variante: 'horno', comensales: ambos },
    { dia: 2, momento: 'merienda', tipo: 'libre', texto: 'Fruta', kcal: 100, comensales: { a: 1 } },
    { dia: 2, momento: 'cena', tipo: 'sobras', receta: 'wellington-de-solomillo-de-cerdo', comensales: ambos },
    { dia: 3, momento: 'comida', tipo: 'receta', receta: 'salchichas-al-vino-blanco', variante: 'patatas', cocinadas: 4, comensales: ambos },
    { dia: 3, momento: 'cena', tipo: 'receta', receta: 'ramen-de-curry-con-gyozas', variante: 'udon', cocinadas: 2, comensales: ambos },
    { dia: 4, momento: 'comida', tipo: 'sobras', receta: 'salchichas-al-vino-blanco', variante: 'patatas', comensales: ambos },
    { dia: 4, momento: 'cena', tipo: 'receta', receta: 'pizza-con-pesto-mortadela-y-burrata', cocinadas: 1, comensales: { a: 0.5, c: 0.5 } },
    { dia: 5, momento: 'comida', tipo: 'fuera', texto: 'Comida en casa de mis padres', comensales: ambos },
    { dia: 5, momento: 'cena', tipo: 'libre', texto: 'Lo que haya', comensales: ambos },
    { dia: 6, momento: 'comida', tipo: 'receta', receta: 'carrilladas-al-vino-tinto', variante: 'expres', cocinadas: 4, comensales: ambos },
    { dia: 6, momento: 'merienda', tipo: 'receta', receta: 'tarta-de-queso', cocinadas: 10, comensales: ambos },
    { dia: 6, momento: 'cena', tipo: 'receta', receta: 'noodles-de-gambas', cocinadas: 4, comensales: ambos },
  ];

  const mio = (c) => c.comensales[YO] != null;
  function macrosDe(c) {
    const n = c.comensales[YO] || 0;
    if (c.tipo === 'receta' || c.tipo === 'sobras') {
      const r = R[c.receta];
      const m = r.macros[variante(r, c.variante).slug];
      return { kcal: m.kcal * n, p: m.proteinas * n, h: m.hidratos * n, g: m.grasas * n, completo: true };
    }
    if (c.tipo === 'alimento') {
      const i = CAT[c.ingrediente];
      const f = gramos(c.ingrediente, c.cantidad, c.unidad) / 100;
      return { kcal: i.kcal * f, p: i.proteinas * f, h: i.hidratos * f, g: i.grasas * f, completo: true };
    }
    return { kcal: c.kcal || 0, p: 0, h: 0, g: 0, completo: false, sinKcal: !c.kcal };
  }
  function sumar(cosas) {
    const t = { kcal: 0, p: 0, h: 0, g: 0, incompletos: [] };
    for (const c of cosas) {
      const m = macrosDe(c);
      t.kcal += m.kcal; t.p += m.p; t.h += m.h; t.g += m.g;
      if (!m.completo) t.incompletos.push(c);
    }
    return t;
  }
  function sobrasPendientes() {
    const out = [];
    for (const c of PLAN.filter((x) => x.tipo === 'receta')) {
      const comidas = PLAN.filter((x) => x.receta === c.receta && (x === c || (x.tipo === 'sobras' && x.dia > c.dia)));
      const usadas = comidas.reduce((s, x) => s + Object.values(x.comensales).reduce((a, b) => a + b, 0), 0);
      const quedan = c.cocinadas - usadas;
      if (quedan > 0) out.push({ ...c, quedan });
    }
    return out;
  }
  const quedanDe = (c) => sobrasPendientes().find((s) => s === c || (s.receta === c.receta && s.dia === c.dia))?.quedan || 0;
  function destinoSobras(c) {
    const s = PLAN.find((x) => x.tipo === 'sobras' && x.receta === c.receta && x.dia > c.dia);
    return s ? `la ${NOMBRE_MOMENTO[s.momento].toLowerCase()} del ${DIAS[s.dia].toLowerCase()}` : null;
  }

  // ---------- Estado de la interfaz
  const est = {
    recetas: { texto: '', tipo: null },
    receta: {}, // slug → { variante, raciones, ings: Set }
    cocina: null, // { slug, variante, raciones, paso, relojes: [] }
    ingredientes: { texto: '' },
    nevera: ['contramuslos de pollo', 'yogur griego', 'pepino', 'ajo', 'eneldo', 'limón', 'pimienta negra', 'tortillas de trigo', 'tomate', 'cebolla roja', 'lechuga', 'queso feta', 'huevos'],
    neveraTexto: '',
    lista: 'semana',
    generar: { dias: [4, 5, 6], tengo: new Set() },
  };
  function estadoReceta(slug, v, raciones) {
    const r = R[slug];
    if (!est.receta[slug]) est.receta[slug] = { variante: r.variantes[0].slug, raciones: r.variantes[0].raciones, ings: new Set() };
    const e = est.receta[slug];
    if (v) { e.variante = variante(r, v).slug; e.raciones = variante(r, v).raciones; }
    if (raciones) e.raciones = raciones;
    return e;
  }

  // ---------- Piezas comunes
  const avatares = (c) => `<span class="comensales" aria-label="Para ${esc(lista(Object.keys(c.comensales).map((k) => PERSONAS[k].nombre)))}">${Object.keys(c.comensales).map((k) => `<span class="avatar ${k}" aria-hidden="true">${PERSONAS[k].inicial}</span>`).join('')}</span>`;
  const nav = (activa) => `
    <nav class="nav" aria-label="Secciones"><ul>
      ${[['hoy', 'Hoy'], ['semana', 'Semana'], ['recetas', 'Recetas'], ['compra', 'Compra']].map(([id, t]) => `<li><a href="#${id}"${id === activa ? ' aria-current="page"' : ''}><span class="pildora">${ic(id)}</span>${t}</a></li>`).join('')}
    </ul></nav>`;

  function describirCosa(c) {
    if (c.tipo === 'receta' || c.tipo === 'sobras') {
      const r = R[c.receta];
      const va = variante(r, c.variante);
      const n = c.comensales[YO];
      const partes = [];
      if (r.variantes.length > 1) partes.push(va.nombre);
      partes.push(unidades(r, n));
      if (c.tipo === 'receta' && c.cocinadas) {
        const quedan = quedanDe(c);
        const destino = destinoSobras(c);
        if (quedan > 0) partes.push(`sobran ${fraccion(quedan)} sin colocar`);
        else if (destino) partes.push(`sobras para ${destino}`);
      }
      return { icono: c.tipo === 'sobras' ? 'sobras' : null, t1: (c.tipo === 'sobras' ? 'Sobras de ' + r.titulo.charAt(0).toLowerCase() + r.titulo.slice(1) : r.titulo), t2: partes.join(' · '), receta: c.receta, variante: va.slug, raciones: c.tipo === 'receta' ? c.cocinadas : null };
    }
    if (c.tipo === 'alimento') {
      const i = CAT[c.ingrediente];
      const cant = c.unidad === 'ud' ? (c.cantidad > 1 ? `${c.cantidad}` : '1') : `${c.cantidad} ${c.unidad}`;
      const nombre = c.unidad === 'ud' && c.cantidad > 1 && i.plural ? i.plural : c.ingrediente;
      return { t1: nombre.charAt(0).toUpperCase() + nombre.slice(1), t2: cant + (c.unidad === 'ud' ? (c.cantidad > 1 ? ' unidades' : ' unidad') : '') };
    }
    if (c.tipo === 'fuera') return { t1: c.texto, t2: 'Fuera de casa' + (c.kcal ? ` · ≈ ${num(c.kcal)} kcal` : '') };
    return { t1: c.texto, t2: c.kcal ? `≈ ${num(c.kcal)} kcal` : 'Sin macros' };
  }

  function cosaHTML(c) {
    const d = describirCosa(c);
    const dentro = `<span class="texto"><span class="t1">${esc(d.t1)}</span><span class="t2" style="display:block">${esc(d.t2)}</span></span>${avatares(c)}`;
    return d.receta
      ? `<button class="cosa" data-accion="abrir-receta" data-slug="${d.receta}" data-variante="${d.variante}"${d.raciones ? ` data-raciones="${d.raciones}"` : ''}>${dentro}</button>`
      : `<div class="cosa">${dentro}</div>`;
  }

  function momentosHTML(cosasDia, conVacios) {
    return MOMENTOS.map(([id, nombre]) => {
      const cosas = cosasDia.filter((c) => c.momento === id);
      if (!cosas.length) return conVacios ? `<div class="momento vacio"><h3>${nombre}</h3><button class="anadir">${ic('mas')}Añadir</button></div>` : '';
      return `<div class="momento"><h3>${nombre}</h3><div class="cosas">${cosas.map(cosaHTML).join('')}</div></div>`;
    }).join('');
  }

  // ---------- Hoy
  function pantallaHoy() {
    const deHoy = PLAN.filter((c) => c.dia === HOY && mio(c));
    const t = sumar(deHoy);
    const kcalMacros = t.p * 4 + t.h * 4 + t.g * 9 || 1;

    const preparar = [];
    for (const c of PLAN.filter((x) => x.dia === HOY && x.tipo === 'receta' && mio(x))) {
      const r = R[c.receta];
      const ps = pasos(r, variante(r, c.variante).slug).filter((p) => p.fase === 'previa');
      if (ps.length) {
        const espera = Math.max(...ps.map((p) => p.temporizador || 0));
        preparar.push({ icono: 'reloj', t1: `${r.titulo}, para la ${NOMBRE_MOMENTO[c.momento].toLowerCase()}`, t2: `Previa: ${ps.length} ${ps.length > 1 ? 'pasos' : 'paso'}${espera ? `, con ${minutos(espera / 60)} de espera` : ''}`, c, fase: 'previa' });
      }
    }
    for (const c of PLAN.filter((x) => x.dia === HOY + 1 && x.tipo === 'receta' && mio(x))) {
      const r = R[c.receta];
      const ps = pasos(r, variante(r, c.variante).slug).filter((p) => p.fase === 'dia_antes');
      if (ps.length) {
        const esperas = ps.reduce((s, p) => s + (p.temporizador || 0), 0);
        preparar.push({ icono: 'luna', t1: `${r.titulo}, para mañana`, t2: `El día antes: ${ps.length} pasos${esperas ? `, con unas ${minutos(Math.round(esperas / 1800) * 30)} de esperas` : ''}`, c, fase: 'dia_antes' });
      }
    }

    return `
      <div class="pantalla">
        <header class="barra"><span class="hueco"></span><button class="icono" aria-label="Tu cuenta"><span class="avatar a grande">Á</span></button></header>
        <div class="cabecera"><h1>Hoy</h1><p>Lunes, 14 de diciembre</p></div>
        <main class="contenido">
          ${preparar.length ? `
          <section class="seccion preparar" aria-labelledby="t-preparar">
            <div class="seccion-cab"><h2 id="t-preparar">Para preparar</h2></div>
            <div class="tarjeta">
              ${preparar.map((p) => `
                <div class="fila">
                  <span class="marca">${ic(p.icono)}</span>
                  <div class="texto"><div class="t1">${esc(p.t1)}</div><div class="t2">${esc(p.t2)}</div>
                    <div class="acciones"><button class="boton tonal" data-accion="cocinar" data-slug="${p.c.receta}" data-variante="${p.c.variante || ''}" data-raciones="${p.c.cocinadas}" data-fase="${p.fase}">${ic('play')}Empezar</button></div>
                  </div>
                </div>`).join('')}
            </div>
          </section>` : ''}

          <section class="seccion" aria-labelledby="t-comidas">
            <div class="seccion-cab"><h2 id="t-comidas">Comidas</h2><a href="#semana">Ver la semana</a></div>
            <div class="tarjeta">${momentosHTML(deHoy, true)}</div>
          </section>

          <section class="seccion" aria-labelledby="t-comido">
            <div class="seccion-cab"><h2 id="t-comido">Lo comido hoy</h2><a href="#comido">Resumen</a></div>
            <div class="tarjeta comido">
              <div class="total"><strong>≈ ${num(t.kcal)} kcal</strong><span class="suave">aproximado</span></div>
              <div class="reparto" aria-hidden="true">
                <span class="r-p" style="width:${(t.p * 4 / kcalMacros) * 100}%"></span><span class="r-h" style="width:${(t.h * 4 / kcalMacros) * 100}%"></span><span class="r-g" style="width:${(t.g * 9 / kcalMacros) * 100}%"></span>
              </div>
              <div class="leyenda">
                <span><i class="r-p"></i>Proteínas<b>${num(t.p)} g</b></span>
                <span><i class="r-h"></i>Hidratos<b>${num(t.h)} g</b></span>
                <span><i class="r-g"></i>Grasas<b>${num(t.g)} g</b></span>
              </div>
              ${t.incompletos.length ? `<p class="aviso">${esc(lista(t.incompletos.map((c) => c.texto)))} solo cuenta${t.incompletos.length > 1 ? 'n' : ''} con sus kcal.</p>` : ''}
            </div>
          </section>
          <p class="nota-ejemplo">Recetas y macros reales; el cuadrante es de ejemplo.</p>
        </main>
      </div>
      ${nav('hoy')}`;
  }

  // ---------- Semana
  function pantallaSemana() {
    const pendientes = sobrasPendientes().filter((s) => s.dia <= HOY + 1);
    return `
      <div class="pantalla">
        <header class="barra"><h1 class="titulo">Semana</h1><a class="boton texto" href="#compra-generar">${ic('compra')}Hacer la lista</a></header>
        <div class="selector-semana">
          <button class="icono" aria-label="Semana anterior">${ic('izquierda')}</button>
          <strong>14 – 20 de diciembre</strong>
          <button class="icono" aria-label="Semana siguiente">${ic('chevron')}</button>
        </div>
        ${pendientes.length ? `<div class="sobras" role="status">${ic('sobras')}<p><b>Sobras sin colocar</b>${esc(lista(pendientes.map((s) => `${fraccion(s.quedan)} ${s.quedan > 1 ? 'raciones' : 'ración'} de ${R[s.receta].titulo.charAt(0).toLowerCase() + R[s.receta].titulo.slice(1)}, del ${DIAS[s.dia].toLowerCase()}`)))}</p><button class="boton" style="min-height:40px;padding:0 16px;font-size:14px">Colocar</button></div>` : ''}
        <main>
          ${DIAS.map((nombre, d) => {
            const cosas = PLAN.filter((c) => c.dia === d && mio(c));
            const t = sumar(cosas);
            const vacios = MOMENTOS.filter(([id]) => !cosas.some((c) => c.momento === id));
            return `
              <section class="dia" aria-labelledby="dia-${d}">
                <div class="dia-cab"><h2 id="dia-${d}">${nombre} ${fechaDia(d)}${d === HOY ? '<span class="hoy">Hoy</span>' : ''}</h2><span class="num">${t.kcal ? '≈ ' + num(t.kcal) + ' kcal' : ''}</span></div>
                <div class="tarjeta">
                  ${momentosHTML(cosas, false)}
                  ${vacios.length ? `<div class="huecos"${cosas.length ? ' style="border-top:1px solid var(--linea)"' : ''}>${vacios.map(([, n]) => `<button aria-label="Añadir ${n.toLowerCase()} el ${nombre.toLowerCase()}">${ic('mas')}${n}</button>`).join('')}</div>` : ''}
                </div>
              </section>`;
          }).join('')}
          <p class="nota-ejemplo" style="margin:28px 20px 0">Recetas y macros reales; el cuadrante es de ejemplo. Ves lo tuyo y lo compartido; lo que es solo de Chon no sale aquí.</p>
        </main>
      </div>
      ${nav('semana')}`;
  }

  // ---------- Recetario
  function recetasFiltradas() {
    const q = est.recetas.texto.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return D.recetas.filter((r) => (!est.recetas.tipo || r.tipos.includes(est.recetas.tipo))
      && (!q || norm(r.titulo).includes(q) || r.ingredientes.some((l) => norm(l.ingrediente || l.nombre).includes(q))));
  }
  function listaRecetasHTML() {
    const rs = recetasFiltradas();
    if (!rs.length) return `<p class="vacio-lista">Ninguna receta con «${esc(est.recetas.texto)}»${est.recetas.tipo ? ' en ' + tipoTexto(est.recetas.tipo).toLowerCase() : ''}.</p>`;
    return `<div class="tarjeta lista-recetas">${rs.map((r) => {
      const va = r.variantes[0];
      const m = r.macros[va.slug];
      const extra = r.variantes.length > 1 ? ` · ${r.variantes.length} formas` : '';
      return `<button class="fila" data-accion="abrir-receta" data-slug="${r.slug}">
        <span class="inicial" aria-hidden="true">${esc(r.titulo.charAt(0))}</span>
        <span class="texto"><span class="t1" style="display:block">${esc(r.titulo)}</span><span class="t2" style="display:block">${minutos(tiempoTotal(va))} · ${num(m.kcal)} kcal por ${r.rinde || 'ración'}${extra}</span></span>
        ${ic('chevron', 'i chevron')}
      </button>`;
    }).join('')}</div>`;
  }
  function pantallaRecetas() {
    const presentes = TIPOS.filter((t) => D.recetas.some((r) => r.tipos.includes(t)));
    return `
      <div class="pantalla">
        ${cabeceraRecetario('recetas')}
        <main class="contenido">
          <label class="buscador" style="margin-top:16px">${ic('buscar')}<span class="sr">Buscar</span><input type="search" id="buscar" placeholder="Buscar por nombre o ingrediente" value="${esc(est.recetas.texto)}" autocomplete="off"></label>
          <a class="atajo" href="#nevera">${ic('nevera')}Con lo que tengo en la nevera${ic('chevron', 'i chevron')}</a>
          <div class="chips" role="group" aria-label="Tipo">
            <button class="chip" data-accion="tipo" data-valor="" aria-pressed="${!est.recetas.tipo}">Todas</button>
            ${presentes.map((t) => `<button class="chip" data-accion="tipo" data-valor="${t}" aria-pressed="${est.recetas.tipo === t}">${tipoTexto(t)}</button>`).join('')}
          </div>
          <div id="lista-recetas" class="seccion" style="margin-top:12px">${listaRecetasHTML()}</div>
        </main>
      </div>
      ${nav('recetas')}`;
  }

  // ---------- Receta
  function pantallaReceta(slug) {
    const r = R[slug];
    if (!r) return pantallaRecetas();
    const e = estadoReceta(slug);
    const va = variante(r, e.variante);
    const factor = e.raciones / va.raciones;
    const m = r.macros[va.slug];
    const ls = lineas(r, va.slug, factor);
    const grupos = [];
    for (const l of ls) {
      const g = l.grupo || '';
      let x = grupos.find((y) => y.g === g);
      if (!x) grupos.push((x = { g, ls: [] }));
      x.ls.push(l);
    }
    const ps = pasos(r, va.slug);
    const notas = r.notas.filter((n) => deVariante(n, va.slug));
    const porcion = r.rinde && r.porciones ? Math.round(m.kcal / r.porciones) : null;
    return `
      <div class="pantalla sin-nav receta">
        <header class="barra">
          <a class="icono" href="#recetas" aria-label="Volver a las recetas">${ic('volver')}</a><span class="hueco"></span>
          <button class="icono" aria-label="Añadir al cuadrante">${ic('cuadrante')}</button>
          <button class="icono" aria-label="Retocar la receta">${ic('lapiz')}</button>
        </header>
        <div class="foto" aria-hidden="true">${ic('cubiertos')}</div>
        <main class="contenido">
          <h1>${esc(r.titulo)}</h1>
          <p class="descripcion">${esc(r.descripcion)}</p>
          <div class="chips">
            <span class="chip">${ic('reloj')}${minutos(tiempoTotal(va))}</span>
            <span class="chip">${ic('nivel')}${DIFICULTAD[va.dificultad]}</span>
            ${r.tipos.map((t) => `<span class="chip">${tipoTexto(t)}</span>`).join('')}
          </div>
          ${r.variantes.length > 1 ? `<div class="segmentado" role="group" aria-label="Cómo hacerla">${r.variantes.map((x) => `<button data-accion="variante" data-slug="${slug}" data-valor="${x.slug}" aria-pressed="${x.slug === va.slug}">${esc(x.nombre)}</button>`).join('')}</div>` : ''}
          <div class="tarjeta raciones-tarjeta">
            <div><h2>${r.rinde ? (e.raciones > 1 ? tipoTexto(r.rinde_plural) : tipoTexto(r.rinde)) : 'Raciones'}</h2>${r.rinde && r.porciones ? `<p>En ${r.porciones} porciones</p>` : `<p>${minutos(va.preparacion)} de preparación, ${minutos(va.coccion)} de cocción${va.reposo ? ' y ' + minutos(va.reposo) + ' de reposo' : ''}</p>`}</div>
            <div class="stepper">
              <button data-accion="menos" data-slug="${slug}" aria-label="Una menos"${e.raciones <= 1 ? ' disabled' : ''}>${ic('menos')}</button>
              <strong aria-live="polite">${e.raciones}</strong>
              <button data-accion="mas" data-slug="${slug}" aria-label="Una más">${ic('mas')}</button>
            </div>
          </div>
          <div class="tarjeta nutri">
            <div class="nutri-cab"><h2>Información nutricional</h2><span>por ${r.rinde || 'ración'}, aprox.</span></div>
            <ul>
              <li><strong>${num(m.kcal)}</strong><span>kcal</span></li>
              <li><strong>${num(m.proteinas)} g</strong><span>proteínas</span></li>
              <li><strong>${num(m.hidratos)} g</strong><span>hidratos</span></li>
              <li><strong>${num(m.grasas)} g</strong><span>grasas</span></li>
            </ul>
            ${porcion ? `<p class="porcion">≈ ${porcion} kcal cada porción</p>` : ''}
          </div>

          <section class="bloque">
            <h2>Ingredientes</h2>
            ${grupos.map((g) => `${g.g ? `<h3 class="grupo">${esc(g.g)}</h3>` : ''}<ul>${g.ls.map((l) => `
              <li><button class="ing" data-accion="ing" data-slug="${slug}" data-valor="${l.i}" aria-pressed="${e.ings.has(l.i)}">
                <span class="circulo">${ic('check')}</span>
                <span class="texto-ing">${l.alGusto ? '' : `<b>${l.cant}</b> `}${esc(l.nom)}${opciones(l)}${l.alGusto ? ' <em>al gusto</em>' : ''}${l.nota ? ` <em>(${esc(l.nota)})</em>` : ''}${l.opcional ? ' <em>(opcional)</em>' : ''}</span>
              </button></li>`).join('')}</ul>`).join('')}
          </section>

          <section class="bloque">
            <h2>Pasos</h2>
            ${ORDEN_FASES.filter((f) => ps.some((p) => p.fase === f)).map((f) => `
              <h3 class="fase">${FASES[f]}</h3>
              <ol>${ps.filter((p) => p.fase === f).map((p) => `
                <li class="paso"><span class="bola" aria-hidden="true">${p.n}</span>
                  <div><p><span class="sr">Paso ${p.n}. </span>${textoPaso(p.texto, (t) => `<span class="mencion">${t}</span>`)}</p>
                    ${p.consejo ? `<p class="consejo">${esc(p.consejo.etiqueta)}: ${esc(p.consejo.texto)}</p>` : ''}
                    ${p.temporizador ? `<span class="tempo">${ic('reloj')}${minutos(Math.round(p.temporizador / 60))}</span>` : ''}
                  </div></li>`).join('')}
              </ol>`).join('')}
          </section>

          ${notas.length ? `<section class="bloque"><h2>Notas</h2>${notas.map((n) => `<div class="nota">${ic('bombilla')}<div><b>${ETIQUETAS[n.etiqueta]}</b><p>${esc(n.texto)}</p></div></div>`).join('')}</section>` : ''}
          <div class="etiquetas">${r.etiquetas.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
        </main>
      </div>
      <div class="pie"><div><button class="boton grande" data-accion="cocinar" data-slug="${slug}">Empezar a cocinar</button></div></div>`;
  }

  // ---------- Modo cocina
  function pantallaCocina(slug) {
    const r = R[slug];
    const k = est.cocina;
    if (!r || !k || k.slug !== slug) {
      const e = estadoReceta(slug);
      est.cocina = { slug, variante: e.variante, raciones: e.raciones, paso: 0, relojes: [] };
    }
    const c = est.cocina;
    const va = variante(r, c.variante);
    const factor = c.raciones / va.raciones;
    const ps = pasos(r, va.slug);
    const p = ps[c.paso];
    const ls = lineas(r, va.slug, factor);
    const vistas = new Set();
    const enEste = claves(p.texto).filter((x) => !vistas.has(x) && vistas.add(x)).map((x) => ls.find((l) => l.clave === x)).filter(Boolean);
    const reloj = c.relojes.find((x) => x.paso === p.i);
    const ultimo = c.paso === ps.length - 1;
    return `
      <div class="cocina">
        <header class="barra">
          <a class="icono" href="#receta-${slug}" aria-label="Salir del modo cocina">${ic('cerrar')}</a>
          <span class="titulo">${esc(r.titulo)}</span>
          <span class="encendida">${ic('pantalla')}Pantalla encendida</span>
        </header>
        <div class="progreso" aria-hidden="true">${ps.map((x, j) => `<span class="${j < c.paso ? 'hecho' : j === c.paso ? 'actual' : ''}"></span>`).join('')}</div>
        <div class="donde"><span>${FASES[p.fase]}${r.variantes.length > 1 ? ' · ' + esc(va.nombre) : ''}</span><span>Paso ${p.n} de ${ps.length}</span></div>
        <div class="relojes" id="relojes">${relojesHTML()}</div>
        <main class="paso-grande">
          <p>${textoPaso(p.texto, (t) => `<span class="mencion">${t}</span>`)}</p>
          ${p.consejo ? `<p class="consejo">${esc(p.consejo.etiqueta)}: ${esc(p.consejo.texto)}</p>` : ''}
          ${p.temporizador && !reloj ? `<button class="boton tonal grande iniciar" data-accion="reloj" data-valor="${p.i}">${ic('reloj')}Temporizador de ${minutos(Math.round(p.temporizador / 60))}</button>` : ''}
          ${enEste.length ? `<section class="en-este"><h2>En este paso, para ${unidades(r, c.raciones)}</h2><ul>${enEste.map((l) => `<li><b>${l.alGusto ? '' : esc(l.cant)}</b><span>${esc(l.nom)}${l.alGusto ? ' <span class="suave">al gusto</span>' : ''}</span></li>`).join('')}</ul></section>` : ''}
        </main>
        <div class="mandos">
          <button class="boton tonal" data-accion="anterior"${c.paso === 0 ? ' disabled' : ''}>Anterior</button>
          ${ultimo ? `<a class="boton" href="#receta-${slug}">Terminar</a>` : `<button class="boton" data-accion="siguiente">Siguiente</button>`}
        </div>
      </div>`;
  }
  function relojesHTML() {
    const c = est.cocina;
    if (!c) return '';
    const r = R[c.slug];
    const ps = pasos(r, variante(r, c.variante).slug);
    return c.relojes.map((x) => {
      const p = ps.find((y) => y.i === x.paso);
      const quedan = x.corriendo ? (x.fin - Date.now()) / 1000 : x.restante;
      const listo = quedan <= 0;
      const que = p.texto.replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1').split(/[,.]/)[0];
      return `<div class="reloj-activo${listo ? ' listo' : ''}" role="timer"><p>Paso ${p.n}: ${esc(que)}</p><strong>${listo ? '¡Listo!' : reloj(quedan)}</strong>
        <button data-accion="${listo ? 'quitar-reloj' : x.corriendo ? 'pausar' : 'seguir'}" data-valor="${x.paso}" aria-label="${listo ? 'Quitar' : x.corriendo ? 'Pausar' : 'Seguir'}">${ic(listo ? 'cerrar' : x.corriendo ? 'pausa' : 'play')}</button></div>`;
    }).join('');
  }

  // ---------- Recetario: cabecera común y pestañas
  const normal = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const slugIng = (n) => normal(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const ING_SLUG = Object.fromEntries(D.catalogo.map((i) => [slugIng(i.nombre), i.nombre]));
  const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const minus = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const cabeceraRecetario = (activa) => `
    <div class="cabecera" style="padding-top:20px"><h1>Recetario</h1></div>
    <nav class="pestanas" aria-label="Recetario">
      <a href="#recetas"${activa === 'recetas' ? ' aria-current="page"' : ''}>Recetas</a>
      <a href="#ingredientes"${activa === 'ingredientes' ? ' aria-current="page"' : ''}>Ingredientes</a>
    </nav>`;

  // ---------- Ingredientes
  const dondeSeCompra = (i) => (i.tienda ? i.tienda + (i.pasillo ? ' · ' + i.pasillo : '') : 'Sin tienda');
  function listaIngredientesHTML() {
    const texto = est.ingredientes.texto.trim();
    const q = normal(texto);
    const is = D.catalogo.filter((i) => !q || normal(i.nombre).includes(q));
    if (!is.length) return `<div class="vacio-lista"><p>Ningún ingrediente con «${esc(texto)}».</p><button class="boton tonal" style="margin-top:14px">${ic('mas')}Dar de alta «${esc(texto)}»</button></div>`;
    return `
      <div class="seccion-cab"><h2>${is.length} ${is.length > 1 ? 'ingredientes' : 'ingrediente'}</h2><span class="suave" style="font-size:14px">kcal por 100 g</span></div>
      <div class="tarjeta">${is.map((i) => `
        <a class="fila" href="#ingrediente-${slugIng(i.nombre)}">
          <span class="texto"><span class="t1" style="display:block">${esc(mayus(i.nombre))}</span><span class="t2" style="display:block">${esc(dondeSeCompra(i))}</span></span>
          <span class="final num">${num(i.kcal)}</span>${ic('chevron', 'i chevron')}
        </a>`).join('')}</div>`;
  }
  function pantallaIngredientes() {
    return `
      <div class="pantalla">
        ${cabeceraRecetario('ingredientes')}
        <main class="contenido">
          <label class="buscador" style="margin-top:16px">${ic('buscar')}<span class="sr">Buscar ingrediente</span><input type="search" id="buscar-ing" placeholder="Buscar ingrediente" value="${esc(est.ingredientes.texto)}" autocomplete="off"></label>
          <div id="lista-ingredientes" class="seccion" style="margin-top:20px">${listaIngredientesHTML()}</div>
        </main>
      </div>
      ${nav('recetas')}`;
  }
  function pantallaIngrediente(slug) {
    const i = CAT[ING_SLUG[slug]];
    if (!i) return pantallaIngredientes();
    const usos = D.recetas.filter((r) => r.ingredientes.some((l) => l.ingrediente === i.nombre));
    const equiv = i.equivalencias.map((e) => `<div class="fila"><span class="texto">1 ${e.unidad === 'ud' ? 'unidad' : esc(e.unidad)}</span><span class="final num">≈ ${num(e.gramos, 1)} g</span></div>`).join('');
    return `
      <div class="pantalla sin-nav">
        <header class="barra"><a class="icono" href="#ingredientes" aria-label="Volver a los ingredientes">${ic('volver')}</a><h1 class="titulo">${esc(mayus(i.nombre))}</h1><button class="icono" aria-label="Retocar el ingrediente">${ic('lapiz')}</button></header>
        <main class="contenido">
          <div class="tarjeta nutri" style="margin-top:4px">
            <div class="nutri-cab"><h2>Por 100 g</h2><span>aproximado</span></div>
            <ul>
              <li><strong>${num(i.kcal)}</strong><span>kcal</span></li>
              <li><strong>${num(i.proteinas, 1)} g</strong><span>proteínas</span></li>
              <li><strong>${num(i.hidratos, 1)} g</strong><span>hidratos</span></li>
              <li><strong>${num(i.grasas, 1)} g</strong><span>grasas</span></li>
            </ul>
            ${i.fuente_detalle ? `<p class="porcion">Fuente: ${esc(i.fuente_detalle)}</p>` : ''}
          </div>
          <section class="seccion"><div class="seccion-cab"><h2>Dónde se compra</h2></div>
            <div class="tarjeta"><button class="fila"><span class="texto"><span class="t1" style="display:block">${esc(i.tienda || 'Sin tienda')}</span><span class="t2" style="display:block">${esc(i.pasillo || 'Sin pasillo')}</span></span>${ic('chevron', 'i chevron')}</button></div>
          </section>
          ${equiv ? `<section class="seccion"><div class="seccion-cab"><h2>Equivalencias</h2></div><div class="tarjeta">${equiv}</div></section>` : ''}
          <section class="seccion"><div class="seccion-cab"><h2>En recetas</h2><span class="suave num" style="font-size:14px">${usos.length}</span></div>
            ${usos.length ? `<div class="tarjeta">${usos.map((r) => `<button class="fila" data-accion="abrir-receta" data-slug="${r.slug}"><span class="texto t1">${esc(r.titulo)}</span>${ic('chevron', 'i chevron')}</button>`).join('')}</div>` : '<p class="suave" style="padding:0 4px">Todavía no sale en ninguna receta.</p>'}
          </section>
          ${i.basico ? '<p class="nota-ejemplo">Se da por hecho: no cuenta al buscar por lo que hay en la nevera ni entra en la lista de la compra.</p>' : ''}
        </main>
      </div>`;
  }

  // ---------- Con lo que tengo
  const necesario = (l) => !l.opcional && l.cantidad != null && !CAT[l.ingrediente]?.basico;
  function faltan(r) {
    const tengo = new Set(est.nevera);
    let mejor = null;
    for (const va of r.variantes) {
      const nombres = [...new Set(r.ingredientes.filter((l) => deVariante(l, va.slug) && necesario(l)).map((l) => l.ingrediente))];
      const f = nombres.filter((n) => !tengo.has(n));
      if (!mejor || f.length < mejor.f.length) mejor = { f, usa: nombres.length - f.length, va };
    }
    return mejor;
  }
  function sugerenciasNeveraHTML() {
    const q = normal(est.neveraTexto.trim());
    if (!q) return '';
    const is = D.catalogo.filter((i) => !i.basico && !est.nevera.includes(i.nombre) && normal(i.nombre).includes(q)).slice(0, 5);
    if (!is.length) return `<p class="suave" style="padding:12px 4px 0;font-size:14px">Ningún ingrediente con «${esc(est.neveraTexto.trim())}».</p>`;
    return `<div class="tarjeta" style="margin-top:8px">${is.map((i) => `<button class="fila" data-accion="nevera-anadir" data-valor="${esc(i.nombre)}"><span class="texto">${esc(mayus(i.nombre))}</span>${ic('mas', 'i chevron')}</button>`).join('')}</div>`;
  }
  function pantallaNevera() {
    const res = D.recetas.map((r) => ({ r, ...faltan(r) })).filter((x) => x.usa > 0).sort((a, b) => a.f.length - b.f.length || b.usa - a.usa);
    return `
      <div class="pantalla sin-nav">
        <header class="barra"><a class="icono" href="#recetas" aria-label="Volver a las recetas">${ic('volver')}</a><h1 class="titulo">Con lo que tengo</h1></header>
        <main class="contenido">
          <form class="buscador" data-form="nevera">${ic('mas')}<label class="sr" for="nevera-buscar">Añadir lo que tienes</label><input type="search" id="nevera-buscar" placeholder="¿Qué hay en la nevera?" value="${esc(est.neveraTexto)}" autocomplete="off" enterkeyhint="done"></form>
          <div id="nevera-sug">${sugerenciasNeveraHTML()}</div>
          ${est.nevera.length ? `<ul class="chips envuelta" aria-label="Lo que tienes">${est.nevera.map((n) => `<li><button class="chip" aria-pressed="true" data-accion="nevera-quitar" data-valor="${esc(n)}" aria-label="Quitar ${esc(n)}">${esc(mayus(n))}${ic('cerrar')}</button></li>`).join('')}</ul>` : ''}
          <p class="suave" style="margin:10px 4px 0;font-size:13px">Sal, aceite de oliva y agua se dan por hechos.</p>
          <section class="seccion">
            <div class="seccion-cab"><h2>Puedes hacer</h2></div>
            ${res.length ? `<div class="tarjeta">${res.map((x) => `
              <button class="fila" data-accion="abrir-receta" data-slug="${x.r.slug}" data-variante="${x.va.slug}">
                <span class="texto"><span class="t1" style="display:block">${esc(x.r.titulo)}${x.r.variantes.length > 1 ? `<span class="suave" style="font-weight:400"> · ${esc(minus(x.va.nombre))}</span>` : ''}</span>
                <span class="t2" style="display:block">${x.f.length ? `Te falta${x.f.length > 1 ? 'n' : ''} ${esc(lista(x.f.length > 4 ? [...x.f.slice(0, 3), `${x.f.length - 3} más`] : x.f))}` : '<b class="lo-tienes">Lo tienes todo</b>'}</span></span>
                ${ic('chevron', 'i chevron')}
              </button>`).join('')}</div>` : '<p class="vacio-lista">Añade lo que tienes y te digo qué recetas puedes hacer.</p>'}
          </section>
        </main>
      </div>`;
  }

  // ---------- Lista de la compra
  const ORDEN_TIENDAS = [...D.tiendas, null];
  const redondeo = (v, u) => {
    if (v >= 1000) return num(v / 1000, 2) + (u === 'g' ? ' kg' : ' l');
    return (v >= 250 ? Math.round(v / 10) * 10 : v >= 20 ? Math.round(v / 5) * 5 : Math.round(v)) + ' ' + u;
  };
  function juntar(dias) {
    const m = new Map();
    const anotar = (ing, cant, unidad, de, lin) => {
      const i = CAT[ing];
      if (!i || i.basico || i.se_compra === false) return;
      if (!m.has(ing)) m.set(ing, { ing, u: {}, de: new Set() });
      const x = m.get(ing);
      if (de) x.de.add(de);
      if (lin && !x.lin) x.lin = lin;
      if (cant == null) return;
      let k = unidad || 'ud';
      if (k === 'kg') { k = 'g'; cant *= 1000; }
      if (k === 'l') { k = 'ml'; cant *= 1000; }
      x.u[k] = (x.u[k] || 0) + cant;
    };
    for (const c of PLAN.filter((x) => dias.includes(x.dia))) {
      if (c.tipo === 'receta') {
        const r = R[c.receta];
        const va = variante(r, c.variante);
        const f = c.cocinadas / va.raciones;
        const corto = minus(r.titulo.split(/ (?:con|al|de) /)[0]);
        for (const l of r.ingredientes.filter((y) => deVariante(y, va.slug) && !y.opcional)) anotar(l.ingrediente, l.cantidad == null ? null : l.cantidad * f, l.unidad, corto, l.unidad ? null : { nombre: l.nombre, plural: l.plural });
      } else if (c.tipo === 'alimento') anotar(c.ingrediente, c.cantidad * Object.values(c.comensales).reduce((a, b) => a + b, 0), c.unidad, null);
    }
    return [...m.values()].map((x) => {
      const i = CAT[x.ing];
      const partes = [];
      if (x.u.g) partes.push(redondeo(x.u.g, 'g'));
      if (x.u.ml) partes.push(redondeo(x.u.ml, 'ml'));
      if (x.u.ud) partes.push(fraccion(x.u.ud));
      if (x.u.lata) partes.push(fraccion(x.u.lata) + (x.u.lata > 1 ? ' latas' : ' lata'));
      const soloUd = x.u.ud && partes.length === 1;
      return { ingrediente: x.ing, // «dientes de ajo», «hojas de laurel»: la línea dice en qué se cuenta; si no, el nombre del catálogo.
      nombre: !soloUd ? x.ing : x.lin && x.lin.nombre !== x.ing && x.lin.nombre.endsWith(' ' + x.ing) ? (x.u.ud > 1 ? x.lin.plural || x.lin.nombre : x.lin.nombre) : x.u.ud > 1 && i.plural ? i.plural : x.ing, cant: partes.join(' + '), tienda: i.tienda, pasillo: i.pasillo, orden: i.pasillo_orden ?? 99, de: [...x.de], hecho: null };
    });
  }
  const itemDe = (nombre, cant = '') => {
    const i = D.catalogo.find((x) => normal(x.nombre) === normal(nombre));
    return i ? { ingrediente: i.nombre, nombre: i.nombre, cant, tienda: i.tienda, pasillo: i.pasillo, orden: i.pasillo_orden ?? 99, de: [], hecho: null }
      : { nombre, cant, tienda: null, orden: 99, de: [], hecho: null };
  };
  const LISTAS = [
    { id: 'semana', nombre: 'Semana del 14', comun: true, items: juntar([0, 1, 2, 3]).map((x) => ({ ...x, hecho: ['tomate', 'cebolla roja', 'lechuga'].includes(x.ingrediente) ? 'c' : null })) },
    { id: 'mia', nombre: 'Para mí', comun: false, items: [itemDe('café en grano'), { ...itemDe('yogur griego', '4'), nombre: 'yogures griegos' }] },
  ];
  const listaActual = () => LISTAS.find((l) => l.id === est.lista) || LISTAS[0];

  function filaItem(x, k) {
    const quien = x.hecho && x.hecho !== YO ? `<span class="avatar ${x.hecho}" aria-label="Lo ha cogido ${PERSONAS[x.hecho].nombre}">${PERSONAS[x.hecho].inicial}</span>` : '';
    return `<li><button class="ing" data-accion="item" data-valor="${k}" aria-pressed="${!!x.hecho}">
      <span class="circulo">${ic('check')}</span>
      <span class="texto-ing">${esc(mayus(x.nombre))}${x.de?.length && !x.hecho ? `<span class="para">${esc(lista(x.de))}</span>` : ''}</span>
      ${x.cant ? `<span class="cant-compra num">${esc(x.cant)}</span>` : ''}${quien}
    </button></li>`;
  }
  function pantallaCompra() {
    const L = listaActual();
    const todos = L.items.map((x, k) => ({ x, k }));
    const pendientes = todos.filter(({ x }) => !x.hecho);
    const hechos = todos.filter(({ x }) => x.hecho);
    const grupos = ORDEN_TIENDAS
      .map((t) => ({ t, xs: pendientes.filter(({ x }) => (x.tienda || null) === t).sort((a, b) => a.x.orden - b.x.orden || a.x.nombre.localeCompare(b.x.nombre, 'es')) }))
      .filter((g) => g.xs.length);
    return `
      <div class="pantalla">
        <header class="barra"><span class="hueco"></span><a class="boton texto" href="#compra-generar">${ic('cuadrante')}Desde el cuadrante</a></header>
        <div class="cabecera"><h1>Compra</h1></div>
        <main class="contenido">
          <div class="chips" role="group" aria-label="Listas" style="margin-top:8px">
            ${LISTAS.map((l) => `<button class="chip" data-accion="lista" data-valor="${l.id}" aria-pressed="${l.id === L.id}">${esc(l.nombre)}</button>`).join('')}
            <button class="chip">${ic('mas')}Nueva lista</button>
          </div>
          <p class="estado-lista">${L.comun ? 'Compartida con Chon' : 'Solo tuya'} · ${pendientes.length} por coger</p>
          <form class="buscador" data-form="anadir" style="margin-top:12px">${ic('mas')}<label class="sr" for="anadir-lista">Añadir a la lista</label><input id="anadir-lista" placeholder="Añadir algo" autocomplete="off" enterkeyhint="done"></form>
          ${grupos.map((g) => {
            let pasillo;
            return `<section class="seccion"><div class="seccion-cab"><h2>${esc(g.t || 'Otras cosas')}</h2><span class="suave num" style="font-size:14px">${g.xs.length}</span></div>
              <ul class="tarjeta lista-compra">${g.xs.map(({ x, k }) => {
                const cab = g.t && x.pasillo !== pasillo ? `<li class="pasillo"><h3>${esc(x.pasillo || 'Sin pasillo')}</h3></li>` : '';
                pasillo = x.pasillo;
                return cab + filaItem(x, k);
              }).join('')}</ul></section>`;
          }).join('')}
          ${!pendientes.length ? '<p class="vacio-lista">No queda nada por coger.</p>' : ''}
          ${hechos.length ? `<section class="seccion"><div class="seccion-cab"><h2>En el carro</h2><button data-accion="terminar">Terminar la compra</button></div><ul class="tarjeta lista-compra">${hechos.map(({ x, k }) => filaItem(x, k)).join('')}</ul></section>` : ''}
          <p class="nota-ejemplo">Lista de ejemplo: «Semana del 14» sale del cuadrante de lunes a jueves, con las recetas reales.</p>
        </main>
      </div>
      ${nav('compra')}`;
  }

  function pantallaGenerar() {
    const g = est.generar;
    const items = juntar(g.dias).sort((a, b) => ORDEN_TIENDAS.indexOf(a.tienda || null) - ORDEN_TIENDAS.indexOf(b.tienda || null) || a.orden - b.orden || a.nombre.localeCompare(b.nombre, 'es'));
    const delPlan = PLAN.filter((c) => g.dias.includes(c.dia));
    const nRecetas = delPlan.filter((c) => c.tipo === 'receta').length;
    const nAlimentos = delPlan.filter((c) => c.tipo === 'alimento').length;
    const nSobras = delPlan.filter((c) => c.tipo === 'sobras').length;
    const resumen = [nRecetas && `${nRecetas} ${nRecetas > 1 ? 'recetas' : 'receta'}`, nAlimentos && `${nAlimentos} ${nAlimentos > 1 ? 'alimentos sueltos' : 'alimento suelto'}`].filter(Boolean);
    const anadir = items.filter((x) => !g.tengo.has(x.ingrediente)).length;
    const destino = LISTAS[0];
    let tienda;
    return `
      <div class="pantalla sin-nav">
        <header class="barra"><a class="icono" href="#compra" aria-label="Volver a la lista">${ic('volver')}</a><h1 class="titulo">Lista desde el cuadrante</h1></header>
        <main class="contenido">
          <section><div class="seccion-cab"><h2>¿Qué días?</h2></div>
            <div class="dias" role="group" aria-label="Días">${DIAS.map((d, k) => `<button data-accion="dia" data-valor="${k}" aria-pressed="${g.dias.includes(k)}" aria-label="${d} ${fechaDia(k)}"><span aria-hidden="true">${d.slice(0, 2)}</span><b aria-hidden="true">${fechaDia(k)}</b></button>`).join('')}</div>
            <p class="suave" style="margin:10px 4px 0;font-size:14px">${resumen.length ? `De ${lista(resumen)}.${nSobras ? ' Las sobras no suman.' : ''}` : 'Esos días no hay nada que comprar.'}</p>
          </section>
          ${items.length ? `<section class="seccion"><div class="seccion-cab"><h2>Quita lo que ya tienes</h2><span class="suave num" style="font-size:14px">${anadir} de ${items.length}</span></div>
            <ul class="tarjeta lista-compra">${items.map((x) => {
              const cab = (x.tienda || 'Otras cosas') !== tienda ? `<li class="pasillo"><h3>${esc(x.tienda || 'Otras cosas')}</h3></li>` : '';
              tienda = x.tienda || 'Otras cosas';
              const tengo = g.tengo.has(x.ingrediente);
              return cab + `<li><button class="ing gen" role="checkbox" aria-checked="${!tengo}" data-accion="gen-item" data-valor="${esc(x.ingrediente)}">
                <span class="circulo">${ic('check')}</span>
                <span class="texto-ing">${esc(mayus(x.nombre))}${tengo ? '<span class="para">Ya lo tienes</span>' : x.de.length ? `<span class="para">${esc(lista(x.de))}</span>` : ''}</span>
                <span class="cant-compra num">${esc(x.cant)}</span></button></li>`;
            }).join('')}</ul></section>` : ''}
        </main>
      </div>
      <div class="pie"><div><button class="boton grande" data-accion="gen-guardar"${anadir ? '' : ' disabled'}>${anadir ? `Añadir ${anadir} a «${esc(destino.nombre)}»` : 'Nada que añadir'}</button></div></div>`;
  }

  // ---------- Resumen de lo comido
  function pantallaComido() {
    const dias = DIAS.map((nombre, d) => {
      const cosas = PLAN.filter((c) => c.dia === d && mio(c));
      return { nombre, d, ...sumar(cosas), sinKcal: cosas.filter((c) => macrosDe(c).sinKcal) };
    });
    const conDatos = dias.filter((x) => x.kcal > 0);
    const media = (k) => conDatos.reduce((s, x) => s + x[k], 0) / (conDatos.length || 1);
    const max = Math.max(...dias.map((x) => x.kcal), 1);
    const p = media('p'), h = media('h'), g = media('g');
    const total = p * 4 + h * 4 + g * 9 || 1;
    const pc = { p: Math.round((p * 400) / total), h: Math.round((h * 400) / total), g: Math.round((g * 900) / total) };
    const huecos = dias.filter((x) => x.sinKcal.length);
    return `
      <div class="pantalla sin-nav">
        <header class="barra"><a class="icono" href="#hoy" aria-label="Volver a Hoy">${ic('volver')}</a><h1 class="titulo">Lo comido</h1></header>
        <div class="selector-semana">
          <button class="icono" aria-label="Semana anterior">${ic('izquierda')}</button><strong>14 – 20 de diciembre</strong><button class="icono" aria-label="Semana siguiente">${ic('chevron')}</button>
        </div>
        <main class="contenido">
          <div class="tarjeta comido" style="margin-top:8px">
            <div class="total"><strong>≈ ${num(media('kcal'))} kcal</strong><span class="suave">al día, de media</span></div>
            <div class="reparto" role="img" aria-label="Reparto de las kcal: proteínas ${pc.p} %, hidratos ${pc.h} %, grasas ${pc.g} %">
              <span class="r-p" style="width:${pc.p}%"></span><span class="r-h" style="width:${pc.h}%"></span><span class="r-g" style="width:${pc.g}%"></span>
            </div>
            <div class="leyenda">
              <span><i class="r-p"></i>Proteínas<b>${num(p)} g</b><small>${pc.p} % de las kcal</small></span>
              <span><i class="r-h"></i>Hidratos<b>${num(h)} g</b><small>${pc.h} %</small></span>
              <span><i class="r-g"></i>Grasas<b>${num(g)} g</b><small>${pc.g} %</small></span>
            </div>
          </div>
          <section class="seccion"><div class="seccion-cab"><h2>Por día</h2><span class="suave" style="font-size:14px">kcal</span></div>
            <div class="tarjeta barras-dias">
              <ul>${dias.map((x) => `<li class="barra-dia${x.d === HOY ? ' hoy' : ''}${x.d > HOY ? ' plan' : ''}"><span class="etq">${x.nombre.slice(0, 3)} ${fechaDia(x.d)}</span><span class="pista"><span class="b" style="width:${(x.kcal / max) * 100}%"></span></span><span class="valor num">${x.kcal ? num(x.kcal) : '—'}${x.sinKcal.length ? '*' : ''}</span></li>`).join('')}</ul>
              <p class="leyenda-barras"><span><i class="b"></i>Comido</span><span><i class="b plan"></i>Planificado</span></p>
            </div>
            ${huecos.length ? `<p class="suave" style="margin:10px 4px 0;font-size:13px">${huecos.map((x) => `* El ${x.nombre.toLowerCase()} no cuenta ${lista(x.sinKcal.map((c) => `«${esc(c.texto)}»`)).replace(/ y («[^»]*»)$/, ' ni $1')}: no ${x.sinKcal.length > 1 ? 'tienen' : 'tiene'} kcal apuntadas.`).join(' ')}</p>` : ''}
          </section>
          <p class="nota-ejemplo">Solo ves tus números. Cuadrante de ejemplo.</p>
        </main>
      </div>`;
  }

  // ---------- Pintar y navegar
  const RUTAS = {
    hoy: ['Hoy', pantallaHoy], semana: ['Semana', pantallaSemana], recetas: ['Recetas', pantallaRecetas], ingredientes: ['Ingredientes', pantallaIngredientes],
    nevera: ['Con lo que tengo', pantallaNevera], compra: ['Compra', pantallaCompra], 'compra-generar': ['Lista desde el cuadrante', pantallaGenerar], comido: ['Lo comido', pantallaComido],
  };
  function pintar() {
    const h = location.hash.slice(1) || 'hoy';
    let titulo;
    if (h.startsWith('receta-')) { app.innerHTML = pantallaReceta(h.slice(7)); titulo = R[h.slice(7)]?.titulo; }
    else if (h.startsWith('cocinar-')) { app.innerHTML = pantallaCocina(h.slice(8)); titulo = R[h.slice(8)]?.titulo; }
    else if (h.startsWith('ingrediente-')) { app.innerHTML = pantallaIngrediente(h.slice(12)); titulo = mayus(ING_SLUG[h.slice(12)] || 'Ingredientes'); }
    else { const [t, f] = RUTAS[h] || RUTAS.hoy; app.innerHTML = f(); titulo = t; }
    document.title = 'Chup Chup · ' + (titulo || 'Hoy');
  }
  window.addEventListener('hashchange', () => { pintar(); window.scrollTo(0, 0); });

  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-accion]');
    if (!b) return;
    const { accion, valor, slug } = b.dataset;
    const c = est.cocina;
    if (accion === 'abrir-receta') {
      estadoReceta(slug, b.dataset.variante, b.dataset.raciones ? +b.dataset.raciones : null);
      location.hash = 'receta-' + slug;
      return;
    }
    if (accion === 'cocinar') {
      const e = estadoReceta(slug, b.dataset.variante || null, b.dataset.raciones ? +b.dataset.raciones : null);
      const r = R[slug];
      const ps = pasos(r, e.variante);
      const desde = b.dataset.fase ? Math.max(0, ps.findIndex((p) => p.fase === b.dataset.fase)) : 0;
      est.cocina = { slug, variante: e.variante, raciones: e.raciones, paso: desde, relojes: est.cocina?.slug === slug ? est.cocina.relojes : [] };
      location.hash = 'cocinar-' + slug;
      return;
    }
    if (accion === 'variante') estadoReceta(slug, valor);
    else if (accion === 'mas') estadoReceta(slug).raciones += 1;
    else if (accion === 'menos') estadoReceta(slug).raciones = Math.max(1, estadoReceta(slug).raciones - 1);
    else if (accion === 'ing') { const s = estadoReceta(slug).ings; s.has(+valor) ? s.delete(+valor) : s.add(+valor); }
    else if (accion === 'tipo') est.recetas.tipo = valor || null;
    else if (accion === 'siguiente') { c.paso += 1; window.scrollTo(0, 0); }
    else if (accion === 'anterior') { c.paso = Math.max(0, c.paso - 1); window.scrollTo(0, 0); }
    else if (accion === 'reloj') {
      const r = R[c.slug];
      const p = r.pasos[+valor];
      c.relojes.push({ paso: +valor, corriendo: true, fin: Date.now() + p.temporizador * 1000, restante: p.temporizador });
    } else if (accion === 'pausar') { const x = c.relojes.find((y) => y.paso === +valor); x.restante = (x.fin - Date.now()) / 1000; x.corriendo = false; }
    else if (accion === 'seguir') { const x = c.relojes.find((y) => y.paso === +valor); x.fin = Date.now() + x.restante * 1000; x.corriendo = true; }
    else if (accion === 'quitar-reloj') c.relojes = c.relojes.filter((y) => y.paso !== +valor);
    else if (accion === 'nevera-anadir') { est.nevera.push(valor); est.neveraTexto = ''; pintar(); document.getElementById('nevera-buscar')?.focus(); return; }
    else if (accion === 'nevera-quitar') est.nevera = est.nevera.filter((n) => n !== valor);
    else if (accion === 'lista') est.lista = valor;
    else if (accion === 'item') { const x = listaActual().items[+valor]; x.hecho = x.hecho ? null : YO; }
    else if (accion === 'terminar') { const L = listaActual(); L.items = L.items.filter((x) => !x.hecho); }
    else if (accion === 'dia') { const g = est.generar; const d = +valor; g.dias = g.dias.includes(d) ? g.dias.filter((x) => x !== d) : [...g.dias, d].sort((a, b) => a - b); }
    else if (accion === 'gen-item') { const t = est.generar.tengo; t.has(valor) ? t.delete(valor) : t.add(valor); }
    else if (accion === 'gen-guardar') {
      const L = LISTAS[0];
      for (const x of juntar(est.generar.dias).filter((y) => !est.generar.tengo.has(y.ingrediente))) {
        const ya = L.items.find((y) => y.ingrediente === x.ingrediente && !y.hecho);
        if (ya) { ya.cant = [ya.cant, x.cant].filter(Boolean).join(' + '); ya.de = [...new Set([...(ya.de || []), ...x.de])]; }
        else L.items.push(x);
      }
      est.lista = L.id;
      location.hash = 'compra';
      return;
    }
    else return;
    pintar();
    const sel = `[data-accion="${accion}"]` + (valor != null ? `[data-valor="${valor}"]` : '');
    document.querySelector(sel)?.focus({ preventScroll: true });
  });

  document.addEventListener('input', (ev) => {
    const id = ev.target.id;
    if (id === 'buscar') { est.recetas.texto = ev.target.value; document.getElementById('lista-recetas').innerHTML = listaRecetasHTML(); }
    else if (id === 'buscar-ing') { est.ingredientes.texto = ev.target.value; document.getElementById('lista-ingredientes').innerHTML = listaIngredientesHTML(); }
    else if (id === 'nevera-buscar') { est.neveraTexto = ev.target.value; document.getElementById('nevera-sug').innerHTML = sugerenciasNeveraHTML(); }
  });

  document.addEventListener('submit', (ev) => {
    const f = ev.target.dataset.form;
    if (!f) return;
    ev.preventDefault();
    const input = ev.target.querySelector('input');
    const v = input.value.trim();
    if (!v) return;
    if (f === 'anadir') listaActual().items.push(itemDe(v));
    else if (f === 'nevera') {
      const primera = D.catalogo.find((i) => !i.basico && !est.nevera.includes(i.nombre) && normal(i.nombre).includes(normal(v)));
      if (!primera) return;
      est.nevera.push(primera.nombre);
      est.neveraTexto = '';
    }
    pintar();
    document.getElementById(input.id)?.focus();
  });

  setInterval(() => {
    const z = document.getElementById('relojes');
    if (z && est.cocina?.relojes.length) z.innerHTML = relojesHTML();
  }, 1000);

  pintar();
}
