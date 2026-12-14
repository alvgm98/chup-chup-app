/* Chup Chup · prototipos de dirección visual (fase 3).
   Datos reales leídos de Supabase el 14-12-2026: cc_receta_json('gyros-de-pollo')
   y cc_variantes_macros (por ración). La lógica es la mínima para probar los prototipos. */
(function () {
  'use strict';

  const RECETA = {"alta":"2026-10-19","slug":"gyros-de-pollo","notas":[{"texto":"Aprieta bien las capas al montar el trompo: así se corta en láminas sin desmoronarse.","etiqueta":"consejo","variantes":["horno"]},{"texto":"No amontones los contramuslos en la cesta; si no caben, hazlos en dos tandas.","etiqueta":"consejo","variantes":["airfryer"]},{"texto":"El tzatziki aguanta tres días en la nevera y mejora de un día para otro.","etiqueta":"se_conserva"}],"pasos":[{"fase":"previa","texto":"Mezcla el [yogur|yogur-natural-marinado], el [zumo de limón|limon], el [aceite|aceite-de-oliva], el [ajo|ajo] picado, el [orégano|oregano], el [tomillo|tomillo], el [pimentón|pimenton], el [comino|comino], la [canela|canela], [sal|sal] y pimienta.","variantes":["horno"]},{"fase":"previa","texto":"Lamina el [pollo|pollo] lo más fino posible, embadúrnalo con el marinado y déjalo en la nevera, mejor toda la noche.","variantes":["horno"],"temporizador":7200},{"fase":"preparacion","texto":"Mezcla el [yogur|yogur-natural-marinado], el [zumo de limón|limon], el [aceite|aceite-de-oliva], el [ajo|ajo] picado, el [orégano|oregano], el [tomillo|tomillo], el [pimentón|pimenton], el [comino|comino], la [canela|canela], [sal|sal] y pimienta.","variantes":["airfryer"]},{"fase":"preparacion","texto":"Embadurna los [contramuslos|pollo] enteros con las especias del marinado.","variantes":["airfryer"]},{"fase":"preparacion","texto":"Ralla el [pepino|pepino-tzatziki] con piel, sálalo y escúrrelo apretando con las manos.","consejo":{"texto":"Para simplificar el tzatziki, sáltate rallar el pepino y mete pepino en rodajas en la pita.","etiqueta":"Atajo"},"temporizador":600},{"fase":"preparacion","texto":"Mézclalo con el [yogur natural|yogur-natural], el [ajo|ajo-tzatziki] machacado, el [zumo de limón|limon-tzatziki], el [eneldo|eneldo], [sal|sal-tzatziki] y [pimienta|pimienta-negra-tzatziki]. Guárdalo en la nevera."},{"fase":"preparacion","texto":"Corta el [tomate|tomate] en dados, la [cebolla roja|cebolla-roja] en juliana fina, la [lechuga|lechuga] en tiras y el [pepino|pepino] en bastones. Desmenuza el [feta|queso-feta]."},{"fase":"preparacion","texto":"Monta el trompo en los pinchos intercalando capas de pollo y [panceta|panceta], bien apretadas.","variantes":["horno"]},{"fase":"preparacion","texto":"Hornea a 180 °C con calor arriba y abajo.","variantes":["horno"],"temporizador":2100},{"fase":"preparacion","texto":"Pasa a grill a 220 °C hasta que se dore por fuera.","variantes":["horno"],"temporizador":600},{"fase":"preparacion","texto":"Deja reposar antes de cortar del pincho.","variantes":["horno"],"temporizador":300},{"fase":"preparacion","texto":"Cocina los contramuslos a 200 °C, dándoles la vuelta a mitad, hasta que estén dorados.","variantes":["airfryer"],"temporizador":1200},{"fase":"preparacion","texto":"Deja reposar y córtalos en tiras.","variantes":["airfryer"],"temporizador":300},{"fase":"al_servir","texto":"Corta el trompo en láminas finas de arriba abajo.","variantes":["horno"]},{"fase":"al_servir","texto":"Calienta las [tortillas|tortillas-de-trigo] en una sartén y rellénalas con tzatziki, pollo, verduras y feta."}],"tipos":["carne"],"titulo":"Gyros de pollo","etiquetas":["griego","horno","airfryer"],"variantes":[{"slug":"horno","nombre":"Trompo al horno","reposo":120,"coccion":50,"raciones":4,"dificultad":"media","preparacion":30},{"slug":"airfryer","nombre":"En airfryer","reposo":0,"coccion":25,"raciones":4,"dificultad":"facil","preparacion":15}],"descripcion":"Pollo especiado y jugoso en tortilla de trigo con tzatziki fresco, verduras crujientes y feta.","ingredientes":[{"nota":"en láminas muy finas","clave":"pollo","nombre":"contramuslos de pollo deshuesados","unidad":"g","cantidad":800,"variantes":["horno"],"ingrediente":"contramuslos de pollo"},{"clave":"panceta","nombre":"panceta ahumada o bacon en lonchas","unidad":"g","cantidad":200,"variantes":["horno"],"ingrediente":"panceta"},{"nota":"enteros","clave":"pollo","nombre":"contramuslos de pollo deshuesados","unidad":"g","cantidad":800,"variantes":["airfryer"],"ingrediente":"contramuslos de pollo"},{"clave":"yogur-natural-marinado","grupo":"Para el marinado","nombre":"yogur natural sin lactosa","unidad":"cda","cantidad":3,"ingrediente":"yogur natural"},{"clave":"limon","grupo":"Para el marinado","nombre":"zumo de limón","unidad":"cda","cantidad":2,"ingrediente":"limón"},{"clave":"aceite-de-oliva","grupo":"Para el marinado","nombre":"aceite de oliva","unidad":"cda","cantidad":1,"ingrediente":"aceite de oliva"},{"clave":"ajo","grupo":"Para el marinado","nombre":"diente de ajo","plural":"dientes de ajo","cantidad":2,"ingrediente":"ajo"},{"clave":"oregano","grupo":"Para el marinado","nombre":"orégano seco","unidad":"cda","cantidad":2,"ingrediente":"orégano"},{"clave":"tomillo","grupo":"Para el marinado","nombre":"tomillo seco","unidad":"cdta","cantidad":1,"ingrediente":"tomillo"},{"clave":"pimenton","grupo":"Para el marinado","nombre":"pimentón dulce","unidad":"cdta","cantidad":1,"ingrediente":"pimentón"},{"clave":"comino","grupo":"Para el marinado","nombre":"comino molido","unidad":"pizca","cantidad":1,"ingrediente":"comino"},{"clave":"canela","grupo":"Para el marinado","nombre":"canela molida","unidad":"pizca","cantidad":1,"ingrediente":"canela"},{"nota":"al gusto","clave":"sal","grupo":"Para el marinado","nombre":"sal y pimienta negra","ingrediente":"sal"},{"clave":"pepino-tzatziki","grupo":"Para el tzatziki","nombre":"pepino holandés","plural":"pepinos holandeses","cantidad":1,"ingrediente":"pepino"},{"clave":"yogur-natural","grupo":"Para el tzatziki","nombre":"yogur natural sin lactosa","unidad":"g","cantidad":250,"ingrediente":"yogur natural"},{"clave":"ajo-tzatziki","grupo":"Para el tzatziki","nombre":"diente de ajo","plural":"dientes de ajo","cantidad":1,"ingrediente":"ajo"},{"clave":"limon-tzatziki","grupo":"Para el tzatziki","nombre":"zumo de limón","unidad":"cda","cantidad":1,"ingrediente":"limón"},{"clave":"eneldo","grupo":"Para el tzatziki","nombre":"eneldo fresco picado","unidad":"cda","cantidad":2,"ingrediente":"eneldo"},{"nota":"al gusto","clave":"sal-tzatziki","grupo":"Para el tzatziki","nombre":"sal","ingrediente":"sal"},{"clave":"pimienta-negra-tzatziki","grupo":"Para el tzatziki","nombre":"pimienta negra recién molida","unidad":"pizca","cantidad":1,"ingrediente":"pimienta negra"},{"clave":"tortillas-de-trigo","grupo":"Para montar","nombre":"tortilla de trigo grande","plural":"tortillas de trigo grandes","cantidad":4,"ingrediente":"tortillas de trigo"},{"clave":"tomate","grupo":"Para montar","nombre":"tomate maduro","plural":"tomates maduros","cantidad":2,"ingrediente":"tomate"},{"clave":"cebolla-roja","grupo":"Para montar","nombre":"cebolla roja","plural":"cebollas rojas","cantidad":1,"ingrediente":"cebolla roja"},{"nota":"en tiras","clave":"lechuga","grupo":"Para montar","nombre":"lechuga","cantidad":0.25,"ingrediente":"lechuga"},{"clave":"pepino","grupo":"Para montar","nombre":"pepino","plural":"pepinos","cantidad":0.5,"ingrediente":"pepino"},{"clave":"queso-feta","grupo":"Para montar","nombre":"queso feta","unidad":"g","cantidad":100,"ingrediente":"queso feta"}]};

  const MACROS = {
    horno: { kcal: 810, proteinas: 61.3, hidratos: 46.5, grasas: 39.9 },
    airfryer: { kcal: 633, proteinas: 53.8, hidratos: 46, grasas: 23.9 },
  };

  const FASES = [['dia_antes', 'El día antes'], ['previa', 'Previa'], ['preparacion', 'Preparación'], ['al_servir', 'Al servir']];
  const ETIQUETAS = { consejo: 'Consejo', variante: 'Variante', se_conserva: 'Se conserva', para_servir: 'Para servir', truco: 'Truco' };
  const DIFICULTAD = { facil: 'Fácil', media: 'Media', dificil: 'Difícil' };
  const FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = (n, d = 1) => n.toLocaleString('es-ES', { maximumFractionDigits: d });

  function fraccion(x) {
    const r = Math.max(0.25, Math.round(x * 4) / 4);
    const ent = Math.floor(r);
    const f = r - ent;
    if (!f) return String(ent);
    return (ent ? ent + ' ' : '') + FRAC[f];
  }

  function cantidad(l, factor) {
    if (l.cantidad == null) return '';
    const q = l.cantidad * factor;
    const u = l.unidad;
    if (u === 'g' || u === 'ml') {
      const v = q >= 100 ? Math.round(q / 10) * 10 : q >= 20 ? Math.round(q / 5) * 5 : Math.round(q);
      if (v >= 1000) return num(v / 1000, 2) + (u === 'g' ? ' kg' : ' l');
      return v + ' ' + u;
    }
    if (u === 'pizca') {
      const v = Math.max(1, Math.round(q));
      return v + (v > 1 ? ' pizcas' : ' pizca');
    }
    return fraccion(q) + (u ? ' ' + u : '');
  }

  function nombre(l, factor) {
    const q = (l.cantidad == null ? 1 : l.cantidad) * factor;
    return !l.unidad && l.plural && q > 1 ? l.plural : l.nombre;
  }

  function minutos(m) {
    if (m < 60) return m + ' min';
    const h = Math.floor(m / 60);
    const r = m % 60;
    return h + ' h' + (r ? ' ' + r + ' min' : '');
  }

  const lista = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]);
  const deVariante = (x, v) => !x.variantes || x.variantes.includes(v);

  // Texto de un paso con sus menciones [texto|clave] pintadas por la dirección.
  const texto = (t, mencion) => esc(t).replace(/\[([^|\]]+)\|([^\]]+)\]/g, (_, a, k) => mencion(a, k));

  function grupos(lineas) {
    const out = [];
    const idx = new Map();
    for (const l of lineas) {
      const g = l.grupo || '';
      if (!idx.has(g)) {
        idx.set(g, out.length);
        out.push({ grupo: l.grupo || null, lineas: [] });
      }
      out[idx.get(g)].lineas.push(l);
    }
    return out;
  }

  // Tema: ?tema= o #claro / #oscuro mandan; si no, el del sistema.
  function tema() {
    const forzado = new URLSearchParams(location.search).get('tema') || ({ '#claro': 'claro', '#oscuro': 'oscuro' })[location.hash];
    const m = matchMedia('(prefers-color-scheme: dark)');
    const poner = () => { document.documentElement.dataset.tema = forzado || (m.matches ? 'oscuro' : 'claro'); };
    poner();
    m.addEventListener('change', poner);
  }

  const I = {
    volver: '<path d="M15 5l-7 7 7 7"/>',
    lapiz: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    cuadrante: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>',
    reloj: '<circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.5l2.5 1.5M9.5 3h5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    menos: '<path d="M5 12h14"/>',
    cubiertos: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.2 1.2-3.5 3.8-3.5 7v3H17"/>',
    bombilla: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    personas: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.4c1.8.9 3 2.9 3 5.6"/>',
    nivel: '<path d="M5 20v-5M12 20V10M19 20V5"/>',
  };
  const icono = (n, clase = 'i') => `<svg class="${clase}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  // Estado y eventos comunes; cada dirección solo pinta.
  function app(pintar, opciones = {}) {
    const R = RECETA;
    const est = { variante: R.variantes[0].slug, raciones: R.variantes[0].raciones, ings: new Set(), pasos: new Set() };
    const raiz = document.getElementById('receta');
    const max = opciones.maxRaciones || 8;

    function vista() {
      const vari = R.variantes.find((x) => x.slug === est.variante);
      const factor = est.raciones / vari.raciones;
      const ingredientes = R.ingredientes
        .map((l, i) => ({ ...l, i }))
        .filter((l) => deVariante(l, est.variante))
        .map((l) => {
          const alGusto = l.cantidad == null && l.nota === 'al gusto';
          return { ...l, cant: alGusto ? 'al gusto' : cantidad(l, factor), alGusto, nota: alGusto ? null : l.nota, nom: nombre(l, factor), hecho: est.ings.has(l.i) };
        });
      let n = 0;
      const pasos = R.pasos
        .map((p, i) => ({ ...p, i }))
        .filter((p) => deVariante(p, est.variante))
        .map((p) => ({ ...p, n: ++n, hecho: est.pasos.has(p.i), tiempo: p.temporizador ? minutos(Math.round(p.temporizador / 60)) : null }));
      const fases = FASES.map(([id, nombre]) => ({ id, nombre, pasos: pasos.filter((p) => p.fase === id) })).filter((f) => f.pasos.length);
      const partes = [
        vari.preparacion && minutos(vari.preparacion) + ' de preparación',
        vari.coccion && minutos(vari.coccion) + ' de cocción',
        vari.reposo && minutos(vari.reposo) + ' de reposo',
      ].filter(Boolean);
      const m = MACROS[est.variante];
      return {
        R, est, vari, factor, max, fases, ingredientes,
        grupos: grupos(ingredientes),
        notas: R.notas.filter((x) => deVariante(x, est.variante)),
        macros: [
          { valor: num(m.kcal, 0), unidad: '', nombre: 'kcal' },
          { valor: num(m.proteinas, 0), unidad: 'g', nombre: 'proteínas' },
          { valor: num(m.hidratos, 0), unidad: 'g', nombre: 'hidratos' },
          { valor: num(m.grasas, 0), unidad: 'g', nombre: 'grasas' },
        ],
        total: minutos(vari.preparacion + vari.coccion + vari.reposo),
        desglose: lista(partes),
        dificultad: DIFICULTAD[vari.dificultad],
        etiquetas: [...R.tipos.map((t) => t.replace(/-/g, ' ')), ...R.etiquetas],
        racionesTexto: est.raciones + (est.raciones === 1 ? ' ración' : ' raciones'),
      };
    }

    const pintarTodo = () => { raiz.innerHTML = pintar(vista()); };

    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-accion]');
      if (!b) return;
      const { accion, valor } = b.dataset;
      if (accion === 'variante') {
        est.variante = valor;
        est.raciones = R.variantes.find((x) => x.slug === valor).raciones;
        est.pasos.clear();
      } else if (accion === 'raciones') est.raciones = +valor;
      else if (accion === 'mas') est.raciones = Math.min(max, est.raciones + 1);
      else if (accion === 'menos') est.raciones = Math.max(1, est.raciones - 1);
      else if (accion === 'ing') est.ings.has(+valor) ? est.ings.delete(+valor) : est.ings.add(+valor);
      else if (accion === 'paso') est.pasos.has(+valor) ? est.pasos.delete(+valor) : est.pasos.add(+valor);
      else return;
      pintarTodo();
      const sel = `[data-accion="${accion}"]` + (valor != null ? `[data-valor="${valor}"]` : '');
      const otra = document.querySelector(sel);
      if (otra) otra.focus({ preventScroll: true });
    });

    document.querySelectorAll('[data-icono]').forEach((el) => el.insertAdjacentHTML('afterbegin', icono(el.dataset.icono)));
    pintarTodo();
  }

  window.CC = { RECETA, ETIQUETAS, esc, texto, icono, tema, app };
})();
