import { useQuery } from '@tanstack/react-query';
import { supabase } from './supabase';
import { datos } from './consultas';
import { fraccion, minutos, num } from './formato';
import type { Database } from './tipos-db';

type Enums = Database['public']['Enums'];
export type Fase = Enums['cc_fase'];
export type TipoPlato = Enums['cc_tipo_plato'];
export type EtiquetaNota = Enums['cc_etiqueta_nota'];

// Formato de cc_receta_json / cc_recetario (los nulos no vienen).
export type Variante = { slug: string; nombre?: string; preparacion: number; coccion: number; reposo: number; raciones: number; dificultad: Enums['cc_dificultad'] };
export type LineaIngrediente = {
  clave: string; variantes?: string[]; grupo?: string; ingrediente: string; nombre: string; plural?: string;
  cantidad?: number; unidad?: string; nota?: string; opcional?: boolean; cuenta_macros?: boolean; gramos_unidad?: number;
  opciones?: { ingrediente: string; nombre: string }[];
};
export type Paso = { variantes?: string[]; fase: Fase; texto: string; temporizador?: number; consejo?: { etiqueta: string; texto: string } };
export type Nota = { variantes?: string[]; etiqueta: EtiquetaNota; texto: string };
export type Macros = { kcal: number; proteinas: number; hidratos: number; grasas: number; fibra?: number; azucares?: number; saturadas?: number; sal?: number; lineas_sin_peso?: number };
export type Receta = {
  slug: string; titulo: string; descripcion: string; tipos: TipoPlato[]; etiquetas: string[]; alta: string; actualizado: string; foto?: string;
  rinde?: { nombre: string; plural: string; porciones?: number };
  variantes: Variante[]; ingredientes: LineaIngrediente[]; pasos?: Paso[]; notas?: Nota[]; macros: Record<string, Macros>;
};

// Todo el recetario de una vez: se guarda en el móvil y se abre sin cobertura.
export function useRecetario() {
  return useQuery({
    queryKey: ['recetario'],
    queryFn: async () => (datos(await supabase.rpc('cc_recetario')) as unknown as Receta[]),
    staleTime: 5 * 60_000,
  });
}

export function useReceta(slug: string) {
  const q = useRecetario();
  return { ...q, receta: q.data?.find((r) => r.slug === slug) };
}

// Catálogo mínimo para la búsqueda por la nevera.
export type IngredienteNevera = { nombre: string; plural: string | null; basico: boolean };
export function useCatalogoNevera() {
  return useQuery({
    queryKey: ['catalogo-nevera'],
    queryFn: async () => datos(await supabase.from('cc_ingredientes').select('nombre, plural, basico').order('nombre')),
    staleTime: 30 * 60_000,
  });
}

export const FASES: Record<Fase, string> = { dia_antes: 'El día antes', previa: 'Previa', preparacion: 'Preparación', al_servir: 'Al servir' };
export const ORDEN_FASES = Object.keys(FASES) as Fase[];
export const ETIQUETAS: Record<EtiquetaNota, string> = { consejo: 'Consejo', variante: 'Variante', se_conserva: 'Se conserva', para_servir: 'Para servir', truco: 'Truco' };
export const DIFICULTAD = { facil: 'Fácil', media: 'Media', dificil: 'Difícil' } as const;
export const TIPOS: TipoPlato[] = ['carne', 'pescado', 'arroz', 'pasta', 'guisos', 'legumbres', 'verduras', 'sopas-y-cremas', 'ensaladas', 'masas-y-panes', 'pizzas', 'salsas', 'aperitivos', 'postres'];
export const tipoTexto = (t: string) => t.charAt(0).toUpperCase() + t.slice(1).replace(/-/g, ' ');

export const deVariante = (x: { variantes?: string[] }, v?: string) => !x.variantes || v == null || x.variantes.includes(v);
export const variante = (r: Receta, v?: string | null) => r.variantes.find((x) => x.slug === v) || r.variantes[0];
export const macrosDe = (r: Receta, va: Variante): Macros => r.macros[va.slug] || { kcal: 0, proteinas: 0, hidratos: 0, grasas: 0 };

// «2 raciones», «1 ½ pizzas»
export const unidades = (r: Receta, n: number) =>
  r.rinde ? `${fraccion(n)} ${n > 1 ? r.rinde.plural : r.rinde.nombre}` : `${fraccion(n)} ${n > 1 ? 'raciones' : 'ración'}`;

export function cantidad(l: Pick<LineaIngrediente, 'cantidad' | 'unidad'>, factor: number) {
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
const nombreLinea = (l: LineaIngrediente, factor: number) => (!l.unidad && l.plural && (l.cantidad ?? 1) * factor > 1 ? l.plural : l.nombre);

export type Linea = LineaIngrediente & { i: number; alGusto: boolean; cant: string; nom: string };
export function lineas(r: Receta, v: string, factor: number): Linea[] {
  return r.ingredientes
    .map((l, i) => ({ ...l, i }))
    .filter((l) => deVariante(l, v))
    .map((l) => {
      const alGusto = l.cantidad == null && l.nota === 'al gusto';
      return { ...l, alGusto, cant: cantidad(l, factor), nom: nombreLinea(l, factor), nota: alGusto ? undefined : l.nota };
    });
}

export type PasoN = Paso & { i: number; n: number };
export function pasos(r: Receta, v: string): PasoN[] {
  let n = 0;
  return (r.pasos || [])
    .map((p, i) => ({ ...p, i }))
    .filter((p) => deVariante(p, v))
    .sort((a, b) => ORDEN_FASES.indexOf(a.fase) - ORDEN_FASES.indexOf(b.fase) || a.i - b.i)
    .map((p) => ({ ...p, n: ++n }));
}

// Menciones a ingredientes en los pasos: «Dora el [pollo|pollo]».
export type Trozo = { texto: string; clave?: string };
export function trozosPaso(t: string): Trozo[] {
  const out: Trozo[] = [];
  let ultimo = 0;
  for (const m of t.matchAll(/\[([^|\]]+)\|([^\]]+)\]/g)) {
    if (m.index! > ultimo) out.push({ texto: t.slice(ultimo, m.index) });
    out.push({ texto: m[1], clave: m[2] });
    ultimo = m.index! + m[0].length;
  }
  if (ultimo < t.length) out.push({ texto: t.slice(ultimo) });
  return out;
}
export const textoPlano = (t: string) => trozosPaso(t).map((x) => x.texto).join('');
export const claves = (t: string) => trozosPaso(t).flatMap((x) => (x.clave ? [x.clave] : []));

// Tiempo de trabajo y, aparte, la espera: «1 h 20 min · 2 h de reposo», «2 h 45 min · empieza el día antes».
export const diaAntes = (r: Receta, v: string) => (r.pasos || []).some((p) => p.fase === 'dia_antes' && deVariante(p, v));
export const espera = (r: Receta, va: Variante) => (diaAntes(r, va.slug) ? 'empieza el día antes' : va.reposo ? `${minutos(va.reposo)} de reposo` : '');
export const tiempoLista = (r: Receta, va: Variante) => [minutos(va.preparacion + va.coccion), espera(r, va)].filter(Boolean).join(' · ');
// Lo que va con «rinde» cuenta por la pieza entera: «2510 kcal la pizza entera», «1514 kcal el brownie entero».
export const entera = (r: Receta) => (/a$/.test(r.rinde!.nombre) ? `la ${r.rinde!.nombre} entera` : `el ${r.rinde!.nombre} entero`);
export const kcalLista = (r: Receta, va: Variante) => `${num(macrosDe(r, va).kcal)} kcal ${r.rinde ? entera(r) : 'por ración'}`;
