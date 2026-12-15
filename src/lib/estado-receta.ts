import { useSyncExternalStore } from 'react';
import { variante, type Receta } from './recetas';
import { leerAjuste } from './ajustes';

// Lo que has tocado de cada receta mientras la app está abierta: variante, raciones e ingredientes marcados.
// Y, guardado en el móvil, por qué paso ibas en el modo cocina («Seguir en el paso 4»).
export type EstadoReceta = { variante: string; raciones: number; ings: ReadonlySet<number> };
export type Seguir = { variante: string; raciones: number; paso: number };

const estados = new Map<string, EstadoReceta>();
let seguir: Record<string, Seguir> = leerAjuste('seguir', {});
const suscriptores = new Set<() => void>();
const avisar = () => suscriptores.forEach((f) => f());
const suscribir = (f: () => void) => { suscriptores.add(f); return () => suscriptores.delete(f); };

// Si la estabas cocinando, vuelve como la dejaste; si no, la primera variante con sus raciones.
function inicial(r: Receta): EstadoReceta {
  const s = seguir[r.slug];
  if (s && r.variantes.some((v) => v.slug === s.variante)) return { variante: s.variante, raciones: s.raciones, ings: new Set() };
  const va = r.variantes[0];
  return { variante: va.slug, raciones: va.raciones, ings: new Set() };
}

export function useEstadoReceta(r: Receta | undefined) {
  const e = useSyncExternalStore(suscribir, () => (r ? estados.get(r.slug) : undefined));
  return r ? e || inicial(r) : null;
}

export function cambiarReceta(r: Receta, cambio: Partial<EstadoReceta>) {
  const antes = estados.get(r.slug) || inicial(r);
  const e = { ...antes, ...cambio };
  // Al cambiar de variante, sus raciones de siempre y sin marcas (los ingredientes cambian).
  if (cambio.variante && cambio.variante !== antes.variante && cambio.raciones == null) {
    e.raciones = variante(r, cambio.variante).raciones;
    e.ings = new Set();
  }
  estados.set(r.slug, e);
  avisar();
}

export function marcarIngrediente(r: Receta, i: number) {
  const e = estados.get(r.slug) || inicial(r);
  const ings = new Set(e.ings);
  if (ings.has(i)) ings.delete(i);
  else ings.add(i);
  estados.set(r.slug, { ...e, ings });
  avisar();
}

export const useSeguir = (slug: string) => useSyncExternalStore(suscribir, () => seguir[slug]);
export const leerSeguir = (slug: string) => seguir[slug];
export function guardarSeguir(slug: string, s: Seguir | null) {
  seguir = { ...seguir };
  if (s && s.paso > 0) seguir[slug] = s;
  else delete seguir[slug];
  localStorage.setItem('cc-seguir', JSON.stringify(seguir));
  avisar();
}
