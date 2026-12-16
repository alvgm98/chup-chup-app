import { useLayoutEffect, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react';

// Enrutador mínimo sobre la History API: la app tiene pocas rutas y no necesita más.
// Cada entrada del historial guarda su posición de scroll para recuperarla al volver.

type Estado = { y?: number; n?: number };
const suscriptores = new Set<() => void>();
let ultimoTipo: 'push' | 'pop' = 'push';
const avisar = () => suscriptores.forEach((f) => f());

addEventListener('popstate', () => { ultimoTipo = 'pop'; avisar(); });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

export function navegar(a: string, { reemplazar = false } = {}) {
  if (a === location.pathname + location.search) return;
  const estado = (history.state || {}) as Estado;
  history.replaceState({ ...estado, y: scrollY }, '');
  if (reemplazar) history.replaceState({ y: 0 }, '', a);
  else history.pushState({ y: 0, n: (estado.n || 0) + 1 }, '', a);
  ultimoTipo = 'push';
  avisar();
}

// Vuelve atrás si se llegó navegando dentro de la app; si no (enlace directo), va a `si_no`.
export function volver(si_no: string) {
  if (((history.state || {}) as Estado).n) history.back();
  else navegar(si_no, { reemplazar: true });
}

const suscribir = (f: () => void) => { suscriptores.add(f); return () => suscriptores.delete(f); };
const ahora = () => location.pathname + location.search;

export function useRuta() {
  const ruta = useSyncExternalStore(suscribir, ahora, ahora);
  const url = new URL(ruta, location.origin);
  return { camino: url.pathname.replace(/\/+$/, '') || '/', query: url.searchParams };
}

// Tras cada cambio de ruta: arriba del todo, o donde estabas si has vuelto atrás.
// Si se llegó con «atrás»: entonces se respeta el scroll guardado.
export const fueAtras = () => ultimoTipo === 'pop';

export function useScrollDeRuta(clave: string) {
  useLayoutEffect(() => {
    const y = ultimoTipo === 'pop' ? ((history.state || {}) as Estado).y || 0 : 0;
    scrollTo(0, y);
  }, [clave]);
}

// '/recetas/:slug' contra '/recetas/gyros-de-pollo' → { slug: 'gyros-de-pollo' }
export function coincide(patron: string, camino: string): Record<string, string> | null {
  const p = patron.split('/');
  const c = camino.split('/');
  if (p.length !== c.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(c[i]);
    else if (p[i] !== c[i]) return null;
  }
  return params;
}

export function Enlace({ a, reemplazar, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { a: string; reemplazar?: boolean }) {
  const pulsar = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navegar(a, { reemplazar });
  };
  return <a href={a} onClick={pulsar} {...props} />;
}
