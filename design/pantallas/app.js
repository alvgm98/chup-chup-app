/* Chup Chup · prototipos de pantallas (fase 4), dirección «Lo de siempre».
   Recetas, macros y catálogo: reales (datos-cc.js). Cuadrante y comensales: de ejemplo. */
{
  const D = window.CC_DATOS;
  const app = document.getElementById('app');
  // Capas por encima de la pantalla: temporizador en marcha, hojas inferiores y diálogos; y el aviso con deshacer.
  const capas = document.createElement('div');
  const avisoEl = document.createElement('div');
  avisoEl.className = 'aviso-flota';
  avisoEl.setAttribute('role', 'status');
  avisoEl.hidden = true;
  document.body.append(capas, avisoEl);
  let avisoT = null;
  let avisoDeshacer = null;
  function mostrarAviso(texto, deshacer) {
    avisoDeshacer = deshacer || null;
    avisoEl.innerHTML = `<p>${esc(texto)}</p>${deshacer ? '<button data-accion="deshacer">Deshacer</button>' : ''}`;
    avisoEl.hidden = false;
    colocarFlotantes();
    clearTimeout(avisoT);
    avisoT = setTimeout(() => { avisoEl.hidden = true; avisoDeshacer = null; }, deshacer ? 6000 : 3500);
  }
  function colocarFlotantes() {
    const base = app.querySelector('.nav, .pie, .mandos');
    let abajo = base ? base.offsetHeight + 4 : 16;
    const rg = document.getElementById('reloj-global');
    if (rg) { rg.style.bottom = abajo + 'px'; abajo += rg.offsetHeight + 8; }
    const fab = app.querySelector('.fab');
    if (fab) { fab.style.bottom = abajo + 'px'; abajo += fab.offsetHeight + 8; }
    avisoEl.style.bottom = abajo + 'px';
    document.body.classList.toggle('con-reloj', !!rg);
  }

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
    camara: '<path d="M4 8.5h3.2l1.6-2.5h6.4l1.6 2.5H20v11H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
    ojo: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    alimento: '<path d="M12 7.5c-1.5-1.2-4.5-1.5-6 1-1.6 2.7-.5 7.5 2 10 1.3 1.3 2.6 1.3 4 .5 1.4.8 2.7.8 4-.5 2.5-2.5 3.6-7.3 2-10-1.5-2.5-4.5-2.2-6-1z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
    olla: '<path d="M4.5 11h15v4.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5z"/><path d="M2.5 11h19"/><circle cx="10" cy="6.5" r="1.5"/><circle cx="14.5" cy="4" r="1"/>',
    nubeNo: '<path d="M8.5 7.6A6 6 0 0 1 18.3 11a3.5 3.5 0 0 1 1.9 5.7M16 18H7a4.5 4.5 0 0 1-1.6-8.7"/><path d="M3.5 3.5l17 17"/>',
    intercambiar: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',
    abajo: '<path d="M6 9l6 6 6-6"/>',
  };
  const ic = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  // ---------- Recetas
  const R = Object.fromEntries(D.recetas.map((r) => [r.slug, r]));
  const FASES = { dia_antes: 'El día antes', previa: 'Previa', preparacion: 'Preparación', al_servir: 'Al servir' };
  const ORDEN_FASES = Object.keys(FASES);
  const ETIQUETAS = { consejo: 'Consejo', variante: 'Variante', se_conserva: 'Se conserva', para_servir: 'Para servir', truco: 'Truco' };
  const NOTA_ICONO = { consejo: 'bombilla', truco: 'bombilla', variante: 'intercambiar', se_conserva: 'nevera', para_servir: 'cubiertos' };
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
  // Tiempo de trabajo y, aparte, la espera: «1 h 20 min · 2 h de reposo», «2 h 45 min · empieza el día antes».
  const diaAntes = (r, v) => r.pasos.some((p) => p.fase === 'dia_antes' && deVariante(p, v));
  const espera = (r, va) => (diaAntes(r, va.slug) ? 'empieza el día antes' : va.reposo ? `${minutos(va.reposo)} de reposo` : '');
  const tiempoLista = (r, va) => [minutos(va.preparacion + va.coccion), espera(r, va)].filter(Boolean).join(' · ');
  // Lo que va con «rinde» cuenta por la pieza entera: «2510 kcal la pizza entera», «1514 kcal el brownie entero».
  const entera = (r) => (/a$/.test(r.rinde) ? `la ${r.rinde} entera` : `el ${r.rinde} entero`);
  const kcalLista = (r, va) => `${num(r.macros[va.slug].kcal)} kcal ${r.rinde ? entera(r) : 'por ración'}`;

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
  const LA = { desayuno: 'el desayuno', almuerzo: 'el almuerzo', comida: 'la comida', merienda: 'la merienda', cena: 'la cena' };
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
  for (const c of PLAN) c.comensales = { ...c.comensales }; // cada comida, con sus propias raciones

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
      if (quedan > 0 && !est.sobrasFuera.has(`${c.receta}|${c.dia}`)) out.push({ ...c, quedan });
    }
    return out;
  }
  const quedanDe = (c) => sobrasPendientes().find((s) => s === c || (s.receta === c.receta && s.dia === c.dia))?.quedan || 0;
  function destinoSobras(c) {
    const s = PLAN.find((x) => x.tipo === 'sobras' && x.receta === c.receta && x.dia > c.dia);
    return s ? `${LA[s.momento]} del ${DIAS[s.dia].toLowerCase()}` : null;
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
    generar: { dias: [4, 5, 6], tengo: new Set(), destino: 'semana' },
    anadir: null,
    nuevo: null,
    tema: 'sistema',
    avisos: { vispera: true, temporizadores: true },
    relojes: [], // temporizadores de cualquier receta: { slug, variante, paso, corriendo, fin, restante }
    seguir: {}, // slug → paso por el que vas en el modo cocina
    hoja: null, // hoja inferior abierta: { tipo: 'cosa' | 'fases' | 'reloj' | 'fin', … }
    dialogo: null,
    irA: null, // tras añadir: sección a la que llevar la vista
    retocado: false,
    retocando: null,
    sobrasFuera: new Map(), // «receta|día» → 'congelador' | 'acabadas'
    sobrasTodas: new Set(),
    sinRed: new URLSearchParams(location.search).get('red') === 'no',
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
      ${[['hoy', 'Hoy'], ['semana', 'Semana'], ['recetas', 'Recetario'], ['compra', 'Compra']].map(([id, t]) => `<li><a href="#${id}"${id === activa ? ' aria-current="page"' : ''}><span class="pildora">${ic(id)}</span>${t}</a></li>`).join('')}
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
        else if (est.sobrasFuera.get(`${c.receta}|${c.dia}`) === 'congelador') partes.push('sobras al congelador');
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

  // Cada cosa del cuadrante abre su hoja: raciones de cada uno, mover, quitar y ver la receta.
  function cosaHTML(c) {
    const d = describirCosa(c);
    return `<button class="cosa" data-accion="cosa" data-valor="${PLAN.indexOf(c)}" aria-haspopup="dialog"><span class="texto"><span class="t1">${esc(d.t1)}</span><span class="t2" style="display:block">${esc(d.t2)}</span></span>${avatares(c)}</button>`;
  }

  function momentosHTML(cosasDia, conVacios, dia) {
    return MOMENTOS.map(([id, nombre]) => {
      const cosas = cosasDia.filter((c) => c.momento === id);
      if (!cosas.length) return conVacios ? `<div class="momento vacio"><h3>${nombre}</h3><button class="anadir" data-accion="anadir" data-dia="${dia}" data-momento="${id}" data-volver="hoy" aria-label="Añadir ${aEl(id)}">${ic('mas')}Añadir</button></div>` : '';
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
        preparar.push({ icono: 'reloj', t1: `${r.titulo}, para ${LA[c.momento]}`, t2: `Previa: ${ps.length} ${ps.length > 1 ? 'pasos' : 'paso'}${espera ? `, con ${minutos(espera / 60)} de espera` : ''}`, c, fase: 'previa' });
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
        <header class="barra"><span class="hueco"></span><a class="icono" href="#cuenta" aria-label="Tu cuenta"><span class="avatar a grande">Á</span></a></header>
        <div class="cabecera"><h1>Hoy</h1><p>Lunes, 14 de diciembre</p></div>
        <main class="contenido">
          <section class="seccion" aria-labelledby="t-comidas">
            <div class="seccion-cab"><h2 id="t-comidas">Comidas</h2><a href="#semana">Ver la semana</a></div>
            <div class="tarjeta">${momentosHTML(deHoy, true, HOY)}</div>
          </section>

          ${preparar.length ? `
          <section class="seccion preparar" aria-labelledby="t-preparar">
            <div class="seccion-cab"><h2 id="t-preparar">Para preparar</h2></div>
            <div class="tarjeta">
              ${preparar.map((p) => `
                <div class="fila">
                  <div class="texto"><div class="t1">${esc(p.t1)}</div><div class="t2">${esc(p.t2)}</div></div>
                  <button class="boton tonal" data-accion="cocinar" data-slug="${p.c.receta}" data-variante="${p.c.variante || ''}" data-raciones="${p.c.cocinadas}" data-fase="${p.fase}" aria-label="Empezar: ${esc(p.t1)}">Empezar</button>
                </div>`).join('')}
            </div>
          </section>` : ''}

          <section class="seccion" aria-labelledby="t-comido">
            <div class="seccion-cab"><h2 id="t-comido">Lo comido hoy</h2><a href="#comido">Resumen</a></div>
            <div class="tarjeta comido">
              <div class="total"><strong>≈ ${num(t.kcal)} kcal</strong></div>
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
    const pendientes = sobrasPendientes();
    const prox = pendientes[0];
    const deSobra = (s) => `${unidades(R[s.receta], s.quedan)} de ${minus(R[s.receta].titulo)}, del ${DIAS[s.dia].toLowerCase()}`;
    return `
      <div class="pantalla">
        <header class="barra"><span class="hueco"></span><a class="boton texto" href="#compra-generar">${ic('compra')}Hacer la lista</a></header>
        <div class="cabecera"><h1>Semana</h1></div>
        <div class="selector-semana">
          <button class="icono" aria-label="Semana anterior">${ic('izquierda')}</button>
          <strong>14 – 20 de diciembre</strong>
          <button class="icono" aria-label="Semana siguiente">${ic('chevron')}</button>
        </div>
        ${prox ? `<div class="sobras" role="status">${ic('sobras')}<p><b>${pendientes.length > 1 ? `${pendientes.length} sobras sin colocar` : 'Sobras sin colocar'}</b>${pendientes.length > 1 ? 'La más próxima: ' : ''}${esc(deSobra(prox))}</p><a class="boton" href="#sobras" style="min-height:40px;padding:0 16px;font-size:14px">Colocar</a></div>` : ''}
        <main>
          ${DIAS.map((nombre, d) => {
            const cosas = PLAN.filter((c) => c.dia === d && mio(c));
            const t = sumar(cosas);
            const vacios = MOMENTOS.filter(([id]) => !cosas.some((c) => c.momento === id));
            return `
              <section class="dia" id="sec-dia-${d}" aria-labelledby="dia-${d}">
                <div class="dia-cab"><h2 id="dia-${d}">${nombre} ${fechaDia(d)}${d === HOY ? '<span class="hoy">Hoy</span>' : ''}</h2><span class="num">${t.kcal ? '≈ ' + num(t.kcal) + ' kcal' : ''}</span></div>
                <div class="tarjeta">
                  ${momentosHTML(cosas, false)}
                  ${vacios.length ? `<div class="huecos"${cosas.length ? ' style="border-top:1px solid var(--linea)"' : ''}>${vacios.map(([id, n]) => `<button data-accion="anadir" data-dia="${d}" data-momento="${id}" data-volver="semana" aria-label="Añadir ${aEl(id)} del ${nombre.toLowerCase()}">${ic('mas')}${n}</button>`).join('')}</div>` : ''}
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
      const extra = r.variantes.length > 1 ? ` · ${r.variantes.length} formas` : '';
      return `<button class="fila" data-accion="abrir-receta" data-slug="${r.slug}">
        <span class="texto"><span class="t1" style="display:block">${esc(r.titulo)}</span><span class="t2" style="display:block">${tiempoLista(r, va)} · ${kcalLista(r, va)}${extra}</span></span>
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
          <a class="icono" href="#retocar-${slug}" aria-label="Retocar la receta">${ic('lapiz')}</a>
        </header>
        ${r.foto ? `<img class="foto" src="${esc(r.foto)}" alt="">` : ''}
        <main class="contenido">
          <h1>${esc(r.titulo)}</h1>
          <p class="descripcion">${esc(r.descripcion)}</p>
          <div class="chips">
            <span class="chip">${ic('reloj')}${minutos(va.preparacion + va.coccion)}</span>
            ${espera(r, va) ? `<span class="chip">${mayus(espera(r, va))}</span>` : ''}
            <span class="chip">${ic('nivel')}${DIFICULTAD[va.dificultad]}</span>
            ${r.tipos.map((t) => `<span class="chip">${tipoTexto(t)}</span>`).join('')}
          </div>
          ${r.variantes.length > 1 ? `<div class="segmentado" role="group" aria-label="Cómo hacerla">${r.variantes.map((x) => `<button data-accion="variante" data-slug="${slug}" data-valor="${x.slug}" aria-pressed="${x.slug === va.slug}">${esc(x.nombre)}</button>`).join('')}</div>` : ''}
          <div class="tarjeta raciones-tarjeta">
            <div><h2>${r.rinde ? (e.raciones > 1 ? tipoTexto(r.rinde_plural) : tipoTexto(r.rinde)) : 'Raciones'}</h2>${r.rinde && r.porciones ? `<p>En ${r.porciones} porciones</p>` : ''}</div>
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
            <div class="bloque-cab"><h2>Ingredientes</h2><span>Para ${unidades(r, e.raciones)}</span></div>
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
                    ${p.temporizador ? `<p class="tempo">${ic('reloj')}${minutos(Math.round(p.temporizador / 60))}</p>` : ''}
                  </div></li>`).join('')}
              </ol>`).join('')}
          </section>

          ${notas.length ? `<section class="bloque"><h2>Notas</h2>${notas.map((n) => `<div class="nota">${ic(NOTA_ICONO[n.etiqueta] || 'bombilla')}<div><b>${ETIQUETAS[n.etiqueta]}</b><p>${esc(n.texto)}</p></div></div>`).join('')}</section>` : ''}
          ${r.etiquetas.length ? `<p class="etiquetas">${r.etiquetas.map(esc).join(' · ')}</p>` : ''}
        </main>
      </div>
      <div class="pie dos"><div><button class="boton tonal grande" data-accion="anadir" data-slug="${slug}" data-volver="receta-${slug}">${ic('cuadrante')}Al cuadrante</button><button class="boton grande" data-accion="cocinar" data-slug="${slug}"${est.seguir[slug] ? ' data-seguir="1"' : ''}>${est.seguir[slug] ? `Seguir en el paso ${est.seguir[slug] + 1}` : 'Empezar a cocinar'}</button></div></div>`;
  }

  // ---------- Modo cocina
  function pantallaCocina(slug) {
    const r = R[slug];
    if (!r) return pantallaRecetas();
    if (!est.cocina || est.cocina.slug !== slug) {
      const e = estadoReceta(slug);
      est.cocina = { slug, variante: e.variante, raciones: e.raciones, paso: est.seguir[slug] || 0 };
    }
    const c = est.cocina;
    const va = variante(r, c.variante);
    const factor = c.raciones / va.raciones;
    const ps = pasos(r, va.slug);
    const p = ps[c.paso];
    const ls = lineas(r, va.slug, factor);
    const vistas = new Set();
    const enEste = claves(p.texto).filter((x) => !vistas.has(x) && vistas.add(x)).map((x) => ls.find((l) => l.clave === x)).filter(Boolean);
    const reloj = est.relojes.find((x) => x.slug === slug && x.paso === p.i);
    const ultimo = c.paso === ps.length - 1;
    // Progreso por fases: un tramo por fase, lleno hasta el paso en el que estás.
    const tramos = ORDEN_FASES.filter((f) => ps.some((x) => x.fase === f)).map((f) => {
      const xs = ps.filter((x) => x.fase === f);
      return { n: xs.length, hechos: xs.filter((x) => x.n - 1 <= c.paso).length };
    });
    return `
      <div class="cocina">
        <header class="barra">
          <a class="icono" href="#receta-${slug}" aria-label="Salir del modo cocina">${ic('cerrar')}</a>
          <span class="titulo">${esc(r.titulo)}</span>
        </header>
        <div class="progreso" aria-hidden="true">${tramos.map((x) => `<span style="flex:${x.n}"><i style="width:${(x.hechos / x.n) * 100}%"></i></span>`).join('')}</div>
        <div class="donde"><button class="fase-btn" data-accion="hoja-fases" aria-haspopup="dialog" aria-label="${FASES[p.fase]}: ir a otra fase">${FASES[p.fase]}${r.variantes.length > 1 ? ' · ' + esc(va.nombre) : ''}${ic('abajo')}</button><span>Paso ${p.n} de ${ps.length}</span></div>
        <div class="relojes" id="relojes">${relojesHTML()}</div>
        <main class="paso-grande">
          <p>${textoPaso(p.texto, (t) => `<span class="mencion">${t}</span>`)}</p>
          ${p.consejo ? `<p class="consejo">${esc(p.consejo.etiqueta)}: ${esc(p.consejo.texto)}</p>` : ''}
          ${p.temporizador && !reloj ? `<button class="boton tonal grande iniciar" data-accion="reloj" data-valor="${p.i}">${ic('reloj')}Temporizador de ${minutos(Math.round(p.temporizador / 60))}</button>` : ''}
          ${enEste.length ? `<section class="en-este"><h2>En este paso, para ${unidades(r, c.raciones)}</h2><ul>${enEste.map((l) => `<li><b>${l.alGusto ? '' : esc(l.cant)}</b><span>${esc(l.nom)}${l.alGusto ? ' <span class="suave">al gusto</span>' : ''}</span></li>`).join('')}</ul></section>` : ''}
        </main>
        <div class="mandos">
          <button class="boton tonal" data-accion="anterior"${c.paso === 0 ? ' disabled' : ''}>Anterior</button>
          ${ultimo ? `<button class="boton" data-accion="terminar-cocina">Terminar</button>` : `<button class="boton" data-accion="siguiente">Siguiente</button>`}
        </div>
      </div>`;
  }
  // Temporizadores: son de la casa, no de una sesión de cocina; siguen a la vista fuera del modo cocina.
  const clave = (x) => `${x.slug}|${x.paso}`;
  const queReloj = (x) => {
    const r = R[x.slug];
    const p = pasos(r, variante(r, x.variante).slug).find((y) => y.i === x.paso);
    return { r, p, que: `Paso ${p.n}: ${plano(p.texto).split(/[,.]/)[0]}` };
  };
  const quedaReloj = (x) => (x.corriendo ? (x.fin - Date.now()) / 1000 : x.restante);
  const primerReloj = () => [...est.relojes].sort((a, b) => quedaReloj(a) - quedaReloj(b))[0];
  function relojesHTML() {
    return est.relojes.map((x) => {
      const { r, que } = queReloj(x);
      const quedan = quedaReloj(x);
      const listo = quedan <= 0;
      const otra = x.slug !== est.cocina?.slug ? mayus(minus(r.titulo.split(/ (?:con|al|de) /)[0])) + ' · ' : '';
      return `<div class="reloj-activo${listo ? ' listo' : ''}" role="timer"><button class="que" data-accion="hoja-reloj" data-valor="${clave(x)}" aria-haspopup="dialog">${esc(otra + que)}</button><strong>${listo ? '¡Listo!' : reloj(quedan)}</strong>
        <button class="accion" data-accion="${listo ? 'quitar-reloj' : x.corriendo ? 'pausar' : 'seguir'}" data-valor="${clave(x)}" aria-label="${listo ? 'Quitar' : x.corriendo ? 'Pausar' : 'Seguir'}">${ic(listo ? 'cerrar' : x.corriendo ? 'pausa' : 'play')}</button></div>`;
    }).join('');
  }
  function relojGlobalHTML() {
    if (!est.relojes.length || location.hash.startsWith('#cocinar-')) return '';
    const x = primerReloj();
    const { r, que } = queReloj(x);
    const q = quedaReloj(x);
    const mas = est.relojes.length - 1;
    return `<button class="reloj-global" id="reloj-global" data-accion="ir-reloj" data-valor="${clave(x)}" aria-label="Ir al paso del temporizador">${ic('reloj')}<span class="texto"><span class="t1">${esc(que)}</span><span class="t2">${esc(r.titulo)}${mas ? ` · y ${mas} más` : ''}</span></span><strong id="reloj-global-t" role="timer">${q <= 0 ? '¡Listo!' : reloj(q)}</strong></button>`;
  }

  // ---------- Hojas inferiores y diálogos
  function hojaCosa(h) {
    const c = PLAN[h.i];
    if (!c) return '';
    const d = describirCosa(c);
    const r = c.receta ? R[c.receta] : null;
    const porRaciones = c.tipo === 'receta' || c.tipo === 'sobras';
    const total = Object.values(c.comensales).reduce((a, b) => a + b, 0);
    const paso = pasoRaciones(c);
    // Las sobras no pueden pasar de lo que queda de la receta de la que salen.
    const tope = c.tipo === 'sobras' ? restoDe(c) : Infinity;
    const personas = ['a', 'c'].map((k) => {
      const v = c.comensales[k] || 0;
      const control = porRaciones
        ? `<div class="stepper">
            <button data-accion="cosa-menos" data-valor="${k}" aria-label="Menos para ${PERSONAS[k].nombre}"${!v || total - paso <= 0 ? ' disabled' : ''}>${ic('menos')}</button>
            <strong aria-live="polite">${frac0(v)}</strong>
            <button data-accion="cosa-mas" data-valor="${k}" aria-label="Más para ${PERSONAS[k].nombre}"${tope < paso ? ' disabled' : ''}>${ic('mas')}</button>
          </div>`
        : `<button class="interruptor" role="switch" aria-checked="${!!v}" data-accion="cosa-quien" data-valor="${k}" aria-label="Para ${PERSONAS[k].nombre}"${v && Object.keys(c.comensales).length < 2 ? ' disabled' : ''}></button>`;
      return `<div class="fila"><span class="avatar ${k} grande" aria-hidden="true">${PERSONAS[k].inicial}</span>
        <span class="texto"><span class="t1" style="display:block">${PERSONAS[k].nombre}</span><span class="t2" style="display:block">${porRaciones ? (v ? unidades(r, v) : 'No come') : v ? 'Come' : 'No come'}</span></span>${control}</div>`;
    }).join('');
    const m = h.mover;
    return `
      <h2 id="hoja-t" tabindex="-1">${esc(d.t1)}</h2>
      <p class="hoja-sub">${NOMBRE_MOMENTO[c.momento]} del ${DIAS[c.dia].toLowerCase()} ${fechaDia(c.dia)}</p>
      ${m ? `
        <div class="dias" role="group" aria-label="Día">${DIAS.map((x, k) => `<button data-accion="cosa-dia" data-valor="${k}" aria-pressed="${m.dia === k}" aria-label="${x} ${fechaDia(k)}"><span aria-hidden="true">${x.slice(0, 2)}</span><b aria-hidden="true">${fechaDia(k)}</b></button>`).join('')}</div>
        <div class="chips envuelta" role="group" aria-label="Momento">${MOMENTOS.map(([id, n]) => `<button class="chip" data-accion="cosa-momento" data-valor="${id}" aria-pressed="${m.momento === id}">${n}</button>`).join('')}</div>
        <div class="acciones-hoja"><button class="boton texto" data-accion="cosa-mover-no">Cancelar</button><span class="hueco"></span><button class="boton" data-accion="cosa-mover-ok"${m.dia === c.dia && m.momento === c.momento ? ' disabled' : ''}>Mover ${aEl(m.momento)} del ${DIAS[m.dia].toLowerCase()}</button></div>`
      : `
        <div class="tarjeta">${personas}</div>
        <div class="acciones-hoja">
          ${r ? `<button class="boton tonal" data-accion="abrir-receta" data-slug="${c.receta}" data-variante="${d.variante}"${d.raciones ? ` data-raciones="${d.raciones}"` : ''}>Ver la receta</button>` : ''}
          <span class="hueco"></span>
          <button class="boton texto" data-accion="cosa-mover">Mover</button>
          <button class="boton texto peligro" data-accion="cosa-quitar">Quitar</button>
        </div>`}`;
  }
  const pasoRaciones = (c) => (c.receta && R[c.receta].rinde ? 0.25 : 0.5);
  // Lo que queda sin comer de la receta de la que salen unas sobras.
  function restoDe(c) {
    const origen = PLAN.filter((x) => x.tipo === 'receta' && x.receta === c.receta && x.dia <= c.dia).sort((a, b) => b.dia - a.dia)[0];
    if (!origen) return 0;
    const usadas = PLAN.filter((x) => x.receta === c.receta && (x === origen || (x.tipo === 'sobras' && x.dia > origen.dia)))
      .reduce((s, x) => s + Object.values(x.comensales).reduce((a, b) => a + b, 0), 0);
    return origen.cocinadas - usadas;
  }
  function hojaFases() {
    const c = est.cocina;
    const ps = pasos(R[c.slug], variante(R[c.slug], c.variante).slug);
    return `<h2 id="hoja-t" tabindex="-1">Ir a</h2>
      <div class="tarjeta">${ORDEN_FASES.filter((f) => ps.some((p) => p.fase === f)).map((f) => {
        const xs = ps.filter((p) => p.fase === f);
        const aqui = ps[c.paso].fase === f;
        return `<button class="fila" data-accion="ir-paso" data-valor="${xs[0].n - 1}"${aqui ? ' aria-current="step"' : ''}><span class="texto"><span class="t1" style="display:block">${FASES[f]}</span><span class="t2" style="display:block">${xs.length > 1 ? `Pasos ${xs[0].n} a ${xs[xs.length - 1].n}` : `Paso ${xs[0].n}`}${aqui ? ' · estás aquí' : ''}</span></span>${ic('chevron', 'i chevron')}</button>`;
      }).join('')}</div>`;
  }
  function hojaReloj(h) {
    const x = est.relojes.find((y) => clave(y) === h.clave);
    if (!x) return '';
    const { r, que } = queReloj(x);
    const q = quedaReloj(x);
    return `<h2 id="hoja-t" tabindex="-1">${esc(que)}</h2><p class="hoja-sub">${esc(r.titulo)}</p>
      <p class="reloj-grande num" id="hoja-reloj-t" role="timer">${q <= 0 ? '¡Listo!' : reloj(q)}</p>
      <div class="acciones-hoja"><button class="boton tonal" data-accion="reloj-mas">+1 min</button><button class="boton texto" data-accion="reloj-reiniciar">Reiniciar</button><span class="hueco"></span><button class="boton texto peligro" data-accion="reloj-quitar">Quitar</button></div>`;
  }
  function hojaFin(h) {
    const r = R[h.slug];
    return `<h2 id="hoja-t" tabindex="-1">Receta terminada</h2>
      <p class="hoja-sub">Sobra${h.quedan > 1 ? 'n' : ''} ${unidades(r, h.quedan)} de ${esc(minus(r.titulo))}. Colócala${h.quedan > 1 ? 's' : ''} en otro hueco del cuadrante para que cuente${h.quedan > 1 ? 'n' : ''}.</p>
      <div class="acciones-hoja"><a class="boton texto" href="#receta-${h.slug}">Volver a la receta</a><span class="hueco"></span><a class="boton" href="#sobras">Colocar las sobras</a></div>`;
  }
  function capasHTML() {
    const h = est.hoja;
    let dentro = '';
    if (h?.tipo === 'cosa') dentro = hojaCosa(h);
    else if (h?.tipo === 'fases' && est.cocina) dentro = hojaFases();
    else if (h?.tipo === 'reloj') dentro = hojaReloj(h);
    else if (h?.tipo === 'fin') dentro = hojaFin(h);
    const d = est.dialogo;
    return relojGlobalHTML()
      + (dentro ? `<div class="velo" data-accion="cerrar-hoja"></div><section class="hoja" role="dialog" aria-modal="true" aria-labelledby="hoja-t"><span class="asa" aria-hidden="true"></span>${dentro}</section>` : '')
      + (d ? `<div class="velo" data-accion="dialogo-no"></div><section class="dialogo" role="alertdialog" aria-modal="true" aria-labelledby="dialogo-t" aria-describedby="dialogo-p"><h2 id="dialogo-t" tabindex="-1">${esc(d.titulo)}</h2><p id="dialogo-p">${esc(d.texto)}</p><div class="acciones-hoja"><span class="hueco"></span><button class="boton texto" data-accion="dialogo-no">${esc(d.no)}</button><button class="boton texto peligro" data-accion="dialogo-si">${esc(d.si)}</button></div></section>` : '');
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
  const FUENTES = { mercadona: 'etiqueta de Hacendado (Mercadona)', usda: 'USDA', bedca: 'BEDCA', estimacion: 'estimación', etiqueta: 'etiqueta del envase' };
  function listaIngredientesHTML() {
    const texto = est.ingredientes.texto.trim();
    const q = normal(texto);
    const is = D.catalogo.filter((i) => !q || normal(i.nombre).includes(q));
    if (!is.length) return `<div class="vacio-lista"><p>Ningún ingrediente con «${esc(texto)}».</p><button class="boton tonal" style="margin-top:14px" data-accion="nuevo" data-valor="${esc(texto)}" data-volver="ingredientes">${ic('mas')}Dar de alta «${esc(texto)}»</button></div>`;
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
        <button class="fab" data-accion="nuevo" data-valor="" data-volver="ingredientes">${ic('mas')}Nuevo ingrediente</button>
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
        <header class="barra"><a class="icono" href="#ingredientes" aria-label="Volver a los ingredientes">${ic('volver')}</a><h1 class="titulo">${esc(mayus(i.nombre))}</h1><a class="icono" href="#editar-ingrediente-${slug}" aria-label="Retocar el ingrediente">${ic('lapiz')}</a></header>
        <main class="contenido">
          <div class="tarjeta nutri" style="margin-top:4px">
            <div class="nutri-cab"><h2>Por 100 g</h2><span>aproximado</span></div>
            <ul>
              <li><strong>${num(i.kcal)}</strong><span>kcal</span></li>
              <li><strong>${num(i.proteinas, 1)} g</strong><span>proteínas</span></li>
              <li><strong>${num(i.hidratos, 1)} g</strong><span>hidratos</span></li>
              <li><strong>${num(i.grasas, 1)} g</strong><span>grasas</span></li>
            </ul>
            ${i.fuente ? `<p class="porcion">Fuente: ${esc(FUENTES[i.fuente] || i.fuente)}</p>` : ''}
          </div>
          <section class="seccion"><div class="seccion-cab"><h2>Dónde se compra</h2></div>
            <div class="tarjeta"><a class="fila" href="#editar-ingrediente-${slug}"><span class="texto"><span class="t1" style="display:block">${esc(i.tienda || 'Sin tienda')}</span><span class="t2" style="display:block">${esc(i.pasillo || 'Sin pasillo')}</span></span>${ic('chevron', 'i chevron')}</a></div>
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
          ${est.nevera.length ? `<ul class="chips envuelta" aria-label="Lo que tienes">${est.nevera.map((n) => `<li><button class="chip quitar" data-accion="nevera-quitar" data-valor="${esc(n)}" aria-label="Quitar ${esc(n)}">${esc(mayus(n))}${ic('cerrar')}</button></li>`).join('')}</ul>` : ''}
          <p class="suave" style="margin:10px 4px 0;font-size:13px">Sal, aceite de oliva y agua se dan por hechos.</p>
          ${res.length ? [['Puedes hacer', res.filter((x) => !x.f.length)], ['Te falta poco', res.filter((x) => x.f.length && x.f.length <= 2)], ['Te faltan más cosas', res.filter((x) => x.f.length > 2)]].filter(([, xs]) => xs.length).map(([t, xs], k, grupos) => {
            const filas = `<div class="tarjeta">${xs.map((x) => `
              <button class="fila" data-accion="abrir-receta" data-slug="${x.r.slug}" data-variante="${x.va.slug}">
                <span class="texto"><span class="t1" style="display:block">${esc(x.r.titulo)}${x.r.variantes.length > 1 ? `<span class="suave" style="font-weight:400"> · ${esc(minus(x.va.nombre))}</span>` : ''}</span>
                <span class="t2" style="display:block">${x.f.length ? `Te falta${x.f.length > 1 ? 'n' : ''} ${esc(lista(x.f.length > 4 ? [...x.f.slice(0, 3), `${x.f.length - 3} más`] : x.f))}` : '<b class="lo-tienes">Lo tienes todo</b>'}</span></span>
                ${ic('chevron', 'i chevron')}
              </button>`).join('')}</div>`;
            // Lo que pide muchas cosas que no tienes va plegado: eso no es «puedes hacer».
            return t === 'Te faltan más cosas' && grupos.length > 1
              ? `<details class="seccion plegable"><summary class="seccion-cab"><h2>${t}</h2><span class="suave num">${xs.length}${ic('abajo')}</span></summary>${filas}</details>`
              : `<section class="seccion"><div class="seccion-cab"><h2>${t}</h2></div>${filas}</section>`;
          }).join('') : '<p class="vacio-lista">Añade lo que tienes y te digo qué recetas puedes hacer.</p>'}
        </main>
      </div>`;
  }

  // ---------- Lista de la compra
  const ORDEN_TIENDAS = [...D.tiendas, null];
  const redondeo = (v, u) => {
    if (v >= 1000) return num(v / 1000, 2) + (u === 'g' ? ' kg' : ' l');
    return (v >= 250 ? Math.round(v / 10) * 10 : v >= 20 ? Math.round(v / 5) * 5 : Math.round(v)) + ' ' + u;
  };
  const partesCant = (u) => {
    const partes = [];
    if (u.g) partes.push(redondeo(u.g, 'g'));
    if (u.ml) partes.push(redondeo(u.ml, 'ml'));
    if (u.ud) partes.push(fraccion(u.ud));
    if (u.lata) partes.push(fraccion(u.lata) + (u.lata > 1 ? ' latas' : ' lata'));
    return partes;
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
      const partes = partesCant(x.u);
      const soloUd = x.u.ud && partes.length === 1;
      return { ingrediente: x.ing, // «dientes de ajo», «hojas de laurel»: la línea dice en qué se cuenta; si no, el nombre del catálogo.
      nombre: !soloUd ? x.ing : x.lin && x.lin.nombre !== x.ing && x.lin.nombre.endsWith(' ' + x.ing) ? (x.u.ud > 1 ? x.lin.plural || x.lin.nombre : x.lin.nombre) : x.u.ud > 1 && i.plural ? i.plural : x.ing, cant: partes.join(' + '), u: x.u, tienda: i.tienda, pasillo: i.pasillo, orden: i.pasillo_orden ?? 99, de: [...x.de], hecho: null };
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
      ${x.cant ? `<span class="cant-compra num">${esc(x.cant)}</span>` : ''}${quien}${x.pendiente && est.sinRed ? `<span class="pendiente" role="img" aria-label="Pendiente de enviar">${ic('nubeNo')}</span>` : ''}
    </button></li>`;
  }
  function pantallaCompra() {
    const L = listaActual();
    const todos = L.items.map((x, k) => ({ x, k }));
    // Lo que acabas de marcar se queda tachado en su sitio un momento antes de irse al carro.
    const pendientes = todos.filter(({ x }) => !x.hecho || x.recien);
    const hechos = todos.filter(({ x }) => x.hecho && !x.recien);
    const porCoger = todos.filter(({ x }) => !x.hecho).length;
    const grupos = ORDEN_TIENDAS
      .map((t) => ({ t, xs: pendientes.filter(({ x }) => (x.tienda || null) === t).sort((a, b) => a.x.orden - b.x.orden || a.x.nombre.localeCompare(b.x.nombre, 'es')) }))
      .filter((g) => g.xs.length);
    return `
      <div class="pantalla">
        <header class="barra"><span class="hueco"></span><a class="boton texto" href="#compra-generar">${ic('cuadrante')}Hacer la lista</a></header>
        <div class="cabecera"><h1>Compra</h1></div>
        <main class="contenido">
          <div class="chips" role="group" aria-label="Listas" style="margin-top:8px">
            ${LISTAS.map((l) => `<button class="chip" data-accion="lista" data-valor="${l.id}" aria-pressed="${l.id === L.id}">${esc(l.nombre)}</button>`).join('')}
            <button class="chip-accion">${ic('mas')}Nueva lista</button>
          </div>
          <p class="estado-lista">${L.comun ? 'Compartida con Chon' : 'Solo tuya'} · ${porCoger} por coger${est.sinRed ? '' : ' · al día'}</p>
          ${est.sinRed ? `<p class="sin-red">${ic('nubeNo')}Sin conexión. Lo que marques se envía al volver.</p>` : ''}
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
          <p class="nota-ejemplo">Lista de ejemplo: «Semana del 14» sale del cuadrante de lunes a jueves, con las recetas reales. Para verla sin conexión, abre la página con ?red=no.</p>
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
    const nueva = `Semana del ${fechaDia(g.dias[0] ?? 0)}`;
    const destino = g.destino === 'nueva' ? { nombre: nueva } : LISTAS.find((l) => l.id === g.destino) || LISTAS[0];
    let tienda;
    return `
      <div class="pantalla sin-nav">
        <header class="barra"><a class="icono" href="#compra" aria-label="Volver a la lista">${ic('volver')}</a><h1 class="titulo">Hacer la lista</h1></header>
        <main class="contenido">
          <section><div class="seccion-cab"><h2>¿Qué días?</h2></div>
            <div class="dias" role="group" aria-label="Días">${DIAS.map((d, k) => `<button data-accion="dia" data-valor="${k}" aria-pressed="${g.dias.includes(k)}" aria-label="${d} ${fechaDia(k)}"><span aria-hidden="true">${d.slice(0, 2)}</span><b aria-hidden="true">${fechaDia(k)}</b></button>`).join('')}</div>
            <p class="suave" style="margin:10px 4px 0;font-size:14px">${resumen.length ? `De ${lista(resumen)}.${nSobras ? ' Las sobras no suman.' : ''}` : 'Esos días no hay nada que comprar.'}</p>
          </section>
          <section class="seccion"><div class="seccion-cab"><h2>¿A qué lista?</h2></div>
            <div class="chips envuelta" role="group" aria-label="Lista" style="margin-top:0">${LISTAS.map((l) => `<button class="chip" data-accion="gen-destino" data-valor="${l.id}" aria-pressed="${g.destino === l.id}">${esc(l.nombre)}</button>`).join('')}<button class="chip" data-accion="gen-destino" data-valor="nueva" aria-pressed="${g.destino === 'nueva'}">${ic('mas')}Nueva: ${esc(nueva)}</button></div>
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
            <p class="suave" style="margin-top:2px;font-size:13px">Cuenta lo planificado de los días que faltan.</p>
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

  // ---------- Añadir al cuadrante
  const frac0 = (x) => (x ? fraccion(x) : '0');
  const deEl = (m) => (LA[m].startsWith('el ') ? 'del ' + LA[m].slice(3) : 'de ' + LA[m]);
  const aEl = (m) => (LA[m].startsWith('el ') ? 'al ' + LA[m].slice(3) : 'a ' + LA[m]);
  const idxMomento = (m) => MOMENTOS.findIndex(([id]) => id === m);
  const antes = (x, dia, momento) => x.dia < dia || (x.dia === dia && idxMomento(x.momento) < idxMomento(momento));
  function iniciarAnadir(dia, momento, volver, receta, cuando = !!receta) {
    est.anadir = {
      dia, momento, volver, cuando, tipo: 'receta', buscar: '',
      receta: null, variante: null, para: { a: 1, c: 1 }, cocinas: null,
      ingrediente: null, cantidad: '', unidad: 'g', texto: '', kcal: '', quien: 'ambos',
    };
    if (receta) elegirReceta(receta);
  }
  function empezarAnadir(dia, momento, volver, receta) {
    iniciarAnadir(dia, momento, volver, receta);
    location.hash = 'anadir';
  }
  function elegirReceta(slug) {
    const s = est.anadir;
    const r = R[slug];
    s.receta = slug;
    s.variante = r.variantes[0].slug;
    s.para = r.rinde ? { a: 0.5, c: 0.5 } : { a: 1, c: 1 };
    s.cocinas = null; // Por defecto, solo lo que coméis (decisión del 15-12-2026); para tener sobras, se sube a mano.
  }
  function elegirAlimento(nombre) {
    const s = est.anadir;
    const i = CAT[nombre];
    const ud = i.equivalencias.find((e) => e.unidad === 'ud');
    s.ingrediente = nombre;
    s.unidad = ud ? 'ud' : 'g';
    s.cantidad = ud ? '1' : '100';
  }
  const kcalAlimento = (s) => (CAT[s.ingrediente].kcal * gramos(s.ingrediente, parseFloat(String(s.cantidad).replace(',', '.')) || 0, s.unidad)) / 100;

  function anadirResultadosHTML() {
    const s = est.anadir;
    const texto = s.buscar.trim();
    const q = normal(texto);
    if (s.tipo === 'receta') {
      const sobras = q ? [] : sobrasPendientes().filter((x) => antes(x, s.dia, s.momento));
      const rs = D.recetas.filter((r) => !q || normal(r.titulo).includes(q));
      // Últimas: las recetas que salen más tarde en el cuadrante, sin repetir.
      const ultimas = q ? [] : [...new Set(PLAN.filter((c) => c.tipo === 'receta').sort((a, b) => b.dia - a.dia).map((c) => c.receta))].slice(0, 3).map((x) => R[x]);
      const fila = (r) => `
            <button class="fila" data-accion="anadir-elegir" data-slug="${r.slug}">
              <span class="texto"><span class="t1" style="display:block">${esc(r.titulo)}</span><span class="t2" style="display:block">${tiempoLista(r, r.variantes[0])} · ${kcalLista(r, r.variantes[0])}</span></span>
            </button>`;
      return `
        ${sobras.length ? `<section class="seccion" style="margin-top:16px"><div class="seccion-cab"><h2>Sobras sin colocar</h2></div><div class="tarjeta">${sobras.map((x) => `
          <button class="fila" data-accion="anadir-sobras" data-slug="${x.receta}" data-valor="${x.dia}">
            <span class="texto"><span class="t1" style="display:block">${esc(R[x.receta].titulo)}</span><span class="t2" style="display:block">Quedan ${unidades(R[x.receta], x.quedan)}, ${deEl(x.momento)} del ${DIAS[x.dia].toLowerCase()}</span></span>
          </button>`).join('')}</div></section>` : ''}
        ${ultimas.length ? `<section class="seccion" style="margin-top:16px"><div class="seccion-cab"><h2>Últimas</h2></div><div class="tarjeta">${ultimas.map(fila).join('')}</div></section>` : ''}
        <section class="seccion" style="margin-top:16px"><div class="seccion-cab"><h2>${q ? 'Recetas' : 'Todas'}</h2></div>
          ${rs.length ? `<div class="tarjeta lista-recetas">${rs.map(fila).join('')}</div>` : `<p class="vacio-lista">Ninguna receta con «${esc(texto)}».</p>`}
        </section>`;
    }
    const habituales = [...new Set(PLAN.filter((c) => c.tipo === 'alimento').map((c) => c.ingrediente))];
    const is = q ? D.catalogo.filter((i) => i.se_compra !== false && normal(i.nombre).includes(q)).slice(0, 30) : habituales.map((n) => CAT[n]);
    return `
      <section class="seccion" style="margin-top:16px"><div class="seccion-cab"><h2>${q ? 'Del catálogo' : 'Habituales'}</h2></div>
        ${is.length ? `<div class="tarjeta">${is.map((i) => `
          <button class="fila" data-accion="anadir-alimento" data-valor="${esc(i.nombre)}">
            <span class="texto"><span class="t1" style="display:block">${esc(mayus(i.nombre))}</span><span class="t2 num" style="display:block">${num(i.kcal)} kcal por 100 g</span></span>
          </button>`).join('')}</div>` : `<div class="vacio-lista"><p>Ningún alimento con «${esc(texto)}».</p><button class="boton tonal" style="margin-top:14px" data-accion="nuevo" data-valor="${esc(texto)}" data-volver="anadir">${ic('mas')}Dar de alta «${esc(texto)}»</button></div>`}
      </section>`;
  }

  const quienHTML = (s) => `
    <section class="seccion"><div class="seccion-cab"><h2>¿Para quién?</h2></div>
      <div class="segmentado" role="group" aria-label="Para quién">${[['a', PERSONAS.a.nombre], ['c', PERSONAS.c.nombre], ['ambos', 'Los dos']].map(([k, t]) => `<button data-accion="anadir-quien" data-valor="${k}" aria-pressed="${s.quien === k}">${t}</button>`).join('')}</div>
    </section>`;

  function pantallaAnadir() {
    const s = est.anadir;
    if (!s) return pantallaSemana();
    let cuerpo = '';
    let pie = null;
    if ((s.tipo === 'receta' && !s.receta) || (s.tipo === 'alimento' && !s.ingrediente)) {
      cuerpo = `
        <label class="buscador" style="margin-top:16px">${ic('buscar')}<span class="sr">Buscar</span><input type="search" id="anadir-buscar" placeholder="${s.tipo === 'receta' ? 'Buscar receta' : 'Buscar alimento'}" value="${esc(s.buscar)}" autocomplete="off"></label>
        <div id="anadir-resultados">${anadirResultadosHTML()}</div>`;
    } else if (s.tipo === 'receta') {
      const r = R[s.receta];
      const va = variante(r, s.variante);
      const suma = s.para.a + s.para.c;
      const minimo = Math.ceil(suma);
      const cocinas = Math.max(s.cocinas ?? minimo, minimo);
      const sobran = cocinas - suma;
      cuerpo = `
        <div class="tarjeta" style="margin-top:16px"><div class="fila">
          <span class="texto"><span class="t1" style="display:block">${esc(r.titulo)}</span><span class="t2" style="display:block">${kcalLista(r, va)}</span></span>
          <button class="boton texto" data-accion="anadir-cambiar">Cambiar</button>
        </div></div>
        ${r.variantes.length > 1 ? `<div class="segmentado" style="margin-top:12px" role="group" aria-label="Cómo hacerla">${r.variantes.map((x) => `<button data-accion="anadir-variante" data-valor="${x.slug}" aria-pressed="${x.slug === va.slug}">${esc(x.nombre)}</button>`).join('')}</div>` : ''}
        <section class="seccion"><div class="seccion-cab"><h2>¿Para quién?</h2></div>
          <div class="tarjeta">${['a', 'c'].map((k) => `
            <div class="fila">
              <span class="avatar ${k} grande" aria-hidden="true">${PERSONAS[k].inicial}</span>
              <span class="texto"><span class="t1" style="display:block">${PERSONAS[k].nombre}</span><span class="t2" style="display:block">${s.para[k] ? unidades(r, s.para[k]) : 'No come'}</span></span>
              <div class="stepper">
                <button data-accion="anadir-menos" data-valor="${k}" aria-label="Menos para ${PERSONAS[k].nombre}"${s.para[k] <= 0 ? ' disabled' : ''}>${ic('menos')}</button>
                <strong aria-live="polite">${frac0(s.para[k])}</strong>
                <button data-accion="anadir-mas" data-valor="${k}" aria-label="Más para ${PERSONAS[k].nombre}">${ic('mas')}</button>
              </div>
            </div>`).join('')}</div>
        </section>
        <section class="seccion"><div class="seccion-cab"><h2>Cocinas</h2></div>
          <div class="tarjeta raciones-tarjeta" style="margin-top:0">
            <div><h2>${unidades(r, cocinas)}</h2><p>${sobran > 0 ? `Sobra${sobran > 1 ? 'n' : ''} ${frac0(sobran)}: quedan para colocar en otro hueco.` : 'Sin sobras.'}</p></div>
            <div class="stepper">
              <button data-accion="anadir-menos" data-valor="cocinas" aria-label="Cocinar menos"${cocinas <= minimo ? ' disabled' : ''}>${ic('menos')}</button>
              <strong aria-live="polite">${frac0(cocinas)}</strong>
              <button data-accion="anadir-mas" data-valor="cocinas" aria-label="Cocinar más">${ic('mas')}</button>
            </div>
          </div>
        </section>`;
      pie = { listo: suma > 0 };
    } else if (s.tipo === 'alimento') {
      const i = CAT[s.ingrediente];
      const us = [...new Set(['g', ...i.equivalencias.map((e) => e.unidad)])].slice(0, 3);
      cuerpo = `
        <div class="tarjeta" style="margin-top:16px"><div class="fila">
          <span class="texto"><span class="t1" style="display:block">${esc(mayus(i.nombre))}</span><span class="t2 num" style="display:block">${num(i.kcal)} kcal por 100 g</span></span>
          <button class="boton texto" data-accion="anadir-cambiar">Cambiar</button>
        </div></div>
        <section class="seccion"><div class="seccion-cab"><h2>Cantidad</h2><span class="suave num" id="anadir-kcal-calc" style="font-size:14px">≈ ${num(kcalAlimento(s))} kcal</span></div>
          <div class="cantidad-ed">
            <input class="entrada num" id="anadir-cantidad" inputmode="decimal" value="${esc(s.cantidad)}" aria-label="Cantidad">
            <div class="segmentado" role="group" aria-label="Unidad">${us.map((u) => `<button data-accion="anadir-unidad" data-valor="${u}" aria-pressed="${u === s.unidad}">${u === 'ud' ? 'unidad' : esc(u)}</button>`).join('')}</div>
          </div>
        </section>
        ${quienHTML(s)}`;
      pie = { listo: parseFloat(String(s.cantidad).replace(',', '.')) > 0 };
    } else {
      const fuera = s.tipo === 'fuera';
      cuerpo = `
        <label class="campo"><span>${fuera ? 'Dónde' : 'Qué'}</span><input id="anadir-texto" value="${esc(s.texto)}" placeholder="${fuera ? 'Restaurante, en casa de mis padres…' : 'Lo que haya, un bocadillo…'}" autocomplete="off"></label>
        <label class="campo"><span>Kcal aproximadas</span><span class="con-sufijo"><input id="anadir-kcal" class="num" inputmode="numeric" value="${esc(s.kcal)}" placeholder="Opcional"><span class="sufijo">kcal</span></span><small>Si no las sabes, el día cuenta sin esta comida.</small></label>
        ${quienHTML(s)}`;
      pie = { listo: !!s.texto.trim() };
    }
    return `
      <div class="pantalla sin-nav">
        <header class="barra"><a class="icono" href="#${s.volver}" aria-label="Cancelar">${ic('cerrar')}</a><h1 class="titulo">Añadir</h1></header>
        <main class="contenido">
          ${s.cuando ? `
            <section><div class="seccion-cab"><h2>¿Cuándo?</h2></div>
              <div class="dias" role="group" aria-label="Día">${DIAS.map((d, k) => `<button data-accion="anadir-dia" data-valor="${k}" aria-pressed="${s.dia === k}" aria-label="${d} ${fechaDia(k)}"><span aria-hidden="true">${d.slice(0, 2)}</span><b aria-hidden="true">${fechaDia(k)}</b></button>`).join('')}</div>
              <div class="chips envuelta" role="group" aria-label="Momento">${MOMENTOS.map(([id, n]) => `<button class="chip" data-accion="anadir-momento" data-valor="${id}" aria-pressed="${s.momento === id}">${n}</button>`).join('')}</div>
            </section>` : `<button class="cuando" data-accion="anadir-cuando" aria-label="Cambiar el día o el momento">${ic('semana')}<span class="texto"><b>${NOMBRE_MOMENTO[s.momento]}</b> del ${DIAS[s.dia].toLowerCase()} ${fechaDia(s.dia)}</span><span class="cambiar" aria-hidden="true">Cambiar</span></button>`}
          <div class="segmentado" style="margin-top:16px" role="group" aria-label="Qué añades">${[['receta', 'Receta'], ['alimento', 'Alimento'], ['fuera', 'Fuera'], ['libre', 'Otro']].map(([k, t]) => `<button data-accion="anadir-tipo" data-valor="${k}" aria-pressed="${s.tipo === k}">${t}</button>`).join('')}</div>
          ${cuerpo}
        </main>
      </div>
      ${pie ? `<div class="pie"><div><button class="boton grande" data-accion="anadir-guardar"${pie.listo ? '' : ' disabled'}>Añadir ${aEl(s.momento)} del ${DIAS[s.dia].toLowerCase()}</button></div></div>` : ''}`;
  }
  function guardarAnadir() {
    const s = est.anadir;
    const com = s.quien === 'ambos' ? { a: 1, c: 1 } : { [s.quien]: 1 };
    let cosa;
    if (s.tipo === 'receta') {
      const suma = s.para.a + s.para.c;
      cosa = { tipo: 'receta', receta: s.receta, variante: s.variante, cocinadas: Math.max(s.cocinas ?? Math.ceil(suma), Math.ceil(suma)), comensales: Object.fromEntries(Object.entries(s.para).filter(([, v]) => v > 0)) };
    } else if (s.tipo === 'alimento') cosa = { tipo: 'alimento', ingrediente: s.ingrediente, cantidad: parseFloat(String(s.cantidad).replace(',', '.')), unidad: s.unidad, comensales: com };
    else cosa = { tipo: s.tipo, texto: s.texto.trim(), kcal: parseFloat(s.kcal) || null, comensales: com };
    const nueva = { dia: s.dia, momento: s.momento, ...cosa };
    PLAN.push(nueva);
    if (s.volver === 'semana') est.irA = 'sec-dia-' + s.dia;
    location.hash = s.volver;
    mostrarAviso(`Añadido ${aEl(s.momento)} del ${DIAS[s.dia].toLowerCase()}`, () => PLAN.splice(PLAN.indexOf(nueva), 1));
  }
  function colocarSobras(slug, desde, dia, momento) {
    const origen = PLAN.find((c) => c.tipo === 'receta' && c.receta === slug && c.dia === desde);
    const quedan = quedanDe(origen);
    const nueva = { dia, momento, tipo: 'sobras', receta: slug, variante: origen.variante, comensales: quedan >= 2 ? { a: 1, c: 1 } : { [YO]: Math.min(1, quedan) } };
    PLAN.push(nueva);
    return nueva;
  }

  // ---------- Colocar sobras
  function pantallaSobras() {
    const ps = sobrasPendientes();
    return `
      <div class="pantalla sin-nav">
        <header class="barra"><a class="icono" href="#semana" aria-label="Volver a la semana">${ic('volver')}</a><h1 class="titulo">Colocar sobras</h1></header>
        <main class="contenido">
          ${ps.length ? ps.map((x) => {
            const r = R[x.receta];
            const tipos = ['desayuno', 'merienda'].includes(x.momento) ? [x.momento] : ['comida', 'cena'];
            // Primero los huecos libres de los días siguientes; si no hay, los siguientes aunque ya tengan algo (en un hueco caben varias cosas).
            const siguientes = [];
            for (let d = Math.max(x.dia, HOY); d < 7; d++) for (const m of tipos) if (!antes({ dia: d, momento: m }, x.dia, x.momento) && !(d === x.dia && m === x.momento)) siguientes.push([d, m]);
            const libre = ([d, m]) => !PLAN.some((c) => c.dia === d && c.momento === m && mio(c));
            const huecos = [...siguientes.filter(libre), ...siguientes.filter((h) => !libre(h))];
            const k = `${x.receta}|${x.dia}`;
            const vistos = est.sobrasTodas.has(k) ? huecos : huecos.slice(0, 4);
            return `<section class="seccion">
              <div class="seccion-cab"><h2>${esc(r.titulo)}</h2></div>
              <p class="suave" style="margin:-4px 4px 10px;font-size:14px">Quedan ${unidades(r, x.quedan)}, ${deEl(x.momento)} del ${DIAS[x.dia].toLowerCase()}.</p>
              ${huecos.length ? `<div class="chips envuelta" style="margin-top:0">${vistos.map(([d, m]) => `<button class="chip" data-accion="colocar" data-slug="${x.receta}" data-valor="${x.dia}|${d}|${m}">${ic('mas')}${NOMBRE_MOMENTO[m]} del ${DIAS[d].toLowerCase()}</button>`).join('')}
                ${vistos.length < huecos.length ? `<button class="chip-accion" data-accion="sobras-mas" data-valor="${k}">Más huecos</button>` : ''}</div>` : '<p class="suave" style="margin:0 4px;font-size:14px">No quedan huecos esta semana.</p>'}
              <div class="acciones-sobra"><button class="boton texto" data-accion="sobras-fuera" data-valor="${k}|congelador">Al congelador</button><button class="boton texto" data-accion="sobras-fuera" data-valor="${k}|acabadas">Ya no quedan</button></div>
            </section>`;
          }).join('') : '<p class="vacio-lista">No quedan sobras por colocar.</p>'}
          <p class="nota-ejemplo">Colocar sobras no suma nada a la lista de la compra.</p>
        </main>
      </div>`;
  }

  // ---------- Retocar receta
  const plano = (t) => t.replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1');
  const UNIDADES = [['', 'ud'], ['g', 'g'], ['kg', 'kg'], ['ml', 'ml'], ['l', 'l'], ['cda', 'cda'], ['cdta', 'cdta'], ['pizca', 'pizca'], ['lata', 'lata']];
  const palabras = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);
  const contador = (t, max, siempre) => {
    const n = palabras(t);
    if (!siempre && n <= max) return '';
    return siempre ? `${n} de ${max} palabras` : `${n} palabras: ¿son dos pasos?`;
  };
  function pantallaRetocar(slug) {
    const r = R[slug];
    if (!r) return pantallaRecetas();
    const e = estadoReceta(slug);
    const va = variante(r, e.variante);
    const ls = r.ingredientes.filter((l) => deVariante(l, va.slug));
    const ps = pasos(r, va.slug);
    const notas = r.notas.filter((n) => deVariante(n, va.slug));
    let grupo = '';
    const campoMin = (t, v) => `<label class="campo"><span>${t}</span><span class="con-sufijo"><input class="num" inputmode="numeric" value="${v}"><span class="sufijo">min</span></span></label>`;
    return `
      <div class="pantalla sin-nav">
        <header class="barra"><button class="icono" data-accion="retocar-cerrar" data-slug="${slug}" aria-label="Cerrar sin guardar">${ic('cerrar')}</button><h1 class="titulo">Retocar</h1></header>
        <main class="contenido">
          <div class="tarjeta" style="margin-top:4px"><button class="fila foto-fila">${ic('camara')}<span class="texto t1">Añadir foto</span></button></div>
          <label class="campo"><span>Título</span><input value="${esc(r.titulo)}"></label>
          <label class="campo"><span>Descripción</span><textarea rows="2" data-contar="20" data-siempre="1">${esc(r.descripcion)}</textarea><small${palabras(r.descripcion) > 20 ? ' class="pasado"' : ''}>${contador(r.descripcion, 20, true)}</small></label>
          ${r.variantes.length > 1 ? `
            <section class="seccion"><div class="seccion-cab"><h2>Forma</h2></div>
              <div class="segmentado" role="group" aria-label="Forma que retocas">${r.variantes.map((x) => `<button data-accion="variante" data-slug="${slug}" data-valor="${x.slug}" aria-pressed="${x.slug === va.slug}">${esc(x.nombre)}</button>`).join('')}</div>
              <p class="suave" style="margin:8px 4px 0;font-size:13px">Lo que comparten las dos formas cambia en ambas.</p>
            </section>` : ''}
          <section class="seccion"><div class="seccion-cab"><h2>Tiempos</h2></div>
            <div class="rejilla-3">${campoMin('Preparación', va.preparacion)}${campoMin('Cocción', va.coccion)}${campoMin('Reposo', va.reposo)}</div>
            <div class="tarjeta raciones-tarjeta">
              <div><h2>${r.rinde ? 'Rinde' : 'Raciones'}</h2><p>${r.rinde ? `${unidades(r, va.raciones)}${r.porciones ? `, en ${r.porciones} porciones` : ''}` : 'Para las que están escritas las cantidades'}</p></div>
              <div class="stepper"><button aria-label="Una menos">${ic('menos')}</button><strong>${va.raciones}</strong><button aria-label="Una más">${ic('mas')}</button></div>
            </div>
            <div class="segmentado" style="margin-top:12px" role="group" aria-label="Dificultad">${Object.entries(DIFICULTAD).map(([k, t]) => `<button aria-pressed="${k === va.dificultad}">${t}</button>`).join('')}</div>
          </section>
          <section class="seccion"><div class="seccion-cab"><h2>Ingredientes</h2></div>
            <ul class="tarjeta lista-edicion">${ls.map((l) => {
              const cab = (l.grupo || '') !== grupo ? `<li class="grupo-ed">${esc(l.grupo || 'Sin grupo')}</li>` : '';
              grupo = l.grupo || '';
              return cab + `<li><input class="cant-ed num" inputmode="decimal" value="${l.cantidad == null ? '' : Number.isInteger(l.cantidad) ? l.cantidad : fraccion(l.cantidad)}" aria-label="Cantidad de ${esc(l.nombre)}" placeholder="—"><select class="uni-ed" aria-label="Unidad de ${esc(l.nombre)}">${UNIDADES.map(([v, t]) => `<option value="${v}"${(l.unidad || '') === v ? ' selected' : ''}>${t}</option>`).join('')}</select><textarea class="nom-ed" rows="1" aria-label="Ingrediente">${esc(l.nombre)}</textarea><button class="icono" aria-label="Quitar ${esc(l.nombre)}">${ic('cerrar')}</button></li>`;
            }).join('')}</ul>
            <button class="boton texto" style="margin-top:4px">${ic('mas')}Añadir ingrediente</button>
          </section>
          <section class="seccion"><div class="seccion-cab"><h2>Pasos</h2></div>
            ${ORDEN_FASES.filter((f) => ps.some((p) => p.fase === f)).map((f) => `
              <h3 class="fase">${FASES[f]}</h3>
              <ol>${ps.filter((p) => p.fase === f).map((p) => `
                <li class="paso-ed"><span class="bola" aria-hidden="true">${p.n}</span>
                  <label class="campo"><span class="sr">Paso ${p.n}</span><textarea rows="2" data-contar="25">${esc(plano(p.texto))}</textarea><small class="pasado">${contador(plano(p.texto), 25)}</small></label>
                </li>`).join('')}</ol>`).join('')}
            <button class="boton texto" style="margin-top:4px">${ic('mas')}Añadir paso</button>
          </section>
          <section class="seccion"><div class="seccion-cab"><h2>Notas</h2><span class="suave num" style="font-size:14px">${notas.length} de 3</span></div>
            ${notas.map((n) => `<div class="nota-ed"><span class="chip">${ic(NOTA_ICONO[n.etiqueta] || 'bombilla')}${ETIQUETAS[n.etiqueta]}</span><label class="campo" style="margin-top:6px"><span class="sr">Nota</span><textarea rows="2">${esc(n.texto)}</textarea></label></div>`).join('')}
            ${notas.length < 3 ? `<button class="boton texto" style="margin-top:4px">${ic('mas')}Añadir nota</button>` : ''}
          </section>
        </main>
      </div>
      <div class="pie"><div><button class="boton grande" data-accion="retocar-guardar" data-slug="${slug}">Guardar cambios</button></div></div>`;
  }

  // ---------- Nuevo ingrediente (ejemplo real: hummus, valores de Mercadona vía mercaapi)
  const PROPUESTAS = [
    { nombre: 'Hummus de garbanzos Hacendado receta clásica', kcal: 311, p: 6, h: 11.1, g: 25.8, envase: ['tarrina', 240] },
    { nombre: 'Hummus de garbanzos Hacendado con pimiento del piquillo asado', kcal: 313, p: 5.7, h: 10.7, g: 26, envase: ['tarrina', 240] },
    { nombre: 'Hummus de garbanzos Hacendado con olivas de kalamata', kcal: 307, p: 5.9, h: 11.1, g: 25.4, envase: ['tarrina', 240] },
  ];
  // En el prototipo solo hay propuestas para el hummus; en la app saldrán de mercaapi según el nombre.
  const propuestasDe = (nombre) => (normal(nombre).includes('hummus') ? PROPUESTAS : []);
  const decimal = (v) => parseFloat(String(v).replace(',', '.'));
  function nuevoIng(nombre, volver) {
    const hay = propuestasDe(nombre).length > 0;
    // El pasillo sale de la categoría del producto en Mercadona («Platos preparados fríos» → el pasillo nuestro más parecido).
    return { nombre, volver, editar: null, elegida: hay ? 0 : null, mano: { kcal: '', p: '', h: '', g: '' }, tienda: 'Mercadona', pasillo: hay ? 'Charcutería y quesos' : null, propuesto: hay, cambiarPasillo: false, equivalencias: null };
  }
  function editarIng(slug) {
    const i = CAT[ING_SLUG[slug]];
    return { nombre: i.nombre, volver: 'ingrediente-' + slug, editar: slug, elegida: 'mano', mano: { kcal: String(i.kcal), p: num(i.proteinas, 1), h: num(i.hidratos, 1), g: num(i.grasas, 1) }, tienda: i.tienda, pasillo: i.pasillo, propuesto: false, cambiarPasillo: false, equivalencias: i.equivalencias };
  }
  // Si las kcal no cuadran con 4·P + 4·H + 9·G (más de un 15 %), seguramente hay un número mal copiado.
  function avisoKcal(m) {
    const [k, p, h, g] = [m.kcal, m.p, m.h, m.g].map(decimal);
    if ([k, p, h, g].some((v) => isNaN(v))) return '';
    const calc = 4 * p + 4 * h + 9 * g;
    return calc && Math.abs(k - calc) / calc > 0.15 ? `Con esos valores salen unas ${num(calc)} kcal. Revisa la etiqueta.` : '';
  }
  function puedeGuardarNuevo(s) {
    const manual = s.editar || s.elegida === 'mano';
    return !!s.nombre.trim() && (manual ? ['kcal', 'p', 'h', 'g'].every((k) => !isNaN(decimal(s.mano[k]))) : typeof s.elegida === 'number');
  }
  function pantallaNuevoIngrediente() {
    if (!est.nuevo) est.nuevo = nuevoIng('hummus', 'ingredientes');
    const s = est.nuevo;
    const props = s.editar ? [] : propuestasDe(s.nombre);
    const x = typeof s.elegida === 'number' ? props[s.elegida] : null;
    const pasillos = D.pasillos.filter((p) => p.tienda === s.tienda);
    const verChips = s.cambiarPasillo || !s.pasillo;
    const equivs = s.equivalencias || (x ? [{ unidad: x.envase[0], gramos: x.envase[1] }, { unidad: 'cda', gramos: 15 }] : []);
    const manoHTML = `<div class="rejilla-4">${[['kcal', 'kcal', '0'], ['p', 'Proteínas', '0 g'], ['h', 'Hidratos', '0 g'], ['g', 'Grasas', '0 g']].map(([k, t, ph]) => `<label class="campo"><span>${t}</span><input class="num" id="nuevo-${k}" inputmode="decimal" placeholder="${ph}" value="${esc(s.mano[k])}"></label>`).join('')}</div><p class="aviso-campo" id="nuevo-aviso" role="status">${avisoKcal(s.mano)}</p>`;
    const ayuda = props.length ? 'Propuestas de las etiquetas de Mercadona.' : s.nombre.trim() ? 'No hay ninguna etiqueta de Mercadona con ese nombre. Si es fresco, los valores salen de BEDCA.' : 'Escribe el nombre y te propongo los valores de las etiquetas de Mercadona.';
    return `
      <div class="pantalla sin-nav">
        <header class="barra"><a class="icono" href="#${s.volver}" aria-label="Cerrar sin guardar">${ic('cerrar')}</a><h1 class="titulo">${s.editar ? 'Retocar ingrediente' : 'Nuevo ingrediente'}</h1></header>
        <main class="contenido">
          <label class="campo" style="margin-top:4px"><span>Nombre</span><input id="nuevo-nombre" value="${esc(s.nombre)}" autocomplete="off"><small>Como dirías que lo tienes en la nevera.</small></label>
          <section class="seccion"><div class="seccion-cab"><h2>Valores por 100 g</h2><span class="suave" style="font-size:14px">aproximados</span></div>
            ${s.editar ? manoHTML : `
            <div class="tarjeta" role="radiogroup" aria-label="De dónde salen">
              ${props.map((y, k) => `<button class="opcion" role="radio" aria-checked="${s.elegida === k}" data-accion="nuevo-elegir" data-valor="${k}"><span class="radio" aria-hidden="true"></span><span class="texto"><span class="t1" style="display:block">${esc(y.nombre)}</span><span class="t2 num" style="display:block">${num(y.kcal)} kcal · ${num(y.p, 1)} g proteínas · ${num(y.h, 1)} g hidratos · ${num(y.g, 1)} g grasas</span></span></button>`).join('')}
              <button class="opcion" role="radio" aria-checked="${s.elegida === 'mano'}" data-accion="nuevo-elegir" data-valor="mano"><span class="radio" aria-hidden="true"></span><span class="texto"><span class="t1" style="display:block">Escribirlos a mano</span><span class="t2" style="display:block">De la etiqueta, si es de otra marca</span></span></button>
            </div>
            ${s.elegida === 'mano' ? manoHTML : ''}
            <p class="suave" style="margin:8px 4px 0;font-size:13px">${ayuda}</p>`}
          </section>
          <section class="seccion"><div class="seccion-cab"><h2>Dónde se compra</h2></div>
            <div class="segmentado" role="group" aria-label="Tienda">${D.tiendas.map((t) => `<button data-accion="nuevo-tienda" data-valor="${esc(t)}" aria-pressed="${s.tienda === t}">${esc(t)}</button>`).join('')}</div>
            ${!verChips ? `<div class="tarjeta" style="margin-top:12px"><div class="fila"><span class="texto"><span class="t1" style="display:block">${esc(s.pasillo)}</span><span class="t2" style="display:block">${s.propuesto ? 'Por su categoría en Mercadona' : 'Pasillo'}</span></span><button class="boton texto" data-accion="nuevo-cambiar-pasillo">Cambiar</button></div></div>`
              : pasillos.length ? `<div class="chips envuelta" role="group" aria-label="Pasillo">${pasillos.map((p) => `<button class="chip" data-accion="nuevo-pasillo" data-valor="${esc(p.nombre)}" aria-pressed="${s.pasillo === p.nombre}">${esc(p.nombre)}</button>`).join('')}</div>` : '<p class="suave" style="margin:10px 4px 0;font-size:14px">Esta tienda no tiene pasillos: sale todo junto.</p>'}
          </section>
          <section class="seccion"><div class="seccion-cab"><h2>Equivalencias</h2></div>
            ${equivs.length ? `<div class="tarjeta">${equivs.map((e) => `<div class="fila"><span class="texto">1 ${e.unidad === 'ud' ? 'unidad' : esc(e.unidad)}</span><span class="final num">≈ ${num(e.gramos, 1)} g</span></div>`).join('')}</div>` : ''}
            <button class="boton texto" style="margin-top:4px">${ic('mas')}Añadir equivalencia</button>
          </section>
          ${s.editar ? '' : '<p class="nota-ejemplo">Ejemplo real: las propuestas del hummus son de mercaapi (etiquetas de Hacendado). En el prototipo solo hay propuestas para el hummus.</p>'}
        </main>
      </div>
      <div class="pie"><div><button class="boton grande" data-accion="nuevo-guardar"${puedeGuardarNuevo(s) ? '' : ' disabled'}>${s.editar ? 'Guardar cambios' : `Guardar «${esc(s.nombre.trim() || '…')}»`}</button></div></div>`;
  }
  function guardarNuevo() {
    const s = est.nuevo;
    const props = s.editar ? [] : propuestasDe(s.nombre);
    const x = typeof s.elegida === 'number' ? props[s.elegida] : null;
    const vals = x ? { kcal: x.kcal, proteinas: x.p, hidratos: x.h, grasas: x.g } : { kcal: decimal(s.mano.kcal), proteinas: decimal(s.mano.p), hidratos: decimal(s.mano.h), grasas: decimal(s.mano.g) };
    const nombre = s.nombre.trim();
    const sitio = { tienda: s.tienda, pasillo: s.pasillo, pasillo_orden: D.pasillos.find((p) => p.tienda === s.tienda && p.nombre === s.pasillo)?.orden ?? 99 };
    est.nuevo = null;
    if (s.editar) {
      const i = CAT[ING_SLUG[s.editar]];
      const antes = i.nombre;
      Object.assign(i, vals, sitio);
      if (nombre !== antes) {
        delete CAT[antes]; delete ING_SLUG[s.editar];
        i.nombre = nombre; CAT[nombre] = i; ING_SLUG[slugIng(nombre)] = nombre;
        for (const r of D.recetas) for (const l of r.ingredientes) if (l.ingrediente === antes) l.ingrediente = nombre;
      }
      location.hash = 'ingrediente-' + slugIng(nombre);
      mostrarAviso('Cambios guardados');
      return;
    }
    const i = { nombre, plural: nombre, basico: false, se_compra: true, ...vals, fuente: x ? 'mercadona' : 'etiqueta', fuente_detalle: x?.nombre || null, ...sitio, equivalencias: x ? [{ unidad: x.envase[0], gramos: x.envase[1] }, { unidad: 'cda', gramos: 15 }] : [] };
    D.catalogo.push(i);
    CAT[nombre] = i;
    ING_SLUG[slugIng(nombre)] = nombre;
    // Vuelve a donde estabas; si venías de añadir al cuadrante, con el alimento ya elegido.
    if (s.volver === 'anadir' && est.anadir) { est.anadir.tipo = 'alimento'; est.anadir.buscar = ''; elegirAlimento(nombre); location.hash = 'anadir'; }
    else location.hash = 'ingrediente-' + slugIng(nombre);
    mostrarAviso(`${mayus(nombre)}, guardado en los ingredientes`);
  }

  // ---------- Cuenta
  function pantallaCuenta() {
    return `
      <div class="pantalla sin-nav">
        <header class="barra"><a class="icono" href="#hoy" aria-label="Volver a Hoy">${ic('volver')}</a><h1 class="titulo">Cuenta</h1></header>
        <main class="contenido">
          <div class="perfil"><span class="avatar a enorme" aria-hidden="true">${PERSONAS[YO].inicial}</span><div><p class="t1">${PERSONAS[YO].nombre}</p><p class="t2">Cuenta de Tandem</p></div></div>
          <section class="seccion"><div class="seccion-cab"><h2>Tema</h2></div>
            <div class="segmentado" role="group" aria-label="Tema">${[['sistema', 'Automático'], ['claro', 'Claro'], ['oscuro', 'Oscuro']].map(([k, t]) => `<button data-accion="tema" data-valor="${k}" aria-pressed="${est.tema === k}">${t}</button>`).join('')}</div>
          </section>
          <section class="seccion"><div class="seccion-cab"><h2>Avisos en este móvil</h2></div>
            <div class="tarjeta">
              <div class="fila"><span class="texto"><span class="t1" style="display:block">La víspera</span><span class="t2" style="display:block">Por la noche, si mañana toca preparar algo el día antes</span></span><button class="interruptor" role="switch" aria-checked="${est.avisos.vispera}" data-accion="aviso" data-valor="vispera" aria-label="Aviso la víspera"></button></div>
              <div class="fila"><span class="texto"><span class="t1" style="display:block">Temporizadores</span><span class="t2" style="display:block">Suenan aunque el móvil esté bloqueado</span></span><button class="interruptor" role="switch" aria-checked="${est.avisos.temporizadores}" data-accion="aviso" data-valor="temporizadores" aria-label="Avisos de los temporizadores"></button></div>
            </div>
          </section>
          <section class="seccion"><div class="tarjeta"><a class="fila salir" href="#entrar">Cerrar sesión</a></div></section>
        </main>
      </div>`;
  }

  // ---------- Entrar
  function pantallaEntrar() {
    return `
      <div class="entrar">
        <div class="marca-app"><span class="logo" aria-hidden="true">${ic('olla')}</span><h1>Chup Chup</h1><p>Entra con tu cuenta de Tandem.</p></div>
        ${est.sinRed ? `<p class="sin-red" style="justify-content:center">${ic('nubeNo')}Sin conexión: el recetario guardado sigue disponible.</p>` : ''}
        <form class="formulario" data-form="entrar" novalidate>
          <label class="campo"><span>Correo</span><input type="email" id="entrar-correo" autocomplete="username" inputmode="email" autocapitalize="off"></label>
          <label class="campo"><span>Contraseña</span><span class="con-boton"><input type="password" id="entrar-clave" autocomplete="current-password"><button type="button" class="icono" data-accion="ver-clave" aria-label="Mostrar la contraseña">${ic('ojo')}</button></span></label>
          <p class="error" id="entrar-error" role="alert"></p>
          <button class="boton grande" type="submit">Entrar</button>
        </form>
        <a class="boton texto" href="#recetas">Ver el recetario sin entrar</a>
      </div>`;
  }

  // ---------- Pintar y navegar
  const RUTAS = {
    hoy: ['Hoy', pantallaHoy], semana: ['Semana', pantallaSemana], recetas: ['Recetario', pantallaRecetas], ingredientes: ['Ingredientes', pantallaIngredientes],
    nevera: ['Con lo que tengo', pantallaNevera], compra: ['Compra', pantallaCompra], 'compra-generar': ['Hacer la lista', pantallaGenerar], comido: ['Lo comido', pantallaComido],
    anadir: ['Añadir', pantallaAnadir], sobras: ['Colocar sobras', pantallaSobras], 'nuevo-ingrediente': ['Nuevo ingrediente', pantallaNuevoIngrediente],
    cuenta: ['Cuenta', pantallaCuenta], entrar: ['Entrar', pantallaEntrar],
  };
  function pintar() {
    const h = location.hash.slice(1) || 'hoy';
    let titulo;
    if (h.startsWith('receta-')) { app.innerHTML = pantallaReceta(h.slice(7)); titulo = R[h.slice(7)]?.titulo; }
    else if (h.startsWith('cocinar-')) { app.innerHTML = pantallaCocina(h.slice(8)); titulo = R[h.slice(8)]?.titulo; }
    // Enlaces directos del prototipo: #anadir (hueco del miércoles) y #anadir-<receta> (cena del sábado, con la receta elegida).
    else if (h === 'anadir' || h.startsWith('anadir-')) {
      if (h !== 'anadir') iniciarAnadir(5, 'cena', 'semana', R[h.slice(7)] ? h.slice(7) : null, false);
      else if (!est.anadir) iniciarAnadir(2, 'almuerzo', 'semana', null);
      app.innerHTML = pantallaAnadir();
      titulo = 'Añadir';
    }
    else if (h.startsWith('retocar-')) { app.innerHTML = pantallaRetocar(h.slice(8)); titulo = 'Retocar · ' + (R[h.slice(8)]?.titulo || ''); }
    else if (h.startsWith('ingrediente-')) { app.innerHTML = pantallaIngrediente(h.slice(12)); titulo = mayus(ING_SLUG[h.slice(12)] || 'Ingredientes'); }
    else if (h.startsWith('editar-ingrediente-') && ING_SLUG[h.slice(19)]) {
      if (est.nuevo?.editar !== h.slice(19)) est.nuevo = editarIng(h.slice(19));
      app.innerHTML = pantallaNuevoIngrediente();
      titulo = 'Retocar ingrediente';
    }
    else { const [t, f] = RUTAS[h] || RUTAS.hoy; app.innerHTML = f(); titulo = t; }
    document.title = 'Chup Chup · ' + (titulo || 'Hoy');
    capas.innerHTML = capasHTML();
    document.body.style.overflow = est.hoja || est.dialogo ? 'hidden' : '';
    colocarFlotantes();
  }
  window.addEventListener('hashchange', () => {
    est.hoja = null;
    est.dialogo = null;
    if (location.hash.startsWith('#retocar-')) est.retocado = false;
    if (!location.hash.startsWith('#nuevo-ingrediente') && !location.hash.startsWith('#editar-ingrediente-')) est.nuevo = null;
    pintar();
    // Tras añadir algo, la vista va a ese día y lo marca un momento.
    const ir = est.irA && document.getElementById(est.irA);
    est.irA = null;
    if (ir) { ir.scrollIntoView({ block: 'center' }); ir.classList.add('resaltado'); }
    else window.scrollTo(0, 0);
    // El botón «Nuevo ingrediente» abre el formulario vacío, listo para escribir.
    if (location.hash === '#nuevo-ingrediente' && est.nuevo && !est.nuevo.nombre) document.getElementById('nuevo-nombre')?.focus();
  });
  addEventListener('resize', colocarFlotantes);
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || !(est.hoja || est.dialogo)) return;
    if (est.dialogo) est.dialogo = null; else est.hoja = null;
    pintar();
    if (est.volverFoco) document.querySelector(est.volverFoco)?.focus({ preventScroll: true });
  });
  // Al abrir una hoja o un diálogo, el foco va a su título; al cerrarla, vuelve a lo que la abrió.
  const ABREN = ['cosa', 'hoja-fases', 'hoja-reloj', 'terminar-cocina', 'retocar-cerrar'];
  const CIERRAN = ['cerrar-hoja', 'dialogo-no', 'cosa-mover-ok', 'cosa-quitar', 'reloj-quitar', 'ir-paso'];

  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-accion]');
    if (!b) return;
    const { accion, valor, slug } = b.dataset;
    const c = est.cocina;
    if (ABREN.includes(accion)) est.volverFoco = b.closest('.hoja, .dialogo') ? null : `[data-accion="${accion}"]` + (valor != null ? `[data-valor="${valor}"]` : '');
    if (accion === 'deshacer') {
      const f = avisoDeshacer;
      avisoEl.hidden = true;
      avisoDeshacer = null;
      f?.();
      pintar();
      return;
    }
    if (accion === 'dialogo-si') { const f = est.dialogo?.alSi; est.dialogo = null; pintar(); f?.(); return; }
    let hecho = false;
    if (accion === 'retocar-cerrar') {
      if (!est.retocado) { location.hash = 'receta-' + slug; return; }
      est.dialogo = { titulo: '¿Descartar los cambios?', texto: 'Lo que has cambiado en la receta no se guarda.', no: 'Seguir editando', si: 'Descartar', alSi: () => { est.retocado = false; location.hash = 'receta-' + slug; } };
      hecho = true;
    }
    else if (accion === 'retocar-guardar') { est.retocado = false; location.hash = 'receta-' + slug; mostrarAviso('Cambios guardados'); return; }
    else if (accion === 'ir-reloj') {
      const x = est.relojes.find((y) => clave(y) === valor);
      if (!x) return;
      const r = R[x.slug];
      const ps = pasos(r, variante(r, x.variante).slug);
      est.cocina = { slug: x.slug, variante: x.variante, raciones: c?.slug === x.slug ? c.raciones : estadoReceta(x.slug).raciones, paso: Math.max(0, ps.findIndex((p) => p.i === x.paso)) };
      location.hash = 'cocinar-' + x.slug;
      return;
    }
    else if (accion === 'terminar-cocina') {
      delete est.seguir[c.slug];
      const sobra = sobrasPendientes().find((s) => s.receta === c.slug);
      if (!sobra) { location.hash = 'receta-' + c.slug; mostrarAviso('Receta terminada'); return; }
      est.hoja = { tipo: 'fin', slug: c.slug, quedan: sobra.quedan };
      hecho = true;
    }
    else hecho = cosaDeHoja(accion, valor);
    if (accion === 'abrir-receta') {
      estadoReceta(slug, b.dataset.variante, b.dataset.raciones ? +b.dataset.raciones : null);
      location.hash = 'receta-' + slug;
      return;
    }
    if (accion === 'cocinar') {
      const e = estadoReceta(slug, b.dataset.variante || null, b.dataset.raciones ? +b.dataset.raciones : null);
      const r = R[slug];
      const ps = pasos(r, e.variante);
      const desde = b.dataset.fase ? Math.max(0, ps.findIndex((p) => p.fase === b.dataset.fase))
        : b.dataset.seguir ? Math.min(est.seguir[slug] || 0, ps.length - 1) : 0;
      if (!desde) delete est.seguir[slug];
      est.cocina = { slug, variante: e.variante, raciones: e.raciones, paso: desde };
      location.hash = 'cocinar-' + slug;
      mostrarAviso('La pantalla se queda encendida mientras cocinas.');
      return;
    }
    if (accion === 'anadir') { empezarAnadir(b.dataset.dia != null ? +b.dataset.dia : HOY, b.dataset.momento || 'cena', b.dataset.volver || 'hoy', slug || null); return; }
    if (accion === 'anadir-guardar') { guardarAnadir(); return; }
    if (accion === 'anadir-sobras') {
      const s = est.anadir;
      const nueva = colocarSobras(slug, +valor, s.dia, s.momento);
      if (s.volver === 'semana') est.irA = 'sec-dia-' + s.dia;
      location.hash = s.volver;
      mostrarAviso(`Añadido ${aEl(s.momento)} del ${DIAS[s.dia].toLowerCase()}`, () => PLAN.splice(PLAN.indexOf(nueva), 1));
      return;
    }
    if (accion === 'nuevo') { est.nuevo = nuevoIng(valor || '', b.dataset.volver || 'ingredientes'); location.hash = 'nuevo-ingrediente'; return; }
    if (accion === 'nuevo-guardar') { guardarNuevo(); return; }
    if (accion === 'ver-clave') {
      const i = document.getElementById('entrar-clave');
      const ver = i.type === 'password';
      i.type = ver ? 'text' : 'password';
      b.setAttribute('aria-label', ver ? 'Ocultar la contraseña' : 'Mostrar la contraseña');
      return;
    }
    if (accion === 'variante') estadoReceta(slug, valor);
    else if (accion === 'mas') estadoReceta(slug).raciones += 1;
    else if (accion === 'menos') estadoReceta(slug).raciones = Math.max(1, estadoReceta(slug).raciones - 1);
    else if (accion === 'ing') { const s = estadoReceta(slug).ings; s.has(+valor) ? s.delete(+valor) : s.add(+valor); }
    else if (accion === 'tipo') est.recetas.tipo = valor || null;
    else if (accion === 'siguiente') { c.paso += 1; est.seguir[c.slug] = c.paso; window.scrollTo(0, 0); }
    else if (accion === 'anterior') { c.paso = Math.max(0, c.paso - 1); if (c.paso) est.seguir[c.slug] = c.paso; else delete est.seguir[c.slug]; window.scrollTo(0, 0); }
    else if (accion === 'hoja-fases') est.hoja = { tipo: 'fases' };
    else if (accion === 'reloj') {
      const p = R[c.slug].pasos[+valor];
      est.relojes.push({ slug: c.slug, variante: c.variante, paso: +valor, corriendo: true, fin: Date.now() + p.temporizador * 1000, restante: p.temporizador, total: p.temporizador });
    } else if (accion === 'pausar') { const x = est.relojes.find((y) => clave(y) === valor); x.restante = (x.fin - Date.now()) / 1000; x.corriendo = false; }
    else if (accion === 'seguir') { const x = est.relojes.find((y) => clave(y) === valor); x.fin = Date.now() + x.restante * 1000; x.corriendo = true; }
    else if (accion === 'quitar-reloj') est.relojes = est.relojes.filter((y) => clave(y) !== valor);
    else if (accion === 'hoja-reloj') est.hoja = { tipo: 'reloj', clave: valor };
    else if (accion === 'cosa') est.hoja = { tipo: 'cosa', i: +valor, mover: null };
    else if (accion === 'nevera-anadir') { est.nevera.push(valor); est.neveraTexto = ''; pintar(); document.getElementById('nevera-buscar')?.focus(); return; }
    else if (accion === 'nevera-quitar') est.nevera = est.nevera.filter((n) => n !== valor);
    else if (accion === 'lista') est.lista = valor;
    else if (accion === 'item') {
      const x = listaActual().items[+valor];
      if (x.hecho) { x.hecho = null; x.recien = false; x.pendiente = false; }
      else {
        // Se queda tachado en su sitio un momento (por si era otro) y luego baja al carro.
        x.hecho = YO;
        x.recien = true;
        if (est.sinRed) x.pendiente = true;
        clearTimeout(x.t);
        x.t = setTimeout(() => {
          x.recien = false;
          if (location.hash !== '#compra') return;
          const conFoco = document.activeElement?.dataset.valor === valor;
          pintar();
          if (conFoco) document.querySelector(`[data-accion="item"][data-valor="${valor}"]`)?.focus({ preventScroll: true });
        }, 1200);
        mostrarAviso(`${mayus(x.nombre)}, al carro`, () => { x.hecho = null; x.recien = false; x.pendiente = false; });
      }
    }
    else if (accion === 'terminar') {
      const L = listaActual();
      const antes = L.items;
      const n = antes.filter((x) => x.hecho).length;
      L.items = antes.filter((x) => !x.hecho);
      mostrarAviso(`Compra terminada: ${n === 1 ? 'sale 1 cosa' : `salen ${n} cosas`} de la lista`, () => { L.items = antes; });
    }
    else if (accion === 'gen-destino') est.generar.destino = valor;
    else if (accion === 'sobras-mas') est.sobrasTodas.add(valor);
    else if (accion === 'sobras-fuera') {
      const [receta, dia, tipo] = valor.split('|');
      const k = `${receta}|${dia}`;
      est.sobrasFuera.set(k, tipo);
      mostrarAviso(tipo === 'congelador' ? 'Sobras al congelador' : 'Sobras quitadas', () => est.sobrasFuera.delete(k));
    }
    else if (accion === 'dia') { const g = est.generar; const d = +valor; g.dias = g.dias.includes(d) ? g.dias.filter((x) => x !== d) : [...g.dias, d].sort((a, b) => a - b); }
    else if (accion === 'gen-item') { const t = est.generar.tengo; t.has(valor) ? t.delete(valor) : t.add(valor); }
    else if (accion === 'anadir-tipo') { const s = est.anadir; s.tipo = valor; s.buscar = ''; s.quien = valor === 'alimento' ? YO : 'ambos'; }
    else if (accion === 'anadir-elegir') elegirReceta(slug);
    else if (accion === 'anadir-alimento') elegirAlimento(valor);
    else if (accion === 'anadir-cambiar') { const s = est.anadir; if (s.tipo === 'receta') s.receta = null; else s.ingrediente = null; }
    else if (accion === 'anadir-variante') est.anadir.variante = valor;
    else if (accion === 'anadir-mas' || accion === 'anadir-menos') {
      const s = est.anadir;
      const signo = accion === 'anadir-mas' ? 1 : -1;
      const minimo = () => Math.ceil(s.para.a + s.para.c);
      if (valor === 'cocinas') s.cocinas = Math.max(minimo(), Math.max(s.cocinas ?? 0, minimo()) + signo);
      else { s.para[valor] = Math.max(0, s.para[valor] + signo * 0.5); if ((s.cocinas ?? 0) < minimo()) s.cocinas = minimo(); }
    }
    else if (accion === 'anadir-quien') est.anadir.quien = valor;
    else if (accion === 'anadir-unidad') { const s = est.anadir; s.unidad = valor; s.cantidad = valor === 'g' ? '100' : '1'; }
    else if (accion === 'anadir-cuando') est.anadir.cuando = true;
    else if (accion === 'anadir-dia') est.anadir.dia = +valor;
    else if (accion === 'anadir-momento') est.anadir.momento = valor;
    else if (accion === 'colocar') {
      const [desde, d, m] = valor.split('|');
      const nueva = colocarSobras(slug, +desde, +d, m);
      mostrarAviso(`Colocadas en ${LA[m]} del ${DIAS[+d].toLowerCase()}`, () => PLAN.splice(PLAN.indexOf(nueva), 1));
    }
    else if (accion === 'nuevo-elegir') est.nuevo.elegida = valor === 'mano' ? 'mano' : +valor;
    else if (accion === 'nuevo-tienda') Object.assign(est.nuevo, { tienda: valor, pasillo: null, propuesto: false, cambiarPasillo: false });
    else if (accion === 'nuevo-pasillo') Object.assign(est.nuevo, { pasillo: valor, propuesto: false, cambiarPasillo: false });
    else if (accion === 'nuevo-cambiar-pasillo') est.nuevo.cambiarPasillo = true;
    else if (accion === 'tema') { est.tema = valor; document.documentElement.dataset.tema = valor === 'sistema' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro') : valor; }
    else if (accion === 'aviso') est.avisos[valor] = !est.avisos[valor];
    else if (accion === 'gen-guardar') {
      const g = est.generar;
      let L = LISTAS.find((l) => l.id === g.destino);
      if (!L) { L = { id: 'lista-' + LISTAS.length, nombre: `Semana del ${fechaDia(g.dias[0] ?? 0)}`, comun: true, items: [] }; LISTAS.push(L); g.destino = L.id; }
      const nuevos = juntar(g.dias).filter((y) => !g.tengo.has(y.ingrediente));
      for (const x of nuevos) {
        const ya = L.items.find((y) => y.ingrediente === x.ingrediente && !y.hecho);
        if (!ya) { L.items.push(x); continue; }
        // Si ya estaba en la lista, se suman las cantidades: 400 g + 250 g son 650 g, no «400 g + 250 g».
        if (ya.u && x.u) {
          const u = { ...ya.u };
          for (const [k, v] of Object.entries(x.u)) u[k] = (u[k] || 0) + v;
          ya.u = u;
          ya.cant = partesCant(u).join(' + ');
        } else ya.cant = [ya.cant, x.cant].filter(Boolean).join(' + ');
        ya.de = [...new Set([...(ya.de || []), ...x.de])];
      }
      est.lista = L.id;
      location.hash = 'compra';
      mostrarAviso(`${nuevos.length === 1 ? '1 cosa' : `${nuevos.length} cosas`} a «${L.nombre}»`);
      return;
    }
    else if (!hecho) return;
    pintar();
    if (ABREN.includes(accion) && (est.hoja || est.dialogo)) { document.getElementById(est.dialogo ? 'dialogo-t' : 'hoja-t')?.focus(); return; }
    if (CIERRAN.includes(accion) && !est.hoja && !est.dialogo) { if (est.volverFoco) document.querySelector(est.volverFoco)?.focus({ preventScroll: true }); return; }
    const sel = `[data-accion="${accion}"]` + (valor != null ? `[data-valor="${valor}"]` : '');
    document.querySelector(sel)?.focus({ preventScroll: true });
  });

  // Acciones de las hojas inferiores y del diálogo. Devuelve true si la acción era suya.
  function cosaDeHoja(accion, valor) {
    const h = est.hoja;
    if (accion === 'cerrar-hoja') { est.hoja = null; return true; }
    if (accion === 'dialogo-no') { est.dialogo = null; return true; }
    if (h?.tipo === 'cosa' && accion.startsWith('cosa-')) {
      const cosa = PLAN[h.i];
      if (accion === 'cosa-mas' || accion === 'cosa-menos') {
        const paso = pasoRaciones(cosa);
        const v = Math.max(0, (cosa.comensales[valor] || 0) + (accion === 'cosa-mas' ? paso : -paso));
        if (v) cosa.comensales[valor] = v; else delete cosa.comensales[valor];
        // Si coméis más de lo que se cocina (contando las sobras ya colocadas), se cocina más.
        if (cosa.tipo === 'receta' && restoDe(cosa) < 0) cosa.cocinadas += Math.ceil(-restoDe(cosa));
      }
      else if (accion === 'cosa-quien') { if (cosa.comensales[valor] != null) delete cosa.comensales[valor]; else cosa.comensales[valor] = 1; }
      else if (accion === 'cosa-mover') h.mover = { dia: cosa.dia, momento: cosa.momento };
      else if (accion === 'cosa-dia') h.mover.dia = +valor;
      else if (accion === 'cosa-momento') h.mover.momento = valor;
      else if (accion === 'cosa-mover-no') h.mover = null;
      else if (accion === 'cosa-mover-ok') {
        const antes = { dia: cosa.dia, momento: cosa.momento };
        Object.assign(cosa, h.mover);
        est.hoja = null;
        mostrarAviso(`Movido ${aEl(cosa.momento)} del ${DIAS[cosa.dia].toLowerCase()}`, () => Object.assign(cosa, antes));
      }
      else if (accion === 'cosa-quitar') {
        PLAN.splice(h.i, 1);
        est.hoja = null;
        mostrarAviso(`Quitado de ${LA[cosa.momento]} del ${DIAS[cosa.dia].toLowerCase()}`, () => PLAN.splice(h.i, 0, cosa));
      }
      return true;
    }
    if (h?.tipo === 'fases' && accion === 'ir-paso') {
      est.cocina.paso = +valor;
      if (+valor) est.seguir[est.cocina.slug] = +valor; else delete est.seguir[est.cocina.slug];
      est.hoja = null;
      window.scrollTo(0, 0);
      return true;
    }
    if (h?.tipo === 'reloj' && accion.startsWith('reloj-')) {
      const x = est.relojes.find((y) => clave(y) === h.clave);
      if (accion === 'reloj-mas') {
        if (quedaReloj(x) <= 0) { x.corriendo = true; x.fin = Date.now() + 60000; }
        else if (x.corriendo) x.fin += 60000;
        else x.restante += 60;
      }
      else if (accion === 'reloj-reiniciar') { x.corriendo = true; x.fin = Date.now() + x.total * 1000; x.restante = x.total; }
      else if (accion === 'reloj-quitar') { est.relojes = est.relojes.filter((y) => y !== x); est.hoja = null; }
      return true;
    }
    return false;
  }

  document.addEventListener('change', (ev) => { if (ev.target.matches('.uni-ed')) est.retocado = true; });
  document.addEventListener('input', (ev) => {
    const id = ev.target.id;
    if (location.hash.startsWith('#retocar-')) est.retocado = true;
    if (id === 'buscar') { est.recetas.texto = ev.target.value; document.getElementById('lista-recetas').innerHTML = listaRecetasHTML(); }
    else if (id === 'buscar-ing') { est.ingredientes.texto = ev.target.value; document.getElementById('lista-ingredientes').innerHTML = listaIngredientesHTML(); }
    else if (id === 'nevera-buscar') { est.neveraTexto = ev.target.value; document.getElementById('nevera-sug').innerHTML = sugerenciasNeveraHTML(); }
    else if (id === 'anadir-buscar') { est.anadir.buscar = ev.target.value; document.getElementById('anadir-resultados').innerHTML = anadirResultadosHTML(); }
    else if (id === 'anadir-cantidad') {
      const s = est.anadir;
      s.cantidad = ev.target.value;
      document.getElementById('anadir-kcal-calc').textContent = `≈ ${num(kcalAlimento(s))} kcal`;
      const g = document.querySelector('[data-accion="anadir-guardar"]');
      if (g) g.disabled = !(parseFloat(s.cantidad.replace(',', '.')) > 0);
    }
    else if (id === 'anadir-texto') { est.anadir.texto = ev.target.value; const g = document.querySelector('[data-accion="anadir-guardar"]'); if (g) g.disabled = !ev.target.value.trim(); }
    else if (id === 'anadir-kcal') est.anadir.kcal = ev.target.value;
    else if (id === 'nuevo-nombre') {
      const s = est.nuevo;
      s.nombre = ev.target.value;
      if (!s.editar) {
        const hay = propuestasDe(s.nombre).length > 0;
        if (hay && s.elegida == null) { s.elegida = 0; if (!s.pasillo) Object.assign(s, { pasillo: 'Charcutería y quesos', propuesto: true }); }
        if (!hay && typeof s.elegida === 'number') { s.elegida = null; if (s.propuesto) Object.assign(s, { pasillo: null, propuesto: false }); }
      }
      const pos = ev.target.selectionStart;
      pintar();
      const i = document.getElementById('nuevo-nombre');
      i.focus({ preventScroll: true });
      i.setSelectionRange(pos, pos);
    }
    else if (/^nuevo-(kcal|p|h|g)$/.test(id)) {
      const s = est.nuevo;
      s.mano[id.slice(6)] = ev.target.value;
      document.getElementById('nuevo-aviso').textContent = avisoKcal(s.mano);
      const g = document.querySelector('[data-accion="nuevo-guardar"]');
      if (g) g.disabled = !puedeGuardarNuevo(s);
    }
    else if (ev.target.dataset.contar) {
      const t = ev.target;
      const max = +t.dataset.contar;
      const sm = t.parentElement.querySelector('small');
      if (sm) { sm.textContent = contador(t.value, max, !!t.dataset.siempre); sm.classList.toggle('pasado', palabras(t.value) > max); }
    }
  });

  document.addEventListener('submit', (ev) => {
    const f = ev.target.dataset.form;
    if (!f) return;
    ev.preventDefault();
    if (f === 'entrar') {
      const correo = document.getElementById('entrar-correo').value.trim();
      const clave = document.getElementById('entrar-clave').value;
      const err = document.getElementById('entrar-error');
      if (!correo || !clave) { err.textContent = !correo ? 'Escribe tu correo.' : 'Escribe tu contraseña.'; document.getElementById(!correo ? 'entrar-correo' : 'entrar-clave').focus(); return; }
      location.hash = 'hoy';
      return;
    }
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
    if (!est.relojes.length) return;
    const z = document.getElementById('relojes');
    if (z) {
      const botones = [...z.querySelectorAll('button')];
      const foco = botones.indexOf(document.activeElement);
      z.innerHTML = relojesHTML();
      if (foco >= 0) z.querySelectorAll('button')[foco]?.focus({ preventScroll: true });
    }
    for (const [id, k] of [['reloj-global-t', document.getElementById('reloj-global')?.dataset.valor], ['hoja-reloj-t', est.hoja?.clave]]) {
      const el = document.getElementById(id);
      const x = el && est.relojes.find((y) => clave(y) === k);
      if (x) { const q = quedaReloj(x); el.textContent = q <= 0 ? '¡Listo!' : reloj(q); }
    }
  }, 1000);

  // Estados de ejemplo para enseñar lo que sale al tocar algo: ?demo=hoja | mover | reloj | fases | dialogo | aviso
  const demo = new URLSearchParams(location.search).get('demo');
  if (demo === 'hoja') est.hoja = { tipo: 'cosa', i: 3, mover: null };
  if (demo === 'mover') est.hoja = { tipo: 'cosa', i: 3, mover: { dia: 2, momento: 'cena' } };
  if (demo === 'fases') est.hoja = { tipo: 'fases' };
  if (demo === 'dialogo') est.dialogo = { titulo: '¿Descartar los cambios?', texto: 'Lo que has cambiado en la receta no se guarda.', no: 'Seguir editando', si: 'Descartar', alSi: () => history.back() };
  if (demo === 'reloj') {
    const r = R['gyros-de-pollo'];
    const i = r.pasos.findIndex((p) => p.temporizador && deVariante(p, 'horno'));
    est.relojes.push({ slug: r.slug, variante: 'horno', paso: i, corriendo: true, fin: Date.now() + 437000, restante: 437, total: r.pasos[i].temporizador });
    est.seguir[r.slug] = pasos(r, 'horno').findIndex((p) => p.i === i);
  }
  pintar();
  if (demo === 'aviso') { const x = listaActual().items.find((y) => !y.hecho); x.hecho = YO; x.recien = true; x.pendiente = est.sinRed; pintar(); mostrarAviso(`${mayus(x.nombre)}, al carro`, () => {}); }
}
