import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from './supabase';
import { datos } from './consultas';
import { normal } from './formato';
import type { Database } from './tipos-db';

export type Fuente = Database['public']['Enums']['cc_fuente_macros'];
export const FUENTES: Record<Fuente, string> = { mercadona: 'etiqueta de Hacendado (Mercadona)', usda: 'USDA', bedca: 'BEDCA', estimacion: 'estimación', etiqueta: 'etiqueta del envase' };

export type Equivalencia = { unidad: string; gramos: number };
export type Ingrediente = {
  id: string; nombre: string; plural: string | null; basico: boolean; se_compra: boolean;
  kcal: number; proteinas: number; hidratos: number; grasas: number;
  fibra: number | null; azucares: number | null; saturadas: number | null; sal: number | null; densidad: number | null;
  fuente: Fuente; fuente_detalle: string | null;
  tienda_id: string | null; pasillo_id: string | null; envase: string | null;
  tienda: { nombre: string } | null; pasillo: { nombre: string; orden: number } | null;
  cc_equivalencias: Equivalencia[];
};
export type Tienda = { id: string; nombre: string; orden: number; cc_pasillos: { id: string; nombre: string; orden: number }[] };

const SELECT_INGREDIENTE = '*, tienda:cc_tiendas(nombre), pasillo:cc_pasillos!cc_ingredientes_pasillo_id_tienda_id_fkey(nombre, orden), cc_equivalencias(unidad, gramos)';

export function useCatalogo() {
  return useQuery({
    queryKey: ['catalogo'],
    queryFn: async () => datos(await supabase.from('cc_ingredientes').select(SELECT_INGREDIENTE).order('nombre')) as unknown as Ingrediente[],
    staleTime: 10 * 60_000,
  });
}

export function useTiendas() {
  return useQuery({
    queryKey: ['tiendas'],
    queryFn: async () => {
      const ts = datos(await supabase.from('cc_tiendas').select('id, nombre, orden, cc_pasillos(id, nombre, orden)').order('orden')) as Tienda[];
      return ts.map((t) => ({ ...t, cc_pasillos: [...t.cc_pasillos].sort((a, b) => a.orden - b.orden) }));
    },
    staleTime: 60 * 60_000,
  });
}

// Para la URL: «pimiento verde» → «pimiento-verde».
export const slugIng = (n: string) => normal(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const dondeSeCompra = (i: Ingrediente) => (i.tienda ? i.tienda.nombre + (i.pasillo ? ' · ' + i.pasillo.nombre : '') : 'Sin tienda');
export const nombreUnidad = (u: string) => (u === 'ud' ? 'unidad' : u);

// ---------- Propuestas de mercaapi (por /api/mercaapi)
export type Propuesta = {
  nombre: string; kcal: number; proteinas: number; hidratos: number; grasas: number;
  fibra?: number; azucares?: number; saturadas?: number; sal?: number; categoria?: string; envase?: Equivalencia;
};
export function usePropuestas(nombre: string, activo: boolean) {
  const q = nombre.trim();
  return useQuery({
    queryKey: ['propuestas', normal(q)],
    enabled: activo && q.length >= 3,
    queryFn: async ({ signal }) => {
      const r = await fetch('/api/mercaapi?nombre=' + encodeURIComponent(q), { signal });
      if (!r.ok) throw new Error('mercaapi');
      return (await r.json()) as Propuesta[];
    },
    staleTime: Infinity,
    retry: 1,
    networkMode: 'online',
  });
}

// La categoría del producto en Mercadona («Platos preparados fríos») → nuestro pasillo más parecido.
// El orden importa: lo más concreto primero.
const PASILLOS: [RegExp, string][] = [
  [/fruta desecada|frutos secos|aperitivo|patatas fritas|snack|aceituna|encurtido/, 'Frutos secos y aperitivos'],
  [/congelad|helado/, 'Congelados'],
  [/jam[oó]n|embutido|charcuter|fiambre|queso|pat[eé]|preparados fr[ií]os|ahumados y salazones de carne/, 'Charcutería y quesos'],
  [/fruta|verdura|hortaliza|lechuga|ensalada|hierba|setas/, 'Fruta y verdura'],
  [/pan\b|panader|boller|pasteler|tostad|picos/, 'Panadería'],
  [/aves|pollo|vacuno|cerdo|cordero|carne|hamburguesa|salchicha/, 'Carne'],
  [/pescado|marisco|salaz[oó]n|sushi/, 'Pescado y marisco'],
  [/huevo|leche|mantequilla|yogur|nata|batido|bebida vegetal|l[aá]cteo|postre/, 'Huevos y lácteos'],
  [/masa|pasta fresca|gyoza/, 'Masas y pasta fresca'],
  [/aceite|vinagre|\bsal\b/, 'Aceite, vinagre y sal'],
  [/especia/, 'Especias'],
  [/salsa|mayonesa|ketchup|mostaza/, 'Salsas y condimentos'],
  [/arroz|pasta|legumbre|fideo/, 'Arroz, pasta y legumbres'],
  [/conserva|caldo|crema|sopa|at[uú]n|tomate/, 'Conservas y caldos'],
  [/harina|az[uú]car|reposter[ií]a|levadura|edulcorante/, 'Harina y repostería'],
  [/galleta|cereal/, 'Galletas y cereales'],
  [/mermelada|miel|untable|chocolate|cacao/, 'Mermelada, miel y cremas'],
  [/agua|refresco|zumo|cerveza|vino|bodega|licor|caf[eé]|infusi/, 'Bebidas y bodega'],
  [/limpieza|droguer|hogar|papel/, 'Droguería y limpieza'],
];
export const pasilloDeCategoria = (categoria?: string) => (categoria ? PASILLOS.find(([re]) => re.test(categoria.toLowerCase()))?.[1] : undefined);

// ---------- Guardar (alta o cambio) de un ingrediente con sus equivalencias
export type DatosIngrediente = {
  id?: string; nombre: string; kcal: number; proteinas: number; hidratos: number; grasas: number;
  fibra?: number | null; azucares?: number | null; saturadas?: number | null; sal?: number | null;
  fuente: Fuente; fuente_detalle?: string | null; tienda_id: string | null; pasillo_id: string | null; envase: string | null;
  equivalencias: Equivalencia[];
};

// El ingrediente recién dado de alta, para la pantalla que mandó a darlo de alta (Retocar, Añadir…).
export const recienCreado = { nombre: '' };

export function useGuardarIngrediente() {
  const qc = useQueryClient();
  return useMutation({
    networkMode: 'always',
    retry: false,
    mutationFn: async ({ id, equivalencias, ...fila }: DatosIngrediente) => {
      const guardado = (id
        ? datos(await supabase.from('cc_ingredientes').update(fila).eq('id', id).select('id, nombre').single())
        : datos(await supabase.from('cc_ingredientes').insert(fila).select('id, nombre').single()))!;
      // Las equivalencias se reescriben enteras: son pocas.
      datos(await supabase.from('cc_equivalencias').delete().eq('ingrediente_id', guardado.id));
      if (equivalencias.length) datos(await supabase.from('cc_equivalencias').insert(equivalencias.map((e) => ({ ...e, ingrediente_id: guardado.id }))));
      return guardado;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['catalogo'] });
      qc.invalidateQueries({ queryKey: ['catalogo-nevera'] });
      // Los macros de las recetas salen del catálogo.
      qc.invalidateQueries({ queryKey: ['recetario'] });
    },
  });
}

// Mensaje claro para los errores de base de datos que puede provocar el usuario.
export function errorAlGuardar(e: unknown) {
  const m = e instanceof Error ? e.message : String(e);
  if (/cc_ingredientes_nombre_key|duplicate key/.test(m)) return 'Ya hay un ingrediente con ese nombre.';
  if (/fetch|network/i.test(m) || !navigator.onLine) return 'Sin conexión. Guárdalo cuando vuelva la cobertura.';
  return 'No se ha podido guardar. Vuelve a probar.';
}
