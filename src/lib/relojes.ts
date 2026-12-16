import { useEffect, useState, useSyncExternalStore } from 'react';
import { leerAjuste } from './ajustes';

// Temporizadores de los pasos. No son de una sesión de cocina: siguen corriendo y a la vista
// aunque salgas del modo cocina o cierres la app (se guardan en el móvil).
export type Reloj = {
  slug: string; variante: string; raciones: number; paso: number; // paso: índice en r.pasos
  n: number; titulo: string; que: string; // «Paso 3: Hornea…», para mostrarlo sin cargar la receta
  corriendo: boolean; fin: number; restante: number; total: number; avisado?: boolean;
};

const CLAVE = 'cc-relojes';
let relojes: Reloj[] = leerAjuste('relojes', []);
const suscriptores = new Set<() => void>();
function guardar(nuevos: Reloj[]) {
  relojes = nuevos;
  localStorage.setItem(CLAVE, JSON.stringify(relojes));
  suscriptores.forEach((f) => f());
}
const suscribir = (f: () => void) => { suscriptores.add(f); return () => suscriptores.delete(f); };

export const claveReloj = (x: { slug: string; paso: number }) => `${x.slug}|${x.paso}`;
export const quedaReloj = (x: Reloj, ahora = Date.now()) => (x.corriendo ? (x.fin - ahora) / 1000 : x.restante);
export const useRelojes = () => useSyncExternalStore(suscribir, () => relojes);
export const suscribirRelojes = (f: () => void) => { suscriptores.add(f); return () => { suscriptores.delete(f); }; };
export const todosRelojes = () => relojes;
export const relojDe = (slug: string, paso: number) => relojes.find((x) => x.slug === slug && x.paso === paso);

const cambiar = (k: string, f: (x: Reloj) => Reloj | null) =>
  guardar(relojes.flatMap((x) => {
    if (claveReloj(x) !== k) return [x];
    const y = f(x);
    return y ? [y] : [];
  }));

export function iniciarReloj(x: Omit<Reloj, 'corriendo' | 'fin' | 'restante' | 'avisado'>) {
  prepararAvisos();
  guardar([...relojes.filter((y) => claveReloj(y) !== claveReloj(x)), { ...x, corriendo: true, fin: Date.now() + x.total * 1000, restante: x.total }]);
}
export const pausarReloj = (k: string) => cambiar(k, (x) => ({ ...x, corriendo: false, restante: Math.max(0, (x.fin - Date.now()) / 1000) }));
export const seguirReloj = (k: string) => cambiar(k, (x) => ({ ...x, corriendo: true, fin: Date.now() + x.restante * 1000 }));
export const quitarReloj = (k: string) => cambiar(k, () => null);
export const reiniciarReloj = (k: string) => cambiar(k, (x) => ({ ...x, corriendo: true, avisado: false, fin: Date.now() + x.total * 1000, restante: x.total }));
export const sumarMinuto = (k: string) =>
  cambiar(k, (x) => {
    const q = Math.max(0, quedaReloj(x)) + 60;
    return { ...x, avisado: false, corriendo: true, fin: Date.now() + q * 1000, restante: q, total: Math.max(x.total, q) };
  });

// Vuelve a pintar cada segundo mientras haya algún temporizador corriendo.
export function useAhora(activo: boolean) {
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    if (!activo) return;
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [activo]);
  return ahora;
}

// ---------- Avisos al terminar: sonido, vibración y notificación del sistema si la app está en segundo plano.
let audio: AudioContext | null = null;
function prepararAvisos() {
  // El sonido necesita que el usuario haya tocado algo: se prepara al poner el temporizador.
  try {
    audio ||= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
  } catch { /* sin audio */ }
  if (leerAjuste('avisos-temporizadores', true) && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
}

function sonar() {
  if (!audio) return;
  const t0 = audio.currentTime;
  for (let k = 0; k < 3; k++) {
    for (const [desde, f] of [[0, 880], [0.18, 1175]] as const) {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.frequency.value = f;
      o.type = 'sine';
      const t = t0 + k * 0.8 + desde;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.17);
    }
  }
}

async function notificar(x: Reloj) {
  if (!leerAjuste('avisos-temporizadores', true) || !('Notification' in window) || Notification.permission !== 'granted') return;
  const reg = await navigator.serviceWorker?.getRegistration();
  const opciones = { body: `${x.titulo} · ${x.que}`, tag: 'reloj-' + claveReloj(x), data: { url: `/recetas/${x.slug}/cocinar` } };
  if (reg) reg.showNotification('Temporizador terminado', opciones);
  else new Notification('Temporizador terminado', opciones);
}

// Un solo vigilante para toda la app.
export function vigilarRelojes(alTerminar: (x: Reloj) => void) {
  const mirar = () => {
    const ahora = Date.now();
    const listos = relojes.filter((x) => x.corriendo && !x.avisado && x.fin <= ahora);
    if (!listos.length) return;
    guardar(relojes.map((x) => (listos.includes(x) ? { ...x, avisado: true } : x)));
    sonar();
    navigator.vibrate?.([300, 150, 300, 150, 300]);
    for (const x of listos) {
      if (document.visibilityState === 'hidden') notificar(x);
      alTerminar(x);
    }
  };
  const t = setInterval(mirar, 500);
  document.addEventListener('visibilitychange', mirar);
  return () => { clearInterval(t); document.removeEventListener('visibilitychange', mirar); };
}
