import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { navegar, volver } from '../lib/ruta';
import { supabase } from '../lib/supabase';
import { mayus, normal } from '../lib/formato';
import type { Json } from '../lib/tipos-db';
import { DIFICULTAD, ETIQUETAS, FASES, ORDEN_FASES, deVariante, unidades, useReceta, type EtiquetaNota, type Fase, type Receta, type Variante } from '../lib/recetas';
import { useEstadoReceta } from '../lib/estado-receta';
import { recienCreado, useCatalogo, type Ingrediente } from '../lib/catalogo';
import {
  aGuardar, borradorDe, borrarFoto, nuevaLinea, nuevaNota, nuevoPaso, pluralDe, prepararFoto, problema, quitarDeEsta, subirFoto,
  type Borrador, type LineaEd,
} from '../lib/retocar';
import { Icono } from '../componentes/Icono';
import { Cargando, ErrorCarga } from '../componentes/Estados';
import { Dialogo, Hoja } from '../componentes/Hoja';
import { useAviso } from '../componentes/Avisos';
import { NOTA_ICONO } from './Receta';
import { urlNuevoIngrediente } from './Ingredientes';

const UNIDADES: [string, string][] = [['', 'ud'], ['g', 'g'], ['kg', 'kg'], ['ml', 'ml'], ['l', 'l'], ['cda', 'cda'], ['cdta', 'cdta'], ['pizca', 'pizca'], ['lata', 'lata']];
const palabras = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

// El borrador sobrevive a ir a dar de alta un ingrediente y volver.
const borradores = new Map<string, Borrador>();

export function Retocar({ slug }: { slug: string }) {
  const { receta, isPending, isError, refetch } = useReceta(slug);
  if (receta) return <Editor r={receta} />;
  return (
    <div className="pantalla sin-nav">
      <header className="barra"><button className="icono" onClick={() => volver(`/recetas/${slug}`)} aria-label="Cerrar"><Icono n="cerrar" /></button></header>
      {isPending ? <Cargando /> : isError ? <ErrorCarga que="la receta" reintentar={() => refetch()} /> : <div className="cabecera"><h1>No está en el recetario</h1></div>}
    </div>
  );
}

function Editor({ r }: { r: Receta }) {
  const qc = useQueryClient();
  const aviso = useAviso();
  const catalogo = useCatalogo();
  const estado = useEstadoReceta(r);
  const [b, ponerB] = useState<Borrador>(() => borradores.get(r.slug) || borradorDe(r, estado?.variante || r.variantes[0].slug));
  const setB = (f: (x: Borrador) => Borrador) => ponerB((x) => { const y = f(x); borradores.set(r.slug, y); return y; });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [preparandoFoto, setPreparandoFoto] = useState(false);
  const [hoja, setHoja] = useState<null | 'ingrediente' | 'descartar' | { nota: number }>(null);
  const [foco, setFoco] = useState<number | null>(null);
  const archivo = useRef<HTMLInputElement>(null);
  const conservar = useRef(false);

  const base = useMemo(() => JSON.stringify(aGuardar(r, borradorDe(r, ''), r.foto || null)), [r]);
  const sucio = !!b.fotoNueva || JSON.stringify(aGuardar(r, b, b.foto)) !== base;
  const va = b.variantes.find((v) => v.slug === b.va) || b.variantes[0];
  const varias = b.variantes.length > 1;

  // Al salir sin guardar (salvo para dar de alta un ingrediente), el borrador se olvida.
  useEffect(() => () => { if (!conservar.current) borradores.delete(r.slug); }, [r.slug]);
  useEffect(() => {
    if (foco == null) return;
    document.querySelector<HTMLElement>(`[data-foco="${foco}"]`)?.focus();
    setFoco(null);
  }, [foco]);
  // Vuelta de dar de alta un ingrediente: se añade a la receta.
  useEffect(() => {
    const n = recienCreado.nombre;
    const i = n && catalogo.data?.find((x) => normal(x.nombre) === normal(n));
    if (!i) return;
    recienCreado.nombre = '';
    anadirIngrediente(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalogo.data]);

  const cambiarVa = (c: Partial<Variante>) => setB((x) => ({ ...x, variantes: x.variantes.map((v) => (v.slug === va.slug ? { ...v, ...c } : v)) }));
  const cambiarLinea = (id: number, c: Partial<LineaEd>) => setB((x) => ({ ...x, ingredientes: x.ingredientes.map((l) => (l.id === id ? { ...l, ...c } : l)) }));
  function anadirIngrediente(i: Ingrediente) {
    const porUnidad = i.cc_equivalencias.some((e) => e.unidad === 'ud');
    const l = nuevaLinea(b, { nombre: i.nombre, plural: i.plural, porUnidad });
    setB((x) => ({ ...x, ingredientes: [...x.ingredientes, l] }));
    setFoco(l.id);
    setHoja(null);
  }
  function anadirPaso(f: Fase) {
    const p = nuevoPaso(b, f);
    setFoco(p.id);
    setB((x) => {
      const ultimo = x.pasos.findLastIndex((y) => y.fase === f && deVariante(y, x.va));
      const siguiente = x.pasos.findIndex((y) => ORDEN_FASES.indexOf(y.fase) > ORDEN_FASES.indexOf(f));
      const pos = ultimo >= 0 ? ultimo + 1 : siguiente >= 0 ? siguiente : x.pasos.length;
      return { ...x, pasos: [...x.pasos.slice(0, pos), p, ...x.pasos.slice(pos)] };
    });
  }

  async function elegirFoto(f: File | undefined) {
    if (!f) return;
    setPreparandoFoto(true);
    setError('');
    try {
      const blob = await prepararFoto(f);
      setB((x) => ({ ...x, fotoNueva: { blob, url: URL.createObjectURL(blob) } }));
    } catch {
      setError('No se ha podido preparar la foto. Prueba con otra.');
    } finally {
      setPreparandoFoto(false);
      if (archivo.current) archivo.current.value = '';
    }
  }

  async function guardar() {
    const p = problema(b);
    if (p) { setError(p); return; }
    setGuardando(true);
    setError('');
    let subida: string | null = null;
    try {
      if (b.fotoNueva) subida = await subirFoto(r.slug, b.fotoNueva.blob);
      const foto = subida || b.foto;
      const { error: e } = await supabase.rpc('cc_guardar_receta', { p: aGuardar(r, b, foto) as unknown as Json });
      if (e) throw e;
      if (r.foto && r.foto !== foto) borrarFoto(r.foto).catch(() => {});
      borradores.delete(r.slug);
      await qc.invalidateQueries({ queryKey: ['recetario'] });
      aviso('Cambios guardados');
      volver(`/recetas/${r.slug}`);
    } catch (e) {
      if (subida) borrarFoto(subida).catch(() => {});
      const m = e instanceof Error || (e && typeof e === 'object' && 'message' in e) ? String((e as { message: string }).message) : '';
      const deLaBase = m.match(/^[a-z0-9-]+: (.+)$/);
      setError(deLaBase ? mayus(deLaBase[1]) + '.'
        : /fetch|network|load failed/i.test(m) || !navigator.onLine ? 'Sin conexión. Guárdalo cuando vuelva la cobertura.'
        : /row-level security|permission/i.test(m) ? 'Tu cuenta no puede cambiar recetas.'
        : 'No se ha podido guardar. Vuelve a probar.');
    } finally {
      setGuardando(false);
    }
  }

  const cerrar = () => (sucio ? setHoja('descartar') : volver(`/recetas/${r.slug}`));
  const fotoVista = b.fotoNueva?.url || b.foto;
  const ls = b.ingredientes.filter((l) => deVariante(l, va.slug));
  const ps = b.pasos.filter((p) => deVariante(p, va.slug));
  const fases = ORDEN_FASES.filter((f) => ps.some((p) => p.fase === f));
  const notas = b.notas.filter((n) => deVariante(n, va.slug));
  const nDesc = palabras(b.descripcion);
  const notaHoja = hoja && typeof hoja === 'object' ? b.notas.find((n) => n.id === hoja.nota) : undefined;
  let numero = 0;

  return (
    <>
      <div className="pantalla sin-nav">
        <header className="barra">
          <button className="icono" onClick={cerrar} aria-label="Cerrar sin guardar"><Icono n="cerrar" /></button>
          <h1 className="titulo">Retocar</h1>
        </header>
        <main className="contenido">
          <input ref={archivo} type="file" accept="image/*" hidden onChange={(e) => elegirFoto(e.target.files?.[0])} />
          {fotoVista ? (
            <>
              <img className="foto" src={fotoVista} alt="" style={{ width: '100%', margin: '4px 0 0' }} />
              <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                <button className="boton texto" onClick={() => archivo.current?.click()} disabled={preparandoFoto}><Icono n="camara" />{preparandoFoto ? 'Preparando…' : 'Cambiar foto'}</button>
                <button className="boton texto" onClick={() => setB((x) => ({ ...x, foto: null, fotoNueva: null }))}>Quitar</button>
              </div>
            </>
          ) : (
            <div className="tarjeta" style={{ marginTop: 4 }}>
              <button className="fila foto-fila" onClick={() => archivo.current?.click()} disabled={preparandoFoto}>
                <Icono n="camara" /><span className="texto t1">{preparandoFoto ? 'Preparando la foto…' : 'Añadir foto'}</span>
              </button>
            </div>
          )}
          <label className="campo"><span>Título</span><input value={b.titulo} onChange={(e) => setB((x) => ({ ...x, titulo: e.target.value }))} /></label>
          <label className="campo"><span>Descripción</span>
            <textarea rows={2} value={b.descripcion} onChange={(e) => setB((x) => ({ ...x, descripcion: e.target.value }))} />
            <small className={nDesc > 20 ? 'pasado' : undefined}>{nDesc} de 20 palabras</small>
          </label>

          {varias && (
            <section className="seccion">
              <div className="seccion-cab"><h2>Forma</h2></div>
              <div className="segmentado" role="group" aria-label="Forma que retocas">
                {b.variantes.map((v) => <button key={v.slug} onClick={() => setB((x) => ({ ...x, va: v.slug }))} aria-pressed={v.slug === va.slug}>{v.nombre || v.slug}</button>)}
              </div>
              <p className="suave" style={{ margin: '8px 4px 0', fontSize: 13 }}>Lo que comparten {b.variantes.length > 2 ? 'las formas cambia en todas' : 'las dos formas cambia en ambas'}. Lo que añadas o quites, solo en esta.</p>
            </section>
          )}

          <section className="seccion">
            <div className="seccion-cab"><h2>Tiempos</h2></div>
            <div className="rejilla-3">
              {([['preparacion', 'Preparación'], ['coccion', 'Cocción'], ['reposo', 'Reposo']] as const).map(([k, t]) => (
                <label key={k} className="campo"><span>{t}</span>
                  <span className="con-sufijo">
                    <input className="num" inputMode="numeric" placeholder="0" value={va[k] || ''} onChange={(e) => cambiarVa({ [k]: Math.min(9999, parseInt(e.target.value.replace(/\D/g, '') || '0', 10)) })} />
                    <span className="sufijo">min</span>
                  </span>
                </label>
              ))}
            </div>
            <div className="tarjeta raciones-tarjeta">
              <div>
                <h2>{r.rinde ? 'Rinde' : 'Raciones'}</h2>
                <p>{r.rinde ? `${unidades(r, va.raciones)}${r.rinde.porciones ? `, en ${r.rinde.porciones} porciones` : ''}` : 'Para las que están escritas las cantidades'}</p>
              </div>
              <div className="stepper">
                <button aria-label="Una menos" disabled={va.raciones <= 1} onClick={() => cambiarVa({ raciones: va.raciones - 1 })}><Icono n="menos" /></button>
                <strong>{va.raciones}</strong>
                <button aria-label="Una más" disabled={va.raciones >= 50} onClick={() => cambiarVa({ raciones: va.raciones + 1 })}><Icono n="mas" /></button>
              </div>
            </div>
            <div className="segmentado" style={{ marginTop: 12 }} role="group" aria-label="Dificultad">
              {Object.entries(DIFICULTAD).map(([k, t]) => <button key={k} onClick={() => cambiarVa({ dificultad: k as Variante['dificultad'] })} aria-pressed={k === va.dificultad}>{t}</button>)}
            </div>
          </section>

          <section className="seccion">
            <div className="seccion-cab"><h2>Ingredientes</h2></div>
            <ul className="tarjeta lista-edicion">
              {ls.map((l, k) => {
                const unidades = UNIDADES.some(([v]) => v === (l.unidad || '')) ? UNIDADES : [...UNIDADES, [l.unidad!, l.unidad!] as [string, string]];
                return (
                  <Fragment key={l.id}>
                    {(l.grupo || '') !== (k ? ls[k - 1].grupo || '' : '') && <li className="grupo-ed">{l.grupo || 'Sin grupo'}</li>}
                    <li>
                      <input className="cant-ed num" inputMode="decimal" value={l.cant} placeholder="—" aria-label={`Cantidad de ${l.nombre}`} data-foco={l.id} onChange={(e) => cambiarLinea(l.id, { cant: e.target.value })} />
                      <select className="uni-ed" value={l.unidad || ''} aria-label={`Unidad de ${l.nombre}`} onChange={(e) => cambiarLinea(l.id, { unidad: e.target.value || undefined })}>
                        {unidades.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                      </select>
                      <textarea className="nom-ed" rows={1} value={l.nombre} aria-label="Ingrediente"
                        onChange={(e) => { const nombre = e.target.value.replace(/\n/g, ''); cambiarLinea(l.id, { nombre, plural: l.plural || !l.unidad ? pluralDe(nombre) : l.plural }); }} />
                      <button className="icono" aria-label={`Quitar ${l.nombre}`} onClick={() => setB((x) => ({ ...x, ingredientes: quitarDeEsta(x, x.ingredientes, l.id) }))}><Icono n="cerrar" /></button>
                    </li>
                  </Fragment>
                );
              })}
            </ul>
            <button className="boton texto" style={{ marginTop: 4 }} onClick={() => setHoja('ingrediente')}><Icono n="mas" />Añadir ingrediente</button>
          </section>

          <section className="seccion">
            <div className="seccion-cab"><h2>Pasos</h2></div>
            {(fases.length ? fases : (['preparacion'] as Fase[])).map((f) => (
              <Fragment key={f}>
                <h3 className="fase">{FASES[f]}</h3>
                <ol>
                  {ps.filter((p) => p.fase === f).map((p) => {
                    const n = ++numero;
                    const w = palabras(p.plano);
                    return (
                      <li key={p.id} className="paso-ed">
                        <span className="bola" aria-hidden="true">{n}</span>
                        <label className="campo"><span className="sr">Paso {n}</span>
                          <textarea rows={2} value={p.plano} data-foco={p.id} onChange={(e) => { const plano = e.target.value; setB((x) => ({ ...x, pasos: x.pasos.map((y) => (y.id === p.id ? { ...y, plano } : y)) })); }} />
                          <small className="pasado">{w > 25 ? `${w} palabras: ¿son dos pasos?` : ''}</small>
                        </label>
                        <button className="icono" style={{ marginTop: 6 }} aria-label={`Quitar el paso ${n}`} onClick={() => setB((x) => ({ ...x, pasos: quitarDeEsta(x, x.pasos, p.id) }))}><Icono n="cerrar" /></button>
                      </li>
                    );
                  })}
                </ol>
                <button className="boton texto" style={{ marginTop: 4 }} onClick={() => anadirPaso(f)}><Icono n="mas" />Añadir paso</button>
              </Fragment>
            ))}
          </section>

          <section className="seccion">
            <div className="seccion-cab"><h2>Notas</h2><span className="suave num" style={{ fontSize: 14 }}>{notas.length} de 3</span></div>
            {notas.map((n) => (
              <div key={n.id} className="nota-ed">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <button className="chip" onClick={() => setHoja({ nota: n.id })} aria-label={`Tipo de nota: ${ETIQUETAS[n.etiqueta]}. Cambiar`}><Icono n={NOTA_ICONO[n.etiqueta] || 'bombilla'} />{ETIQUETAS[n.etiqueta]}</button>
                  <button className="icono" aria-label="Quitar la nota" onClick={() => setB((x) => ({ ...x, notas: quitarDeEsta(x, x.notas, n.id) }))}><Icono n="cerrar" /></button>
                </div>
                <label className="campo" style={{ marginTop: 6 }}><span className="sr">Nota</span>
                  <textarea rows={2} value={n.texto} data-foco={n.id} onChange={(e) => { const texto = e.target.value; setB((x) => ({ ...x, notas: x.notas.map((y) => (y.id === n.id ? { ...y, texto } : y)) })); }} />
                </label>
              </div>
            ))}
            {notas.length < 3 && (
              <button className="boton texto" style={{ marginTop: 4 }} onClick={() => { const n = nuevaNota(b); setB((x) => ({ ...x, notas: [...x.notas, n] })); setFoco(n.id); }}><Icono n="mas" />Añadir nota</button>
            )}
          </section>
          {error && <p className="error" role="alert" style={{ marginTop: 16 }}>{error}</p>}
        </main>
      </div>
      <div className="pie">
        <div><button className="boton grande" onClick={guardar} disabled={!sucio || guardando || preparandoFoto}>{guardando ? 'Guardando…' : 'Guardar cambios'}</button></div>
      </div>

      {hoja === 'ingrediente' && (
        <HojaIngrediente catalogo={catalogo.data || []} alCerrar={() => setHoja(null)} alElegir={anadirIngrediente}
          alDarDeAlta={(nombre) => { conservar.current = true; navegar(urlNuevoIngrediente(nombre, `/recetas/${r.slug}/retocar`)); }} />
      )}
      {notaHoja && (
        <Hoja titulo="Tipo de nota" alCerrar={() => setHoja(null)}>
          <div className="tarjeta" role="radiogroup" aria-label="Tipo de nota">
            {(Object.keys(ETIQUETAS) as EtiquetaNota[]).map((k) => (
              <button key={k} className="opcion" role="radio" aria-checked={notaHoja.etiqueta === k}
                onClick={() => { setB((x) => ({ ...x, notas: x.notas.map((y) => (y.id === notaHoja.id ? { ...y, etiqueta: k } : y)) })); setHoja(null); }}>
                <span className="radio" aria-hidden="true" /><span className="texto t1">{ETIQUETAS[k]}</span>
              </button>
            ))}
          </div>
        </Hoja>
      )}
      {hoja === 'descartar' && (
        <Dialogo titulo="¿Descartar los cambios?" texto="Lo que has cambiado en la receta no se guarda." no="Seguir editando" si="Descartar"
          alNo={() => setHoja(null)} alSi={() => { borradores.delete(r.slug); setHoja(null); volver(`/recetas/${r.slug}`); }} />
      )}
    </>
  );
}

function HojaIngrediente({ catalogo, alCerrar, alElegir, alDarDeAlta }: { catalogo: Ingrediente[]; alCerrar: () => void; alElegir: (i: Ingrediente) => void; alDarDeAlta: (nombre: string) => void }) {
  const [texto, setTexto] = useState('');
  const q = normal(texto.trim());
  const puesto = (i: Ingrediente) => (normal(i.nombre).startsWith(q) ? 0 : (' ' + normal(i.nombre)).includes(' ' + q) ? 1 : 2);
  const res = q ? catalogo.filter((i) => normal(i.nombre).includes(q) || (i.plural && normal(i.plural).includes(q))).sort((a, c) => puesto(a) - puesto(c) || a.nombre.length - c.nombre.length).slice(0, 8) : [];
  const exacto = res.some((i) => normal(i.nombre) === q);
  return (
    <Hoja titulo="Añadir ingrediente" sub="Del catálogo común. Luego pones cantidad y unidad." alCerrar={alCerrar}>
      <label className="buscador" style={{ marginTop: 16 }}>
        <Icono n="buscar" /><span className="sr">Buscar ingrediente</span>
        <input type="search" placeholder="Buscar ingrediente" value={texto} onChange={(e) => setTexto(e.target.value)} autoComplete="off" enterKeyHint="search"
          onKeyDown={(e) => { if (e.key === 'Enter' && res.length && (exacto || res.length === 1)) alElegir(exacto ? res.find((i) => normal(i.nombre) === q)! : res[0]); }} />
      </label>
      {res.length > 0 && (
        <div className="tarjeta">
          {res.map((i) => <button key={i.id} className="fila" onClick={() => alElegir(i)}><span className="texto t1">{mayus(i.nombre)}</span><Icono n="mas" clase="i chevron" /></button>)}
        </div>
      )}
      {q && !exacto && (
        <button className="boton tonal" style={{ marginTop: 16 }} onClick={() => alDarDeAlta(texto.trim())}><Icono n="mas" />Dar de alta «{texto.trim()}»</button>
      )}
    </Hoja>
  );
}
