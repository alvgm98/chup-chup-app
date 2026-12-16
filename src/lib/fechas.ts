// Fechas en hora local como «AAAA-MM-DD» (así las guarda cc_comidas.fecha). La semana empieza el lunes.
import type { Database } from './tipos-db';
import { mayus } from './formato';

export type Momento = Database['public']['Enums']['cc_momento'];
export const MOMENTOS: [Momento, string][] = [['desayuno', 'Desayuno'], ['almuerzo', 'Almuerzo'], ['comida', 'Comida'], ['merienda', 'Merienda'], ['cena', 'Cena']];
export const NOMBRE_MOMENTO = Object.fromEntries(MOMENTOS) as Record<Momento, string>;
export const LA: Record<Momento, string> = { desayuno: 'el desayuno', almuerzo: 'el almuerzo', comida: 'la comida', merienda: 'la merienda', cena: 'la cena' };
export const aEl = (m: Momento) => (LA[m].startsWith('el ') ? 'al ' + LA[m].slice(3) : 'a ' + LA[m]);
export const deEl = (m: Momento) => (LA[m].startsWith('el ') ? 'del ' + LA[m].slice(3) : 'de ' + LA[m]);
export const ordenMomento = (m: Momento) => MOMENTOS.findIndex(([id]) => id === m);

const dos = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const deIso = (s: string) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
export const hoy = () => iso(new Date());
export function sumarDias(s: string, n: number) { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); }
export function lunesDe(s: string) { const d = deIso(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); }
export const diasDe = (lunes: string) => Array.from({ length: 7 }, (_, k) => sumarDias(lunes, k));
export const esFecha = (s: string | null): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(deIso(s).getTime());

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const nombreDia = (s: string) => DIAS[deIso(s).getDay()];
export const numDia = (s: string) => deIso(s).getDate();
// «Miércoles, 16 de diciembre»
export const fechaLarga = (s: string) => `${mayus(nombreDia(s))}, ${numDia(s)} de ${MESES[deIso(s).getMonth()]}`;
// «14 – 20 de diciembre», «28 de diciembre – 3 de enero»
export function rangoSemana(lunes: string) {
  const dom = sumarDias(lunes, 6);
  const [m1, m2] = [deIso(lunes).getMonth(), deIso(dom).getMonth()];
  return m1 === m2 ? `${numDia(lunes)} – ${numDia(dom)} de ${MESES[m2]}` : `${numDia(lunes)} de ${MESES[m1]} – ${numDia(dom)} de ${MESES[m2]}`;
}
// «de hoy», «de mañana», «del lunes 14»
export function delDia(s: string) {
  if (s === hoy()) return 'de hoy';
  if (s === sumarDias(hoy(), 1)) return 'de mañana';
  return `del ${nombreDia(s)} ${numDia(s)}`;
}
// «hoy», «ayer», «el sábado 12»
export function cuandoFue(s: string) {
  if (s === hoy()) return 'hoy';
  if (s === sumarDias(hoy(), -1)) return 'ayer';
  return `el ${nombreDia(s)} ${numDia(s)}`;
}
// Momento que toca según la hora, para apuntar algo «ahora».
export function momentoAhora(): Momento {
  const h = new Date().getHours();
  return h < 11 ? 'desayuno' : h < 13 ? 'almuerzo' : h < 17 ? 'comida' : h < 20 ? 'merienda' : 'cena';
}
// Antes en el tiempo (día y momento).
export const antes = (a: { fecha: string; momento: Momento }, b: { fecha: string; momento: Momento }) =>
  a.fecha < b.fecha || (a.fecha === b.fecha && ordenMomento(a.momento) < ordenMomento(b.momento));
