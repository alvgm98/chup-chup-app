import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase, type Fila } from './supabase';
import { clienteConsultas, datos } from './consultas';
import { avisarCambio, gramos, recetaDe, type Comida, type Contexto } from './cuadrante';
import { cantidad as cantidadLinea, deVariante } from './recetas';
import { fraccion, lista, minus, num } from './formato';
import { pluralDe } from './retocar';
import type { Ingrediente, Tienda } from './catalogo';

export type Lista = Fila<'cc_listas'>;
export type Item = Fila<'cc_lista_items'>;

export function useListas() {
  return useQuery({
    queryKey: ['listas'],
    queryFn: async () => conPendientes(datos(await supabase.from('cc_listas').select('*').order('orden').order('creado')) as Lista[], enListas),
    staleTime: 15_000,
  });
}
// Todas las cosas de las listas que ves (las comunes y las tuyas): son pocas y así se abren sin cobertura.
export function useItems() {
  return useQuery({
    queryKey: ['lista-items'],
    queryFn: async () => conPendientes(datos(await supabase.from('cc_lista_items').select('*').order('creado')) as Item[], enItems),
    staleTime: 15_000,
  });
}

// ---------- Cambios: se aplican al momento en pantalla y se envían en orden, también si se hicieron sin red.
export type NuevoItem = Pick<Item, 'id' | 'lista_id' | 'ingrediente_id' | 'texto' | 'cantidad' | 'unidad' | 'nota' | 'tienda_id' | 'pasillo_id'>
  & Partial<Pick<Item, 'marcado' | 'marcado_en' | 'marcado_por'>>;
export type Op =
  | { op: 'lista'; fila: { id: string; nombre: string; dueno_id: string | null } }
  | { op: 'borrar-lista'; id: string }
  | { op: 'insertar'; filas: NuevoItem[] }
  | { op: 'cantidad'; id: string; cantidad: number | null; nota: string | null }
  | { op: 'marcar'; id: string; marcado: boolean; por: string | null; en: string | null }
  | { op: 'quitar'; ids: string[] };

async function ejecutar(o: Op) {
  if (o.op === 'lista') datos(await supabase.from('cc_listas').upsert(o.fila, { onConflict: 'id', ignoreDuplicates: true }));
  else if (o.op === 'borrar-lista') datos(await supabase.from('cc_listas').delete().eq('id', o.id));
  else if (o.op === 'insertar') datos(await supabase.from('cc_lista_items').upsert(o.filas, { onConflict: 'id', ignoreDuplicates: true }));
  else if (o.op === 'cantidad') datos(await supabase.from('cc_lista_items').update({ cantidad: o.cantidad, nota: o.nota }).eq('id', o.id));
  else if (o.op === 'marcar') datos(await supabase.from('cc_lista_items').update({ marcado: o.marcado, marcado_por: o.por, marcado_en: o.en }).eq('id', o.id));
  else if (o.ids.length) datos(await supabase.from('cc_lista_items').delete().in('id', o.ids));
}

// Se registra al cargar el módulo para que lo que quedó en cola sin red se pueda enviar tras reabrir la app.
clienteConsultas.setMutationDefaults(['compra'], {
  mutationFn: ejecutar,
  scope: { id: 'compra' },
  // Con mala cobertura se sigue intentando (cada vez más espaciado) hasta que entre: no se pierde nada.
  retry: (_n, e) => /fetch|network|load failed/i.test(e.message),
  retryDelay: (n) => Math.min(1000 * 2 ** n, 15_000),
  // Al enviar lo último de la cola, se refresca y se avisa al otro móvil.
  onSettled: () => {
    if (clienteConsultas.isMutating({ mutationKey: ['compra'] }) > 1) return;
    avisarCambio(clienteConsultas, 'lista-items');
    avisarCambio(clienteConsultas, 'listas');
  },
});

// Cómo queda cada caché tras un cambio. También se aplica a lo que llega de la base de datos mientras
// quedan cambios por enviar, para que un refresco no deshaga en pantalla lo que ya marcaste sin cobertura.
function enItems(xs: Item[], o: Op): Item[] {
  if (o.op === 'insertar') {
    const ahora = new Date().toISOString();
    const nuevos = o.filas.map((f) => ({ marcado: false, marcado_en: null, marcado_por: null, creado_por: null, creado: ahora, actualizado: ahora, ...f }));
    return [...xs.filter((x) => !nuevos.some((n) => n.id === x.id)), ...nuevos];
  }
  if (o.op === 'cantidad') return xs.map((x) => (x.id === o.id ? { ...x, cantidad: o.cantidad, nota: o.nota } : x));
  if (o.op === 'marcar') return xs.map((x) => (x.id === o.id ? { ...x, marcado: o.marcado, marcado_por: o.por, marcado_en: o.en } : x));
  if (o.op === 'quitar') return xs.filter((x) => !o.ids.includes(x.id));
  if (o.op === 'borrar-lista') return xs.filter((x) => x.lista_id !== o.id);
  return xs;
}
function enListas(ls: Lista[], o: Op): Lista[] {
  if (o.op === 'lista' && !ls.some((l) => l.id === o.fila.id)) {
    const ahora = new Date().toISOString();
    return [...ls, { ...o.fila, hogar_id: '', orden: 0, creado: ahora, actualizado: ahora }];
  }
  if (o.op === 'borrar-lista') return ls.filter((l) => l.id !== o.id);
  return ls;
}
function conPendientes<T>(xs: T[], f: (xs: T[], o: Op) => T[]) {
  const ops = clienteConsultas.getMutationCache().findAll({ mutationKey: ['compra'], status: 'pending' }).map((m) => m.state.variables as Op);
  return ops.reduce(f, xs);
}

export function useCompra(alFallar: (mensaje: string) => void) {
  const qc = useQueryClient();
  const m = useMutation<void, Error, Op>({ mutationKey: ['compra'], scope: { id: 'compra' } });
  return (o: Op) => {
    qc.setQueryData<Item[]>(['lista-items'], (xs = []) => enItems(xs, o));
    qc.setQueryData<Lista[]>(['listas'], (ls = []) => enListas(ls, o));
    m.mutate(o, {
      onError: (e) => {
        qc.invalidateQueries({ queryKey: ['lista-items'] });
        qc.invalidateQueries({ queryKey: ['listas'] });
        alFallar(/row-level security|permission/i.test(e.message) ? 'Esa lista no es tuya.' : 'No se ha podido guardar. Vuelve a probar.');
      },
    });
  };
}

// Ids de lo que aún no ha llegado a la base de datos (para marcarlo sin cobertura).
export function usePendientes() {
  const ops = useMutationState({ filters: { mutationKey: ['compra'], status: 'pending' }, select: (m) => m.state.variables as Op });
  const ids = new Set<string>();
  for (const o of ops) {
    if (o.op === 'insertar') o.filas.forEach((f) => ids.add(f.id));
    else if (o.op === 'marcar' || o.op === 'cantidad') ids.add(o.id);
    else if (o.op === 'lista') ids.add(o.fila.id);
  }
  return ids;
}

// ---------- Cómo se lee una cantidad de la lista
export function redondeo(v: number, u: 'g' | 'ml') {
  const r = v >= 250 ? Math.round(v / 10) * 10 : v >= 20 ? Math.round(v / 5) * 5 : Math.max(1, Math.round(v));
  return r >= 1000 ? num(r / 1000, 2) + (u === 'g' ? ' kg' : ' l') : r + ' ' + u;
}
export function cantidadItem(x: Pick<Item, 'cantidad' | 'unidad'>) {
  if (x.cantidad == null) return '';
  if (x.unidad === 'g' || x.unidad === 'ml') return redondeo(x.cantidad, x.unidad);
  if (!x.unidad) return fraccion(x.cantidad);
  if (['cda', 'cdta', 'pizca'].includes(x.unidad)) return cantidadLinea({ cantidad: x.cantidad, unidad: x.unidad }, 1);
  return fraccion(x.cantidad) + ' ' + (x.cantidad > 1 ? pluralDe(x.unidad) : x.unidad);
}

// ---------- Juntar lo que piden las comidas de unos días
export type Propuesta = {
  clave: string; ing: Ingrediente; nombre: string; cantidad: number | null; unidad: string | null; nota: string | null;
};
type Pedido = { ing: Ingrediente; gramos: number; sinPeso: boolean; partes: Map<string, { n: number; nombre?: string; plural?: string }>; de: Set<string> };

// «Gyros de pollo» → «gyros»; «Pizza de gorgonzola y pera» → «pizza»
const corto = (titulo: string) => minus(titulo.split(/ (?:con|al|a la|de|en) /)[0]);

export function juntar(comidas: Comida[], ctx: Contexto): Propuesta[] {
  const porNombre = new Map([...ctx.ingredientes.values()].map((i) => [i.nombre, i]));
  const m = new Map<string, Pedido>();
  const anotar = (ing: Ingrediente | undefined, cant: number | null, unidad: string | null, g: number, de: string | null, lin?: { nombre: string; plural?: string }) => {
    if (!ing || ing.basico || !ing.se_compra) return;
    if (!m.has(ing.id)) m.set(ing.id, { ing, gramos: 0, sinPeso: false, partes: new Map(), de: new Set() });
    const x = m.get(ing.id)!;
    if (de) x.de.add(de);
    if (cant == null) return;
    if (g > 0) x.gramos += g; else x.sinPeso = true;
    let u = unidad || 'ud';
    if (u === 'kg') { u = 'g'; cant *= 1000; }
    if (u === 'l') { u = 'ml'; cant *= 1000; }
    const p = x.partes.get(u) || { n: 0, ...lin };
    p.n += cant;
    x.partes.set(u, p);
  };
  for (const c of comidas) {
    if (c.tipo === 'receta') {
      const x = recetaDe(c, ctx);
      if (!x) continue;
      const f = (c.raciones_cocinadas || x.va.raciones) / x.va.raciones;
      for (const l of x.r.ingredientes) {
        if (!deVariante(l, x.va.slug) || l.opcional) continue;
        const ing = porNombre.get(l.ingrediente);
        const cant = l.cantidad == null ? null : l.cantidad * f;
        const g = cant == null || !ing ? 0 : l.gramos_unidad ? cant * l.gramos_unidad : gramos(ing, cant, l.unidad || null);
        anotar(ing, cant, l.unidad || null, g, corto(x.r.titulo), { nombre: l.nombre, plural: l.plural });
      }
    } else if (c.tipo === 'alimento' && c.ingrediente_id) {
      const ing = ctx.ingredientes.get(c.ingrediente_id);
      const cant = c.cc_comensales.reduce((a, k) => a + (k.cantidad || 0), 0);
      anotar(ing, cant, c.unidad, ing ? gramos(ing, cant, c.unidad) : 0, null);
    }
  }
  return [...m.values()].map(propuesta);
}

function propuesta(x: Pedido): Propuesta {
  const { ing } = x;
  const de = [...x.de];
  const env = ing.envase;
  const eq = env && env !== 'g' ? ing.cc_equivalencias.find((e) => e.unidad === env) : undefined;
  const conPeso = x.gramos > 0 && !x.sinPeso;
  let cantidad: number | null = null;
  let unidad: string | null = null;
  if (env === 'g' && conPeso) { cantidad = Math.round(x.gramos); unidad = 'g'; }
  else if (eq && conPeso) { cantidad = Math.max(1, Math.ceil(x.gramos / eq.gramos - 0.1)); unidad = env === 'ud' ? null : env; }
  else if (x.partes.size === 1) {
    const [u, p] = [...x.partes][0];
    cantidad = p.n; unidad = u === 'ud' ? null : u;
  }
  const nombre = !unidad && cantidad != null && cantidad > 1 && ing.plural ? ing.plural : ing.nombre;
  // Debajo, lo que piden las recetas, si no es lo mismo que se compra.
  const igual = x.partes.size === 1 && [...x.partes.keys()][0] === (unidad || 'ud');
  const partes = [...x.partes].map(([u, p]) => parte(u, p, ing)).join(' + ');
  const nota = igual || !x.partes.size ? (de.length ? lista(de) : null) : partes + (de.length ? ': ' + lista(de) : '');
  return { clave: ing.id, ing, nombre, cantidad, unidad, nota };
}

function parte(u: string, p: { n: number; nombre?: string; plural?: string }, ing: Ingrediente) {
  if (u === 'g' || u === 'ml') return redondeo(p.n, u);
  if (u !== 'ud') return cantidadLinea({ cantidad: p.n, unidad: u }, 1);
  // «15 dientes» (de «dientes de ajo»), «½ lima»
  const suf = ' de ' + ing.nombre;
  const nom = (p.n > 1 ? p.plural || p.nombre : p.nombre) || (p.n > 1 && ing.plural) || ing.nombre;
  return fraccion(p.n) + ' ' + (nom.endsWith(suf) ? nom.slice(0, -suf.length) : nom);
}

// ---------- Orden en el súper: por tienda y, dentro, por pasillo
export function ordenTiendas(tiendas: Tienda[] | undefined) {
  const t = new Map((tiendas || []).map((x) => [x.id, x]));
  const p = new Map((tiendas || []).flatMap((x) => x.cc_pasillos.map((y) => [y.id, y] as const)));
  return {
    tienda: (id: string | null) => (id ? t.get(id) : undefined),
    pasillo: (id: string | null) => (id ? p.get(id) : undefined),
    comparar: (a: { tienda_id: string | null; pasillo_id: string | null; nombre: string }, b: { tienda_id: string | null; pasillo_id: string | null; nombre: string }) =>
      (a.tienda_id ? t.get(a.tienda_id)?.orden ?? 99 : 999) - (b.tienda_id ? t.get(b.tienda_id)?.orden ?? 99 : 999)
      || (a.pasillo_id ? p.get(a.pasillo_id)?.orden ?? 99 : 999) - (b.pasillo_id ? p.get(b.pasillo_id)?.orden ?? 99 : 999)
      || a.nombre.localeCompare(b.nombre, 'es'),
  };
}

export const nuevoId = () => crypto.randomUUID();
