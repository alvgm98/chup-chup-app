import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import { leerAjuste } from './ajustes';
import { claveReloj, suscribirRelojes, todosRelojes } from './relojes';
import { navegar } from './ruta';

// Avisos por Web Push: el servidor (función cc-avisos) los envía a su hora aunque el móvil esté bloqueado.

export type EstadoAvisos = 'no-soportado' | 'bloqueado' | 'inactivo' | 'activo';
const soportado = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
// Sin service worker (en desarrollo) no hay avisos: no se espera para siempre.
const registro = () => Promise.race([navigator.serviceWorker.ready, new Promise<null>((r) => setTimeout(() => r(null), 4000))]);

async function suscripcionActual() {
  if (!soportado()) return null;
  const reg = await registro();
  return reg ? reg.pushManager.getSubscription() : null;
}

export function useEstadoAvisos() {
  const [estado, setEstado] = useState<EstadoAvisos | null>(null);
  const mirar = useCallback(async () => {
    if (!soportado()) return setEstado('no-soportado');
    if (Notification.permission === 'denied') return setEstado('bloqueado');
    setEstado((await suscripcionActual()) && Notification.permission === 'granted' ? 'activo' : 'inactivo');
  }, []);
  useEffect(() => { mirar(); }, [mirar]);
  return [estado, mirar] as const;
}

const deB64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

async function llamar(accion: 'clave' | 'probar') {
  const { data, error } = await supabase.functions.invoke('cc-avisos', { body: { accion } });
  if (error) throw error;
  return data as { clave?: string; enviados?: number };
}

// Pide permiso, apunta este navegador y lo guarda en cc_suscripciones. Con «probar», manda un aviso de prueba.
export async function activarAvisos(probar = true) {
  if (!soportado()) throw new Error('no-soportado');
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('sin-permiso');
  const reg = await registro();
  if (!reg) throw new Error('sin-service-worker');
  let s = await reg.pushManager.getSubscription();
  if (!s) {
    const { clave } = await llamar('clave');
    s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: deB64u(clave!) });
  }
  const j = s.toJSON();
  const { error } = await supabase.rpc('cc_guardar_suscripcion', { p_endpoint: s.endpoint, p_p256dh: j.keys!.p256dh, p_auth: j.keys!.auth });
  if (error) throw error;
  if (probar) await llamar('probar');
  sincronizar();
}

export async function desactivarAvisos() {
  const s = await suscripcionActual();
  if (!s) return;
  await supabase.from('cc_suscripciones').delete().eq('endpoint', s.endpoint);
  await s.unsubscribe();
}

// ---------- Temporizadores: cada uno en marcha deja en el servidor un aviso para cuando termine.
let enCurso: Promise<void> | null = null;
let otraVez = false;
async function sincronizarYa() {
  const { data } = await supabase.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) return;
  const activos = leerAjuste('avisos-temporizadores', true)
    ? todosRelojes().filter((x) => x.corriendo && !x.avisado && x.fin > Date.now())
    : [];
  const filas = activos.map((x) => ({
    usuario_id: uid,
    clave: 'reloj-' + claveReloj(x),
    cuando: new Date(x.fin).toISOString(),
    titulo: 'Temporizador terminado',
    cuerpo: `${x.titulo} · ${x.que}`,
    url: `/recetas/${x.slug}/cocinar`,
  }));
  // Si hay uno en marcha y ya diste permiso, este móvil se apunta solo.
  if (filas.length && soportado() && Notification.permission === 'granted' && !(await suscripcionActual())) await activarAvisos(false).catch(() => {});
  let quitar = supabase.from('cc_avisos').delete().eq('usuario_id', uid).like('clave', 'reloj-%');
  if (filas.length) quitar = quitar.not('clave', 'in', `(${filas.map((f) => `"${f.clave}"`).join(',')})`);
  await quitar;
  if (filas.length) await supabase.from('cc_avisos').upsert(filas, { onConflict: 'usuario_id,clave' });
}
export function sincronizar() {
  if (enCurso) { otraVez = true; return; }
  enCurso = sincronizarYa()
    .catch(() => { /* sin red: se repite al volver la conexión o al cambiar un temporizador */ })
    .finally(() => {
      enCurso = null;
      if (otraVez) { otraVez = false; sincronizar(); }
    });
}

// Un solo vigilante para toda la app (con sesión).
export function vigilarAvisos() {
  sincronizar();
  const quitar = suscribirRelojes(sincronizar);
  const alVolver = () => sincronizar();
  const alOcultar = () => { if (document.visibilityState === 'hidden') sincronizar(); };
  addEventListener('online', alVolver);
  document.addEventListener('visibilitychange', alOcultar);
  // Al tocar un aviso con la app abierta, el service worker pide ir a su pantalla.
  const alMensaje = (e: MessageEvent) => { if (e.data?.tipo === 'cc-ir' && typeof e.data.a === 'string') navegar(e.data.a); };
  navigator.serviceWorker?.addEventListener('message', alMensaje);
  return () => {
    quitar();
    removeEventListener('online', alVolver);
    document.removeEventListener('visibilitychange', alOcultar);
    navigator.serviceWorker?.removeEventListener('message', alMensaje);
  };
}
