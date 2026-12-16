// Avisos de Chup Chup por Web Push (RFC 8291 y VAPID, RFC 8292), solo con Web Crypto.
// - { accion: 'clave' }   (usuario con sesión): la clave pública para apuntar el móvil.
// - { accion: 'probar' }  (usuario con sesión): un aviso de prueba ya.
// - { accion: 'enviar' }  (tarea cc_avisos de pg_cron, con x-cc-secreto): envía los avisos que tocan.
// Las claves VAPID se crean aquí la primera vez y se guardan en cc_ajustes_servidor: la privada no sale del servidor.
import { createClient } from 'jsr:@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const te = new TextEncoder();
const b64u = (b: ArrayBuffer | Uint8Array | string) => {
  const u = typeof b === 'string' ? te.encode(b) : new Uint8Array(b);
  let s = '';
  for (const x of u) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const deB64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const unir = (...xs: Uint8Array[]) => {
  const out = new Uint8Array(xs.reduce((a, x) => a + x.length, 0));
  let i = 0;
  for (const x of xs) { out.set(x, i); i += x.length; }
  return out;
};

// ---------- Claves VAPID
type Claves = { publica: string; privada: CryptoKey };
let claves: Claves | null = null;
async function obtenerClaves(): Promise<Claves> {
  if (claves) return claves;
  const leer = async () => Object.fromEntries(((await db.from('cc_ajustes_servidor').select('clave, valor').in('clave', ['vapid_publica', 'vapid_privada'])).data || []).map((x) => [x.clave, x.valor]));
  let k = await leer();
  if (!k.vapid_publica || !k.vapid_privada) {
    const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']) as CryptoKeyPair;
    const publica = b64u(await crypto.subtle.exportKey('raw', par.publicKey));
    const privada = JSON.stringify(await crypto.subtle.exportKey('jwk', par.privateKey));
    // Si dos llamadas las crean a la vez, gana la primera.
    await db.from('cc_ajustes_servidor').upsert([{ clave: 'vapid_publica', valor: publica }, { clave: 'vapid_privada', valor: privada }], { onConflict: 'clave', ignoreDuplicates: true });
    k = await leer();
  }
  const privada = await crypto.subtle.importKey('jwk', JSON.parse(k.vapid_privada), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return (claves = { publica: k.vapid_publica, privada });
}

async function cabeceraVapid(endpoint: string, c: Claves) {
  const datos = `${b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))}.${b64u(JSON.stringify({
    aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://chup-chup.vercel.app',
  }))}`;
  const firma = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, c.privada, te.encode(datos));
  return `vapid t=${datos}.${b64u(firma)}, k=${c.publica}`;
}

// ---------- Cifrado aes128gcm (RFC 8291)
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, bytes: number) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, bytes * 8));
}
async function cifrar(texto: string, p256dh: string, auth: string) {
  const uaPublica = deB64u(p256dh);
  const secreto = deB64u(auth);
  const efimera = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']) as CryptoKeyPair;
  const asPublica = new Uint8Array(await crypto.subtle.exportKey('raw', efimera.publicKey));
  const ua = await crypto.subtle.importKey('raw', uaPublica, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: ua }, efimera.privateKey, 256));
  const ikm = await hkdf(secreto, ecdh, unir(te.encode('WebPush: info\0'), uaPublica, asPublica), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const clave = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, clave, unir(te.encode(texto), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); // 4096
  return unir(salt, rs, new Uint8Array([asPublica.length]), asPublica, cifrado);
}

type Sub = { endpoint: string; p256dh: string; auth: string };
type Mensaje = { titulo: string; cuerpo: string; url: string; tag: string };
// Devuelve false si el navegador ya no acepta avisos (hay que borrar la suscripción).
async function enviar(s: Sub, m: Mensaje, c: Claves) {
  const r = await fetch(s.endpoint, {
    method: 'POST',
    headers: {
      Authorization: await cabeceraVapid(s.endpoint, c),
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: '3600',
      Urgency: 'high',
      Topic: m.tag.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32),
    },
    body: await cifrar(JSON.stringify(m), s.p256dh, s.auth),
  });
  await r.body?.cancel();
  if (r.status === 404 || r.status === 410) return false;
  if (!r.ok) console.error('push', r.status, new URL(s.endpoint).host);
  return true;
}

async function enviarA(usuarios: string[], mensajes: Map<string, Mensaje[]>) {
  const c = await obtenerClaves();
  const { data: subs } = await db.from('cc_suscripciones').select('endpoint, usuario_id, p256dh, auth').in('usuario_id', usuarios);
  const caducadas: string[] = [];
  let n = 0;
  await Promise.all((subs || []).map(async (s) => {
    for (const m of mensajes.get(s.usuario_id) || []) {
      try {
        if (!(await enviar(s, m, c))) { caducadas.push(s.endpoint); return; }
        n++;
      } catch (e) { console.error('push', String(e)); }
    }
  }));
  if (caducadas.length) await db.from('cc_suscripciones').delete().in('endpoint', caducadas);
  return n;
}

async function usuario(req: Request) {
  const token = req.headers.get('Authorization')?.replace(/^Bearer /, '');
  if (!token) return null;
  const { data } = await db.auth.getUser(token);
  return data.user?.id || null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'método' }, 405);
  const { accion } = await req.json().catch(() => ({ accion: '' }));

  if (accion === 'enviar') {
    const { data: s } = await db.from('cc_ajustes_servidor').select('valor').eq('clave', 'secreto_avisos').single();
    if (!s || req.headers.get('x-cc-secreto') !== s.valor) return json({ error: 'no' }, 401);
    // Se borran al cogerlos: si dos llamadas coinciden, cada aviso sale una vez. Los de hace más de una hora ya no se envían.
    const { data: avisos } = await db.from('cc_avisos').delete().lte('cuando', new Date(Date.now() + 5000).toISOString()).select();
    const vigentes = (avisos || []).filter((a) => Date.parse(a.cuando) > Date.now() - 3600_000);
    const porUsuario = new Map<string, Mensaje[]>();
    for (const a of vigentes) porUsuario.set(a.usuario_id, [...(porUsuario.get(a.usuario_id) || []), { titulo: a.titulo, cuerpo: a.cuerpo, url: a.url, tag: a.clave }]);
    const n = porUsuario.size ? await enviarA([...porUsuario.keys()], porUsuario) : 0;
    return json({ avisos: vigentes.length, enviados: n });
  }

  const uid = await usuario(req);
  if (!uid) return json({ error: 'sin sesión' }, 401);
  if (accion === 'clave') return json({ clave: (await obtenerClaves()).publica });
  if (accion === 'probar') {
    const n = await enviarA([uid], new Map([[uid, [{ titulo: 'Avisos activados', cuerpo: 'Así te llegarán los temporizadores y lo de la víspera.', url: '/cuenta', tag: 'prueba' }]]]));
    return json({ enviados: n });
  }
  return json({ error: 'acción' }, 400);
});
