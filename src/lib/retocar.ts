// Lógica de «Retocar receta»: el borrador, las menciones de los pasos, las cantidades y la foto.
import { supabase } from './supabase';
import { fraccion, num } from './formato';
import { deVariante, textoPlano, trozosPaso, type LineaIngrediente, type Nota, type Paso, type Receta } from './recetas';

export type LineaEd = LineaIngrediente & { id: number; cant: string };
export type PasoEd = Paso & { id: number; plano: string; original?: string };
export type NotaEd = Nota & { id: number };
export type Borrador = {
  titulo: string; descripcion: string; variantes: Receta['variantes'];
  ingredientes: LineaEd[]; pasos: PasoEd[]; notas: NotaEd[];
  foto: string | null; fotoNueva: { blob: Blob; url: string } | null;
  va: string; // la forma (variante) que se está retocando
};

let siguiente = 1;
const nuevoId = () => siguiente++;

// 150 → «150»; 1,5 → «1 ½»; 0,33 → «0,33»
export const cantidadTexto = (x?: number) =>
  x == null ? '' : Number.isInteger(x) ? String(x) : Number.isInteger(x * 4) ? fraccion(x) : num(x, 2);

const FR: Record<string, number> = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };
// «1 ½», «1/2», «1 1/2», «0,5», «250». Vacío = sin cantidad. NaN = no se entiende.
export function leerCantidad(s: string): number | null {
  const t = s.trim().replace(',', '.');
  if (!t) return null;
  let m = t.match(/^(\d+(?:\.\d+)?)?\s*([¼½¾⅓⅔⅛])?$/);
  if (m && (m[1] || m[2])) return Number(m[1] || 0) + (m[2] ? FR[m[2]] : 0);
  m = t.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/);
  if (m && Number(m[3])) return Number(m[1] || 0) + Number(m[2]) / Number(m[3]);
  return NaN;
}

// Plural en español para un nombre que se ha cambiado: «cebolla morada» → «cebollas moradas»,
// «diente de ajo» → «dientes de ajo», «limón» → «limones».
const PARA = new Set(['de', 'del', 'con', 'para', 'en', 'al', 'a', 'sin', 'y', 'o']);
const SIN_TILDE: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
function pluralPalabra(w: string) {
  if (w.length < 2 || /^[A-Z0-9]+$/.test(w) || /[sx]$/i.test(w)) return w;
  if (/z$/i.test(w)) return w.slice(0, -1) + 'ces';
  if (/[aeiouáéó]$/i.test(w)) return w + 's';
  const m = w.match(/^(.*)([áéíóú])([a-zñ])$/i);
  return m ? m[1] + SIN_TILDE[m[2].toLowerCase()] + m[3] + 'es' : w + 'es';
}
export function pluralDe(nombre: string) {
  let parar = false;
  return nombre.split(' ').map((w) => {
    if (parar || !w) return w;
    if (PARA.has(w.toLowerCase())) { parar = true; return w; }
    return pluralPalabra(w);
  }).join(' ');
}

export function borradorDe(r: Receta, va: string): Borrador {
  return {
    titulo: r.titulo,
    descripcion: r.descripcion,
    variantes: r.variantes.map((v) => ({ ...v })),
    ingredientes: r.ingredientes.map((l) => ({ ...l, id: nuevoId(), cant: cantidadTexto(l.cantidad) })),
    pasos: (r.pasos || []).map((p) => ({ ...p, id: nuevoId(), plano: textoPlano(p.texto), original: p.texto })),
    notas: (r.notas || []).map((n) => ({ ...n, id: nuevoId() })),
    foto: r.foto || null,
    fotoNueva: null,
    va,
  };
}

// Lo nuevo va solo a la forma que se retoca (si hay varias); lo compartido se edita en todas.
export const deEsta = (b: Borrador) => (b.variantes.length > 1 ? [b.va] : undefined);
// Quitar algo en una forma no lo quita de las demás.
export function quitarDeEsta<T extends { id: number; variantes?: string[] }>(b: Borrador, xs: T[], id: number): T[] {
  return xs.flatMap((x) => {
    if (x.id !== id) return [x];
    const vs = (x.variantes || b.variantes.map((v) => v.slug)).filter((v) => v !== b.va);
    return vs.length ? [{ ...x, variantes: vs }] : [];
  });
}

export const nuevaLinea = (b: Borrador, ing: { nombre: string; plural: string | null; porUnidad: boolean }): LineaEd => {
  const base = ing.nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const usadas = new Set(b.ingredientes.map((l) => l.clave));
  let clave = base;
  for (let k = 2; usadas.has(clave); k++) clave = `${base}-${k}`;
  return { id: nuevoId(), clave, ingrediente: ing.nombre, nombre: ing.nombre, plural: ing.plural || undefined, unidad: ing.porUnidad ? undefined : 'g', cant: '', variantes: deEsta(b) };
};
export const nuevoPaso = (b: Borrador, fase: Paso['fase']): PasoEd => ({ id: nuevoId(), fase, texto: '', plano: '', variantes: deEsta(b) });
export const nuevaNota = (b: Borrador): NotaEd => ({ id: nuevoId(), etiqueta: 'consejo', texto: '', variantes: deEsta(b) });

// ---------- Menciones: [texto|clave] para «En este paso»
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Claves de ingrediente que existen en todas las formas a las que se aplica el paso.
function clavesDelPaso(b: Borrador, ls: LineaEd[], p: { variantes?: string[] }) {
  const vs = p.variantes || b.variantes.map((v) => v.slug);
  const sets = vs.map((v) => new Set(ls.filter((l) => deVariante(l, v)).map((l) => l.clave)));
  return new Set([...sets[0]].filter((c) => sets.every((s) => s.has(c))));
}

// En un paso que ya existía solo se marcan sus menciones de antes y los ingredientes nuevos en la receta
// (lo que el autor dejó sin marcar, sin marcar se queda). En un paso nuevo se busca todo.
function conMenciones(b: Borrador, ls: LineaEd[], p: PasoEd, deTodos: Map<string, string>, nuevas: Set<string>) {
  const validas = clavesDelPaso(b, ls, p);
  const limpio = p.plano.replace(/\[/g, '(').replace(/\]/g, ')').replace(/\|/g, '/').trim();
  // Sin tocar: se queda como estaba, sin las menciones a ingredientes que ya no están.
  if (p.original && limpio === textoPlano(p.original).trim()) {
    return trozosPaso(p.original).map((t) => (t.clave && validas.has(t.clave) ? `[${t.texto}|${t.clave}]` : t.texto)).join('');
  }
  const propias = new Map<string, string>();
  for (const t of trozosPaso(p.original || '')) if (t.clave && validas.has(t.clave)) propias.set(t.texto.toLowerCase(), t.clave);
  const candidatos = new Map<string, Set<string>>();
  const poner = (texto: string | undefined, clave: string) => {
    if (!texto || texto.length < 3 || !validas.has(clave)) return;
    const k = texto.toLowerCase();
    candidatos.set(k, (candidatos.get(k) || new Set()).add(clave));
  };
  if (!p.original) for (const [t, c] of deTodos) poner(t, c);
  for (const l of ls) if (!p.original || nuevas.has(l.clave)) { poner(l.nombre, l.clave); poner(l.plural, l.clave); poner(l.ingrediente, l.clave); }
  const mapa = new Map(propias);
  for (const [t, cs] of candidatos) if (!mapa.has(t) && cs.size === 1) mapa.set(t, [...cs][0]);
  if (!mapa.size) return limpio;
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${[...mapa.keys()].sort((x, y) => y.length - x.length).map(esc).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  return limpio.replace(re, (m) => `[${m}|${mapa.get(m.toLowerCase())}]`);
}

// El JSON que recibe cc_guardar_receta (el mismo formato que devuelve cc_receta_json).
export function aGuardar(r: Receta, b: Borrador, foto: string | null) {
  // Si la cantidad no se ha tocado, se queda la de antes tal cual (0,333 no pasa a 0,33).
  const ingredientes = b.ingredientes.map(({ id: _i, cant, ...l }) => ({ ...l, cantidad: cant === cantidadTexto(l.cantidad) ? l.cantidad : leerCantidad(cant) ?? undefined }));
  const ls = b.ingredientes;
  const nuevas = new Set(ls.map((l) => l.clave).filter((c) => !r.ingredientes.some((x) => x.clave === c)));
  const deTodos = new Map<string, string>();
  for (const p of b.pasos) for (const t of trozosPaso(p.original || '')) if (t.clave) deTodos.set(t.texto.toLowerCase(), t.clave);
  const pasos = b.pasos.filter((p) => p.plano.trim()).map((p) => {
    const { id: _i, plano: _p, original: _o, ...resto } = p;
    return { ...resto, texto: conMenciones(b, ls, p, deTodos, nuevas) };
  });
  const notas = b.notas.filter((n) => n.texto.trim()).map(({ id: _i, ...n }) => ({ ...n, texto: n.texto.trim() }));
  return {
    slug: r.slug, titulo: b.titulo.trim(), descripcion: b.descripcion.trim(), tipos: r.tipos, etiquetas: r.etiquetas,
    rinde: r.rinde, foto: foto || undefined, alta: r.alta, variantes: b.variantes, ingredientes, pasos, notas,
  };
}

// Qué falta antes de guardar, en una frase.
export function problema(b: Borrador): string {
  if (!b.titulo.trim()) return 'Ponle un título.';
  const mal = b.ingredientes.find((l) => isNaN(leerCantidad(l.cant) as number));
  if (mal) return `No entiendo la cantidad de ${mal.nombre}: escribe por ejemplo 2, 1,5 o 1/2.`;
  for (const v of b.variantes) {
    const nombre = b.variantes.length > 1 ? ` en «${v.nombre || v.slug}»` : '';
    if (!b.ingredientes.some((l) => deVariante(l, v.slug))) return `Falta algún ingrediente${nombre}.`;
    if (!b.pasos.some((p) => deVariante(p, v.slug) && p.plano.trim())) return `Falta algún paso${nombre}.`;
    if (b.notas.filter((n) => deVariante(n, v.slug) && n.texto.trim()).length > 3) return `Como mucho, tres notas${nombre}.`;
  }
  return '';
}

// ---------- Foto: WebP, 1600 px de ancho como mucho y unos 200 KB
export async function prepararFoto(f: File): Promise<Blob> {
  const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' });
  let ancho = Math.min(1600, bmp.width);
  let ultima: Blob | null = null;
  for (;;) {
    const alto = Math.round((bmp.height * ancho) / bmp.width);
    const c = document.createElement('canvas');
    c.width = ancho;
    c.height = alto;
    c.getContext('2d')!.drawImage(bmp, 0, 0, ancho, alto);
    for (const q of [0.82, 0.72, 0.62]) {
      ultima = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/webp', q));
      if (!ultima || ultima.type !== 'image/webp') throw new Error('webp');
      if (ultima.size <= 210_000) return ultima;
    }
    if (ancho <= 900) return ultima!;
    ancho = Math.round(ancho * 0.8);
  }
}

const BUCKET = 'cc_fotos';
export async function subirFoto(slug: string, blob: Blob) {
  const ruta = `${slug}/${Date.now()}.webp`;
  const { error } = await supabase.storage.from(BUCKET).upload(ruta, blob, { contentType: 'image/webp', cacheControl: '31536000' });
  if (error) throw error;
  return supabase.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
}
export async function borrarFoto(url: string | null) {
  const ruta = url?.split(`/object/public/${BUCKET}/`)[1];
  if (ruta) await supabase.storage.from(BUCKET).remove([decodeURIComponent(ruta)]);
}
