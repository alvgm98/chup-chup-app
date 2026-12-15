import { useEffect, useState } from 'react';
import { navegar, volver } from '../lib/ruta';
import { minutos } from '../lib/formato';
import { claves, FASES, lineas, ORDEN_FASES, pasos, textoPlano, unidades, useReceta, variante, type Receta } from '../lib/recetas';
import { guardarSeguir } from '../lib/estado-receta';
import { iniciarReloj, relojDe, useRelojes } from '../lib/relojes';
import { Icono } from '../componentes/Icono';
import { Hoja } from '../componentes/Hoja';
import { RelojesActivos } from '../componentes/Relojes';
import { Cargando, ErrorCarga } from '../componentes/Estados';
import { TextoPaso, urlCocina } from './Receta';

// Pantalla siempre encendida mientras se cocina (se vuelve a pedir al volver a la app).
function usePantallaEncendida() {
  useEffect(() => {
    if (!('wakeLock' in navigator)) return;
    let candado: WakeLockSentinel | null = null;
    let vivo = true;
    const pedir = async () => {
      if (document.visibilityState !== 'visible' || (candado && !candado.released)) return;
      try {
        const c = await navigator.wakeLock.request('screen');
        if (vivo) candado = c;
        else c.release();
      } catch { /* sin permiso o batería baja */ }
    };
    pedir();
    document.addEventListener('visibilitychange', pedir);
    return () => { vivo = false; document.removeEventListener('visibilitychange', pedir); candado?.release(); };
  }, []);
}

export function Cocina({ slug, query }: { slug: string; query: URLSearchParams }) {
  const { receta: r, isPending, isError, refetch } = useReceta(slug);
  usePantallaEncendida();
  if (r && pasos(r, variante(r, query.get('v')).slug).length) return <VistaCocina r={r} query={query} />;
  return (
    <div className="cocina">
      <header className="barra"><button className="icono" onClick={() => volver(`/recetas/${slug}`)} aria-label="Salir del modo cocina"><Icono n="cerrar" /></button></header>
      {isPending ? <Cargando texto="Cargando la receta…" /> : isError && !r ? <ErrorCarga que="la receta" reintentar={() => refetch()} /> : <p className="vacio-lista">{r ? 'Esta receta no tiene pasos.' : 'Esta receta ya no está en el recetario.'}</p>}
    </div>
  );
}

function VistaCocina({ r, query }: { r: Receta; query: URLSearchParams }) {
  const va = variante(r, query.get('v'));
  const raciones = Math.max(1, Number(query.get('r')) || va.raciones);
  const ps = pasos(r, va.slug);
  const actual = Math.min(Math.max(0, (Number(query.get('paso')) || 1) - 1), ps.length - 1);
  const p = ps[actual];
  const ls = lineas(r, va.slug, raciones / va.raciones);
  const [fases, setFases] = useState(false);
  useRelojes(); // para que el botón del temporizador desaparezca al ponerlo
  const reloj = relojDe(r.slug, p.i);
  const ultimo = actual === ps.length - 1;

  // Se recuerda por dónde vas para «Seguir en el paso N».
  useEffect(() => { guardarSeguir(r.slug, { variante: va.slug, raciones, paso: actual }); }, [r.slug, va.slug, raciones, actual]);

  const ir = (n: number) => navegar(urlCocina(r.slug, va.slug, raciones, n), { reemplazar: true });
  const vistas = new Set<string>();
  const enEste = claves(p.texto).filter((x) => !vistas.has(x) && vistas.add(x)).map((x) => ls.find((l) => l.clave === x)).filter((l) => !!l);
  const tramos = ORDEN_FASES.filter((f) => ps.some((x) => x.fase === f)).map((f) => {
    const xs = ps.filter((x) => x.fase === f);
    return { f, n: xs.length, hechos: xs.filter((x) => x.n - 1 <= actual).length };
  });

  function terminar() {
    guardarSeguir(r.slug, null);
    volver(`/recetas/${r.slug}`);
  }

  return (
    <div className="cocina">
      <header className="barra">
        <button className="icono" onClick={() => volver(`/recetas/${r.slug}`)} aria-label="Salir del modo cocina"><Icono n="cerrar" /></button>
        <span className="titulo">{r.titulo}</span>
      </header>
      <div className="progreso" aria-hidden="true">
        {tramos.map((x) => <span key={x.f} style={{ flex: x.n }}><i style={{ width: `${(x.hechos / x.n) * 100}%` }} /></span>)}
      </div>
      <div className="donde">
        <button className="fase-btn" onClick={() => setFases(true)} aria-haspopup="dialog" aria-label={`${FASES[p.fase]}: ir a otra fase`}>
          {FASES[p.fase]}{r.variantes.length > 1 && va.nombre ? ' · ' + va.nombre : ''}<Icono n="abajo" />
        </button>
        <span>Paso {p.n} de {ps.length}</span>
      </div>
      <RelojesActivos slug={r.slug} />
      <main className="paso-grande" aria-live="polite">
        <p><TextoPaso texto={p.texto} /></p>
        {p.consejo && <p className="consejo">{p.consejo.etiqueta}: {p.consejo.texto}</p>}
        {p.temporizador && !reloj && (
          <button className="boton tonal grande iniciar" onClick={() => iniciarReloj({
            slug: r.slug, variante: va.slug, raciones, paso: p.i, n: p.n, titulo: r.titulo, total: p.temporizador!,
            que: `Paso ${p.n}: ${textoPlano(p.texto).split(/[,.]/)[0]}`,
          })}>
            <Icono n="reloj" />Temporizador de {minutos(Math.round(p.temporizador / 60))}
          </button>
        )}
        {enEste.length > 0 && (
          <section className="en-este">
            <h2>En este paso, para {unidades(r, raciones)}</h2>
            <ul>{enEste.map((l) => <li key={l.i}><b>{l.alGusto ? '' : l.cant}</b><span>{l.nom}{l.alGusto && <span className="suave"> al gusto</span>}</span></li>)}</ul>
          </section>
        )}
      </main>
      <div className="mandos">
        <button className="boton tonal" onClick={() => ir(actual - 1)} disabled={actual === 0}>Anterior</button>
        {ultimo ? <button className="boton" onClick={terminar}>Terminar</button> : <button className="boton" onClick={() => ir(actual + 1)}>Siguiente</button>}
      </div>
      {fases && (
        <Hoja titulo="Ir a" alCerrar={() => setFases(false)}>
          <div className="tarjeta">
            {tramos.map(({ f }) => {
              const xs = ps.filter((x) => x.fase === f);
              const aqui = p.fase === f;
              return (
                <button key={f} className="fila" onClick={() => { setFases(false); ir(xs[0].n - 1); }} aria-current={aqui ? 'step' : undefined}>
                  <span className="texto">
                    <span className="t1" style={{ display: 'block' }}>{FASES[f]}</span>
                    <span className="t2" style={{ display: 'block' }}>{xs.length > 1 ? `Pasos ${xs[0].n} a ${xs[xs.length - 1].n}` : `Paso ${xs[0].n}`}{aqui ? ' · estás aquí' : ''}</span>
                  </span>
                  <Icono n="chevron" clase="i chevron" />
                </button>
              );
            })}
          </div>
        </Hoja>
      )}
    </div>
  );
}
