// Números, fracciones y tiempos en español de España (coma decimal).

export const num = (n: number, decimales = 0) => Number(n).toLocaleString('es-ES', { maximumFractionDigits: decimales });

const FRAC: Record<number, string> = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
// A cuartos: 1,5 → «1 ½»; 0,25 → «¼».
export function fraccion(x: number) {
  const r = Math.max(0.25, Math.round(x * 4) / 4);
  const ent = Math.floor(r);
  const f = r - ent;
  return f ? (ent ? ent + ' ' : '') + FRAC[f] : String(ent);
}

export const minutos = (m: number) => (m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''));

// Cuenta atrás: «9:05», «1:02:30».
export function reloj(segundos: number) {
  const s = Math.max(0, Math.round(segundos));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, '0');
  const ss = String(s % 60).padStart(2, '0');
  return (h ? h + ':' : '') + mm + ':' + ss;
}

export const lista = (xs: string[]) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]);
export const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const minus = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
// Para buscar sin que importen mayúsculas ni tildes.
export const normal = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
