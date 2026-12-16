// El cuadrante: comidas de la semana, quién come qué, sobras y lo comido (aproximado).
import { useEffect, useMemo } from 'react';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase, type Fila } from './supabase';
import { datos } from './consultas';
import { useSesion, type Miembro } from './sesion';
import { useRecetario, variante as varianteDe, unidades, type Receta } from './recetas';
import { useCatalogo, type Ingrediente } from './catalogo';
import { LA, nombreDia, ordenMomento, type Momento } from './fechas';
import { fraccion, mayus, minus, num } from './formato';
import type { Database } from './tipos-db';

export type TipoComida = Database['public']['Enums']['cc_tipo_comida'];
export type Comensal = { usuario_id: string; cantidad: number | null; kcal: number | null };
export type Comida = Fila<'cc_comidas'> & { cc_comensales: Comensal[] };

// ---------- Lectura
export function useComidas(desde: string, hasta: string) {
  const { yo } = useSesion();
  return useQuery({
    queryKey: ['comidas', desde, hasta],
    enabled: !!yo,
    staleTime: 15_000,
    queryFn: async () => datos(await supabase.from('cc_comidas').select('*, cc_comensales(usuario_id, cantidad, kcal)')
      .gte('fecha', desde).lte('fecha', hasta).order('fecha').order('orden')) as Comida[],
  });
}

// Ids de recetas y variantes (el recetario va por slugs; cc_comidas, por ids).
export type Ids = { receta: Map<string, { slug: string; variantes: Map<string, string> }>; variante: Map<string, { receta: string; slug: string }> };
type FilaVariante = { id: string; slug: string; receta_id: string; cc_recetas: { slug: string } };
// Lo que se guarda en el móvil son las filas tal cual (los Map no sobreviven a IndexedDB); los Map se montan al leer.
function montarIds(vs: FilaVariante[]): Ids {
  const ids: Ids = { receta: new Map(), variante: new Map() };
  for (const v of vs) {
    const r = ids.receta.get(v.receta_id) || { slug: v.cc_recetas.slug, variantes: new Map() };
    r.variantes.set(v.slug, v.id);
    ids.receta.set(v.receta_id, r);
    ids.variante.set(v.id, { receta: v.cc_recetas.slug, slug: v.slug });
  }
  return ids;
}
export function useIdsRecetas() {
  return useQuery({
    queryKey: ['ids-recetas'],
    staleTime: 60 * 60_000,
    queryFn: async () => datos(await supabase.from('cc_variantes').select('id, slug, receta_id, cc_recetas(slug)')) as unknown as FilaVariante[],
    select: montarIds,
  });
}
export const idsDeSlug = (ids: Ids, slug: string, v: string) => {
  for (const [id, r] of ids.receta) if (r.slug === slug) return { receta_id: id, variante_id: r.variantes.get(v) || [...r.variantes.values()][0] };
  return null;
};

// Todo lo que hace falta para describir y sumar comidas.
export type Contexto = { recetas: Map<string, Receta>; ingredientes: Map<string, Ingrediente>; ids: Ids; miembros: Miembro[]; yo: Miembro };
export function useContexto(): { ctx: Contexto | null; cargando: boolean; error: boolean; reintentar: () => void } {
  const { yo, miembros } = useSesion();
  const rec = useRecetario();
  const cat = useCatalogo();
  const ids = useIdsRecetas();
  const ctx = useMemo(() => (rec.data && cat.data && ids.data && yo
    ? { recetas: new Map(rec.data.map((r) => [r.slug, r])), ingredientes: new Map(cat.data.map((i) => [i.id, i])), ids: ids.data, miembros, yo }
    : null), [rec.data, cat.data, ids.data, yo, miembros]);
  return {
    ctx,
    cargando: rec.isPending || cat.isPending || ids.isPending,
    error: (rec.isError && !rec.data) || (cat.isError && !cat.data) || (ids.isError && !ids.data),
    reintentar: () => { rec.refetch(); cat.refetch(); ids.refetch(); },
  };
}

export const recetaDe = (c: Comida, ctx: Contexto) => {
  const v = c.variante_id ? ctx.ids.variante.get(c.variante_id) : undefined;
  const r = v && ctx.recetas.get(v.receta);
  return r ? { r, va: varianteDe(r, v!.slug) } : null;
};
export const comensal = (c: Comida, uid: string) => c.cc_comensales.find((k) => k.usuario_id === uid);
export const esMia = (c: Comida, uid: string) => !!comensal(c, uid);
export const ordenar = (cs: Comida[]) => [...cs].sort((a, b) => a.fecha.localeCompare(b.fecha) || ordenMomento(a.momento) - ordenMomento(b.momento) || a.orden - b.orden);

// ---------- Gramos y macros (como las vistas cc_comido y cc_gramos)
const ML: Record<string, number> = { ml: 1, l: 1000, cda: 15, cdta: 5, taza: 240, vaso: 200 };
export function gramos(i: Ingrediente, cantidad: number, unidad: string | null) {
  if (unidad === 'g') return cantidad;
  if (unidad === 'kg') return cantidad * 1000;
  const e = i.cc_equivalencias.find((x) => x.unidad === (unidad || 'ud'));
  if (e) return e.gramos * cantidad;
  if (unidad && ML[unidad] && i.densidad) return cantidad * ML[unidad] * i.densidad;
  return unidad === 'pizca' ? cantidad * 0.5 : 0;
}
export type Suma = { kcal: number; p: number; h: number; g: number; sinMacros: Comida[] };
export function macros(c: Comida, uid: string, ctx: Contexto): Suma {
  const k = comensal(c, uid);
  const s: Suma = { kcal: 0, p: 0, h: 0, g: 0, sinMacros: [] };
  if (!k) return s;
  if (c.tipo === 'receta' || c.tipo === 'sobras') {
    const x = recetaDe(c, ctx);
    const m = x && x.r.macros[x.va.slug];
    const n = k.cantidad || 0;
    if (m) Object.assign(s, { kcal: m.kcal * n, p: m.proteinas * n, h: m.hidratos * n, g: m.grasas * n });
  } else if (c.tipo === 'alimento') {
    const i = c.ingrediente_id ? ctx.ingredientes.get(c.ingrediente_id) : undefined;
    const f = i ? gramos(i, k.cantidad || 0, c.unidad) / 100 : 0;
    if (i) Object.assign(s, { kcal: i.kcal * f, p: i.proteinas * f, h: i.hidratos * f, g: i.grasas * f });
  } else {
    s.kcal = k.kcal || 0;
    s.sinMacros.push(c);
  }
  return s;
}
export function sumar(cs: Comida[], uid: string, ctx: Contexto): Suma {
  const t: Suma = { kcal: 0, p: 0, h: 0, g: 0, sinMacros: [] };
  for (const c of cs) {
    const m = macros(c, uid, ctx);
    t.kcal += m.kcal; t.p += m.p; t.h += m.h; t.g += m.g;
    t.sinMacros.push(...m.sinMacros);
  }
  return t;
}

// ---------- Sobras (como la vista cc_sobras): lo cocinado menos lo que se come ahí y en sus sobras.
const total = (c: Comida) => c.cc_comensales.reduce((a, k) => a + (k.cantidad || 0), 0);
export function quedan(origen: Comida, cs: Comida[]) {
  return (origen.raciones_cocinadas || 0) - total(origen) - cs.filter((x) => x.sobras_de === origen.id).reduce((a, x) => a + total(x), 0);
}
export type Sobra = { origen: Comida; quedan: number; r: Receta };
// Sin colocar: de recetas que se reparten por raciones. Lo que se hace entero queda «en la nevera».
export function sobras(cs: Comida[], ctx: Contexto, entero: boolean): Sobra[] {
  return ordenar(cs.filter((c) => c.tipo === 'receta' && !c.sobras_descartadas))
    .map((origen) => ({ origen, quedan: quedan(origen, cs), r: recetaDe(origen, ctx)?.r }))
    .filter((x): x is Sobra => !!x.r && x.quedan > 0.01 && !!x.r.rinde === entero);
}
// A dónde han ido las sobras de una receta: «la cena del miércoles».
export const destinos = (origen: Comida, cs: Comida[]) => ordenar(cs.filter((x) => x.sobras_de === origen.id));

// ---------- Cómo se lee cada cosa
export const porciones = (r: Receta) => r.rinde?.porciones;
// «1 ración», «½ pizza», «2 porciones» (si la tarta va en porciones)
export function cantidadReceta(r: Receta, n: number) {
  const p = porciones(r);
  if (p) { const x = Math.round(n * p * 4) / 4; return `${fraccion(x)} ${x > 1 ? 'porciones' : 'porción'}`; }
  return unidades(r, n);
}
export const pasoRaciones = (r: Receta) => (r.rinde ? (porciones(r) ? 1 / porciones(r)! : 0.25) : 0.5);
export function cantidadAlimento(cantidad: number, unidad: string | null) {
  const u = unidad || 'ud';
  if (u === 'ud') return `${fraccion(cantidad)} ${cantidad > 1 ? 'unidades' : 'unidad'}`;
  return `${num(cantidad, 1)} ${u}`;
}
export function nombreAlimento(i: Ingrediente | undefined, cantidad: number, unidad: string | null) {
  if (!i) return 'Alimento';
  return mayus((unidad || 'ud') === 'ud' && cantidad > 1 && i.plural ? i.plural : i.nombre);
}

export function describir(c: Comida, cs: Comida[], ctx: Contexto): { t1: string; t2: string } {
  const k = comensal(c, ctx.yo.usuario_id) || c.cc_comensales[0];
  if (c.tipo === 'receta' || c.tipo === 'sobras') {
    const x = recetaDe(c, ctx);
    if (!x) return { t1: 'Receta', t2: '' };
    const partes: string[] = [];
    if (x.r.variantes.length > 1 && x.va.nombre) partes.push(x.va.nombre);
    if (k?.cantidad) partes.push(cantidadReceta(x.r, k.cantidad));
    if (c.tipo === 'receta') {
      const q = quedan(c, cs);
      const ds = destinos(c, cs);
      if (q > 0.01 && !c.sobras_descartadas) partes.push(x.r.rinde ? `${cantidadReceta(x.r, q)} en la nevera` : `${queda(x.r, q).replace(/^Queda/, "sobra").replace(/ raci(ón|ones)$/, "")} sin colocar`);
      else if (ds.length && !x.r.rinde) partes.push(`sobras para ${LAcorto(ds[0])}`);
    }
    return { t1: c.tipo === 'sobras' ? (x.r.rinde ? x.r.titulo : 'Sobras de ' + minus(x.r.titulo)) : x.r.titulo, t2: partes.join(' · ') };
  }
  if (c.tipo === 'alimento') {
    const i = c.ingrediente_id ? ctx.ingredientes.get(c.ingrediente_id) : undefined;
    const n = k?.cantidad || 0;
    return { t1: nombreAlimento(i, n, c.unidad), t2: cantidadAlimento(n, c.unidad) };
  }
  const kcal = k?.kcal;
  if (c.tipo === 'fuera') return { t1: c.texto || 'Fuera', t2: 'Fuera de casa' + (kcal ? ` · ≈ ${num(kcal)} kcal` : '') };
  return { t1: c.texto || '', t2: kcal ? `≈ ${num(kcal)} kcal` : 'Sin macros' };
}
const LAcorto = (c: Comida) => `${LA[c.momento]} del ${nombreDia(c.fecha)}`;

// ---------- Cambios, con aviso al otro móvil
let canal: RealtimeChannel | null = null;
// Cuando el otro cambia algo, este móvil vuelve a leerlo. Solo viaja la señal, no los datos.
export function useAvisosHogar() {
  const { yo } = useSesion();
  const qc = useQueryClient();
  const hogar = yo?.hogar_id;
  useEffect(() => {
    if (!hogar) return;
    const ch = supabase.channel('cc-hogar-' + hogar)
      .on('broadcast', { event: 'cambio' }, ({ payload }) => qc.invalidateQueries({ queryKey: [(payload as { que: string }).que] }))
      .subscribe();
    canal = ch;
    return () => { canal = null; supabase.removeChannel(ch); };
  }, [hogar, qc]);
}
export function avisarCambio(qc: QueryClient, que = 'comidas') {
  qc.invalidateQueries({ queryKey: [que] });
  canal?.send({ type: 'broadcast', event: 'cambio', payload: { que } });
}
// Cambio inmediato en todas las semanas guardadas (luego se confirma con la base de datos).
export function cambiarCache(qc: QueryClient, f: (cs: Comida[]) => Comida[]) {
  qc.setQueriesData<Comida[]>({ queryKey: ['comidas'] }, (cs) => (cs ? f(cs) : cs));
}
const todasEnCache = (qc: QueryClient) => {
  const m = new Map<string, Comida>();
  for (const [, cs] of qc.getQueriesData<Comida[]>({ queryKey: ['comidas'] })) for (const c of cs || []) m.set(c.id, c);
  return [...m.values()];
};

export type NuevaComida = {
  fecha: string; momento: Momento; tipo: TipoComida; receta_id?: string; variante_id?: string; raciones_cocinadas?: number;
  sobras_de?: string; ingrediente_id?: string; unidad?: string | null; texto?: string; comensales: Comensal[];
};
export async function anadirComida(qc: QueryClient, yo: Miembro, n: NuevaComida) {
  const { comensales, ...fila } = n;
  const enHueco = todasEnCache(qc).filter((c) => c.fecha === n.fecha && c.momento === n.momento).length;
  const c = datos(await supabase.from('cc_comidas').insert({ ...fila, hogar_id: yo.hogar_id, creado_por: yo.usuario_id, orden: enHueco }).select('id').single())!;
  if (comensales.length) {
    const r = await supabase.from('cc_comensales').insert(comensales.map((k) => ({ ...k, comida_id: c.id })));
    if (r.error) { await supabase.from('cc_comidas').delete().eq('id', c.id); throw r.error; }
  }
  avisarCambio(qc);
  return c.id;
}

const COLUMNAS = ['id', 'hogar_id', 'fecha', 'momento', 'orden', 'tipo', 'receta_id', 'variante_id', 'raciones_cocinadas', 'sobras_de', 'sobras_descartadas', 'ingrediente_id', 'unidad', 'texto', 'creado_por'] as const;
// Quita una comida (y las sobras que salen de ella). Devuelve cómo deshacerlo.
export async function quitarComida(qc: QueryClient, c: Comida) {
  const todas = todasEnCache(qc);
  const copia = [c, ...todas.filter((x) => x.sobras_de === c.id)];
  cambiarCache(qc, (cs) => cs.filter((x) => !copia.some((y) => y.id === x.id)));
  try {
    datos(await supabase.from('cc_comidas').delete().eq('id', c.id));
  } finally {
    avisarCambio(qc);
  }
  return async () => {
    for (const x of copia) {
      const fila = Object.fromEntries(COLUMNAS.map((k) => [k, x[k]])) as Fila<'cc_comidas'>;
      datos(await supabase.from('cc_comidas').insert(fila));
    }
    const ks = copia.flatMap((x) => x.cc_comensales.map((k) => ({ ...k, comida_id: x.id })));
    if (ks.length) datos(await supabase.from('cc_comensales').insert(ks));
    avisarCambio(qc);
  };
}

export async function moverComida(qc: QueryClient, c: Comida, fecha: string, momento: Momento) {
  cambiarCache(qc, (cs) => cs.map((x) => (x.id === c.id ? { ...x, fecha, momento } : x)));
  try {
    datos(await supabase.from('cc_comidas').update({ fecha, momento }).eq('id', c.id));
  } finally {
    avisarCambio(qc);
  }
}

// Quién come y cuánto. Si entre todos coméis más de lo cocinado, se cocina más.
export async function cambiarComensales(qc: QueryClient, c: Comida, ks: Comensal[]) {
  const nuevos = ks.filter((k) => (k.cantidad ?? 1) > 0);
  let cocinadas = c.raciones_cocinadas;
  if (c.tipo === 'receta') {
    const otras = todasEnCache(qc).filter((x) => x.sobras_de === c.id).reduce((a, x) => a + total(x), 0);
    const comen = nuevos.reduce((a, k) => a + (k.cantidad || 0), 0);
    if ((cocinadas || 0) < comen + otras) cocinadas = Math.ceil(comen + otras);
  }
  cambiarCache(qc, (cs) => cs.map((x) => (x.id === c.id ? { ...x, raciones_cocinadas: cocinadas, cc_comensales: nuevos } : x)));
  try {
    const fuera = c.cc_comensales.filter((k) => !nuevos.some((n) => n.usuario_id === k.usuario_id)).map((k) => k.usuario_id);
    if (fuera.length) datos(await supabase.from('cc_comensales').delete().eq('comida_id', c.id).in('usuario_id', fuera));
    if (nuevos.length) datos(await supabase.from('cc_comensales').upsert(nuevos.map((k) => ({ ...k, comida_id: c.id }))));
    if (cocinadas !== c.raciones_cocinadas) datos(await supabase.from('cc_comidas').update({ raciones_cocinadas: cocinadas }).eq('id', c.id));
  } finally {
    avisarCambio(qc);
  }
}

export async function descartarSobras(qc: QueryClient, origen: Comida, si: boolean) {
  cambiarCache(qc, (cs) => cs.map((x) => (x.id === origen.id ? { ...x, sobras_descartadas: si } : x)));
  try {
    datos(await supabase.from('cc_comidas').update({ sobras_descartadas: si }).eq('id', origen.id));
  } finally {
    avisarCambio(qc);
  }
}

// Sobras puestas en un hueco: para los dos si da para dos raciones; si no, para quien las coloca.
export function comensalesSobras(s: Sobra, ctx: Contexto): Comensal[] {
  const paso = pasoRaciones(s.r);
  if (s.r.rinde) return [{ usuario_id: ctx.yo.usuario_id, cantidad: Math.min(s.quedan, paso), kcal: null }];
  if (s.quedan >= 2 && ctx.miembros.length > 1) return ctx.miembros.map((m) => ({ usuario_id: m.usuario_id, cantidad: 1, kcal: null }));
  return [{ usuario_id: ctx.yo.usuario_id, cantidad: Math.min(1, s.quedan), kcal: null }];
}

export const errorCuadrante = (e: unknown) =>
  /fetch|network|load failed/i.test(e instanceof Error ? e.message : String((e as { message?: string })?.message || e)) || !navigator.onLine
    ? 'Sin conexión: no se ha guardado.' : 'No se ha podido guardar. Vuelve a probar.';// «Queda 1 ración», «Quedan 8 porciones»
export function queda(r: Receta, n: number) {
  const t = cantidadReceta(r, n);
  return (/s$/.test(t) ? 'Quedan ' : 'Queda ') + t;
}

