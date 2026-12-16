import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { navegar, volver } from '../lib/ruta';
import { fraccion, mayus, normal, num } from '../lib/formato';
import { MOMENTOS, NOMBRE_MOMENTO, aEl, antes, deEl, delDia, diasDe, esFecha, hoy, lunesDe, nombreDia, numDia, rangoSemana, sumarDias, type Momento } from '../lib/fechas';
import { kcalLista, tiempoLista, unidades, variante as varianteDe, type Receta } from '../lib/recetas';
import { recienCreado, type Ingrediente } from '../lib/catalogo';
import {
  anadirComida, cantidadReceta, queda, comensalesSobras, errorCuadrante, esMia, gramos, idsDeSlug, ordenar, pasoRaciones, quitarComida, sobras, useComidas, useContexto,
  type Comensal, type Comida, type Contexto, type Sobra,
} from '../lib/cuadrante';
import { Icono } from '../componentes/Icono';
import { Cargando, ErrorCarga } from '../componentes/Estados';
import { useAviso } from '../componentes/Avisos';
import { Miniatura } from '../componentes/Motivo';
import { urlNuevoIngrediente } from './Ingredientes';

type Tipo = 'receta' | 'alimento' | 'fuera' | 'texto';
type Estado = {
  clave: string; fecha: string; momento: Momento; cuando: boolean; tipo: Tipo; buscar: string;
  receta: string | null; variante: string | null; para: Record<string, number> | null; cocinas: number | null;
  ingrediente: string | null; cantidad: string; unidad: string; texto: string; kcal: string; quien: string;
};
// Sobrevive a ir a dar de alta un alimento y volver.
let guardado: Estado | null = null;

function inicial(query: URLSearchParams, yo: string): Estado {
  const receta = query.get('receta');
  const m = query.get('momento') as Momento | null;
  return {
    clave: query.toString(),
    fecha: esFecha(query.get('fecha')) ? query.get('fecha')! : hoy(),
    momento: m && MOMENTOS.some(([id]) => id === m) ? m : 'cena',
    cuando: !!receta, tipo: 'receta', buscar: '',
    receta, variante: query.get('v'), para: null, cocinas: null,
    ingrediente: null, cantidad: '', unidad: 'g', texto: '', kcal: '', quien: yo,
  };
}
const decimal = (v: string) => parseFloat(v.replace(',', '.'));

export function Anadir({ query }: { query: URLSearchParams }) {
  const { ctx, cargando, error, reintentar } = useContexto();
  const cerrar = () => volver(query.get('volver') || '/');
  if (!ctx) {
    return (
      <div className="pantalla sin-nav">
        <header className="barra"><button className="icono" onClick={cerrar} aria-label="Cancelar"><Icono n="cerrar" /></button><h1 className="titulo">Añadir</h1></header>
        {error ? <ErrorCarga que="el recetario" reintentar={reintentar} /> : cargando && <Cargando />}
      </div>
    );
  }
  return <Formulario query={query} ctx={ctx} cerrar={cerrar} />;
}

function Formulario({ query, ctx, cerrar }: { query: URLSearchParams; ctx: Contexto; cerrar: () => void }) {
  const qc = useQueryClient();
  const aviso = useAviso();
  const uid = ctx.yo.usuario_id;
  const [s, ponerS] = useState<Estado>(() => (guardado && guardado.clave === query.toString() ? guardado : inicial(query, uid)));
  const setS = (c: Partial<Estado>) => ponerS((x) => { const y = { ...x, ...c }; guardado = y; return y; });
  const [guardando, setGuardando] = useState(false);
  const comidas = useComidas(sumarDias(s.fecha, -14), sumarDias(s.fecha, 7));
  const todas = comidas.data || [];

  // Vuelta de dar de alta un alimento: queda elegido.
  useEffect(() => {
    const n = recienCreado.nombre;
    const i = n && [...ctx.ingredientes.values()].find((x) => normal(x.nombre) === normal(n));
    if (!i) return;
    recienCreado.nombre = '';
    elegirAlimento(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.ingredientes]);
  // Al salir sin añadir (salvo para dar de alta un alimento), lo elegido se olvida.
  const conservar = useRef(false);
  useEffect(() => () => { if (!conservar.current) guardado = null; }, []);

  const r = s.receta ? ctx.recetas.get(s.receta) : undefined;
  const va = r ? varianteDe(r, s.variante) : undefined;
  const i = s.ingrediente ? ctx.ingredientes.get(s.ingrediente) : undefined;
  const para = r ? (s.para ?? Object.fromEntries(ctx.miembros.map((m) => [m.usuario_id, r.rinde ? pasoRaciones(r) : 1]))) : {};
  const suma = Object.values(para).reduce((a, b) => a + b, 0);
  const minimo = Math.max(1, Math.ceil(suma - 1e-9));
  const cocinas = Math.max(s.cocinas ?? minimo, minimo);
  const us = i ? [...new Set(['g', ...i.cc_equivalencias.map((e) => e.unidad)])].slice(0, 3) : [];
  const quienes = s.quien === 'ambos' ? ctx.miembros : ctx.miembros.filter((m) => m.usuario_id === s.quien);

  function elegirReceta(x: Receta) { setS({ receta: x.slug, variante: x.variantes[0].slug, para: null, cocinas: null }); }
  function elegirAlimento(x: Ingrediente) {
    const ud = x.cc_equivalencias.some((e) => e.unidad === 'ud');
    setS({ tipo: 'alimento', ingrediente: x.id, unidad: ud ? 'ud' : 'g', cantidad: ud ? '1' : '100', buscar: '' });
  }
  function cambiarPara(id: string, delta: number) {
    const v = Math.max(0, Math.round(((para[id] || 0) + delta) * 1000) / 1000);
    setS({ para: { ...para, [id]: v } });
  }

  async function guardarYVolver(n: Parameters<typeof anadirComida>[2]) {
    setGuardando(true);
    try {
      const id = await anadirComida(qc, ctx.yo, n);
      guardado = null;
      aviso(`Añadido ${aEl(n.momento)} ${delDia(n.fecha)}`, async () => {
        const c = qc.getQueriesData<Comida[]>({ queryKey: ['comidas'] }).flatMap(([, cs]) => cs || []).find((x) => x.id === id);
        if (c) await quitarComida(qc, c).catch(() => {});
      });
      cerrar();
    } catch (e) {
      aviso(errorCuadrante(e));
      setGuardando(false);
    }
  }
  function guardar() {
    const base = { fecha: s.fecha, momento: s.momento };
    if (s.tipo === 'receta' && r && va) {
      const ids = idsDeSlug(ctx.ids, r.slug, va.slug);
      if (!ids) return aviso('No encuentro la receta. Vuelve a probar.');
      const ks: Comensal[] = Object.entries(para).filter(([, v]) => v > 0).map(([usuario_id, cantidad]) => ({ usuario_id, cantidad, kcal: null }));
      return guardarYVolver({ ...base, tipo: 'receta', ...ids, raciones_cocinadas: cocinas, comensales: ks });
    }
    if (s.tipo === 'alimento' && i) {
      const cant = decimal(s.cantidad);
      return guardarYVolver({ ...base, tipo: 'alimento', ingrediente_id: i.id, unidad: s.unidad === 'ud' ? null : s.unidad, comensales: quienes.map((m) => ({ usuario_id: m.usuario_id, cantidad: cant, kcal: null })) });
    }
    const kcal = decimal(s.kcal) > 0 ? Math.round(decimal(s.kcal)) : null;
    return guardarYVolver({ ...base, tipo: s.tipo, texto: s.texto.trim(), comensales: quienes.map((m) => ({ usuario_id: m.usuario_id, cantidad: null, kcal })) });
  }
  const colocarSobra = (x: Sobra) => guardarYVolver({ fecha: s.fecha, momento: s.momento, tipo: 'sobras', sobras_de: x.origen.id, comensales: comensalesSobras(x, ctx) });

  const listo = !guardando && (s.tipo === 'receta' ? !!r && suma > 0 : s.tipo === 'alimento' ? !!i && decimal(s.cantidad) > 0 : !!s.texto.trim());
  const eligiendo = (s.tipo === 'receta' && !r) || (s.tipo === 'alimento' && !i);
  const lunes = lunesDe(s.fecha);

  return (
    <>
      <div className="pantalla sin-nav">
        <header className="barra"><button className="icono" onClick={() => { guardado = null; cerrar(); }} aria-label="Cancelar"><Icono n="cerrar" /></button><h1 className="titulo">Añadir</h1></header>
        <main className="contenido">
          {s.cuando ? (
            <section>
              <div className="seccion-cab"><h2>¿Cuándo?</h2></div>
              <div className="selector-semana" style={{ padding: 0, margin: '-4px -8px 8px' }}>
                <button className="icono" onClick={() => setS({ fecha: sumarDias(s.fecha, -7) })} aria-label="Semana anterior"><Icono n="izquierda" /></button>
                <strong style={{ fontSize: 15 }}>{rangoSemana(lunes)}</strong>
                <button className="icono" onClick={() => setS({ fecha: sumarDias(s.fecha, 7) })} aria-label="Semana siguiente"><Icono n="chevron" /></button>
              </div>
              <div className="dias" role="group" aria-label="Día">
                {diasDe(lunes).map((f) => (
                  <button key={f} onClick={() => setS({ fecha: f })} aria-pressed={s.fecha === f} aria-label={`${nombreDia(f)} ${numDia(f)}`}>
                    <span aria-hidden="true">{mayus(nombreDia(f).slice(0, 2))}</span><b aria-hidden="true">{numDia(f)}</b>
                  </button>
                ))}
              </div>
              <div className="chips envuelta" role="group" aria-label="Momento">
                {MOMENTOS.map(([id, n]) => <button key={id} className="chip" onClick={() => setS({ momento: id })} aria-pressed={s.momento === id}>{n}</button>)}
              </div>
            </section>
          ) : (
            <button className="cuando" onClick={() => setS({ cuando: true })} aria-label="Cambiar el día o el momento">
              <Icono n="semana" /><span className="texto"><b>{NOMBRE_MOMENTO[s.momento]}</b> {delDia(s.fecha)}</span><span className="cambiar" aria-hidden="true">Cambiar</span>
            </button>
          )}
          <div className="segmentado" style={{ marginTop: 16 }} role="group" aria-label="Qué añades">
            {([['receta', 'Receta'], ['alimento', 'Alimento'], ['fuera', 'Fuera'], ['texto', 'Otro']] as const).map(([k, t]) => (
              <button key={k} onClick={() => setS({ tipo: k, buscar: '', quien: k === 'alimento' ? uid : k === 'receta' ? s.quien : 'ambos' })} aria-pressed={s.tipo === k}>{t}</button>
            ))}
          </div>

          {eligiendo ? (
            <>
              <label className="buscador" style={{ marginTop: 16 }}>
                <Icono n="buscar" /><span className="sr">Buscar</span>
                <input type="search" placeholder={s.tipo === 'receta' ? 'Buscar receta' : 'Buscar alimento'} value={s.buscar} onChange={(e) => setS({ buscar: e.target.value })} autoComplete="off" enterKeyHint="search" />
              </label>
              {s.tipo === 'receta'
                ? <ResultadosRecetas s={s} todas={todas} ctx={ctx} alElegir={elegirReceta} alSobra={colocarSobra} />
                : <ResultadosAlimentos s={s} todas={todas} ctx={ctx} alElegir={elegirAlimento}
                    alDarDeAlta={(t) => { conservar.current = true; guardado = s; navegar(urlNuevoIngrediente(t, '/anadir?' + s.clave)); }} />}
            </>
          ) : s.tipo === 'receta' && r && va ? (
            <>
              <div className="tarjeta" style={{ marginTop: 16 }}><div className="fila">
                <span className="texto"><span className="t1" style={{ display: 'block' }}>{r.titulo}</span><span className="t2" style={{ display: 'block' }}>{kcalLista(r, va)}</span></span>
                <button className="boton texto" onClick={() => setS({ receta: null })}>Cambiar</button>
              </div></div>
              {r.variantes.length > 1 && (
                <div className="segmentado" style={{ marginTop: 12 }} role="group" aria-label="Cómo hacerla">
                  {r.variantes.map((x) => <button key={x.slug} onClick={() => setS({ variante: x.slug })} aria-pressed={x.slug === va.slug}>{x.nombre || x.slug}</button>)}
                </div>
              )}
              <section className="seccion">
                <div className="seccion-cab"><h2>¿Para quién?</h2></div>
                <div className="tarjeta">
                  {ctx.miembros.map((m) => {
                    const v = para[m.usuario_id] || 0;
                    return (
                      <div key={m.usuario_id} className="fila">
                        <span className={`avatar ${m.color} grande`} aria-hidden="true">{m.inicial}</span>
                        <span className="texto"><span className="t1" style={{ display: 'block' }}>{m.nombre}</span><span className="t2" style={{ display: 'block' }}>{v ? cantidadReceta(r, v) : 'No come'}</span></span>
                        <div className="stepper">
                          <button onClick={() => cambiarPara(m.usuario_id, -pasoRaciones(r))} disabled={v <= 0} aria-label={`Menos para ${m.nombre}`}><Icono n="menos" /></button>
                          <strong aria-live="polite">{v ? fraccion(r.rinde?.porciones ? v * r.rinde.porciones : v) : '0'}</strong>
                          <button onClick={() => cambiarPara(m.usuario_id, pasoRaciones(r))} aria-label={`Más para ${m.nombre}`}><Icono n="mas" /></button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
              <section className="seccion">
                <div className="seccion-cab"><h2>Cocinas</h2></div>
                <div className="tarjeta raciones-tarjeta" style={{ marginTop: 0 }}>
                  <div>
                    <h2>{unidades(r, cocinas)}</h2>
                    <p>{cocinas - suma > 0.01 ? (r.rinde ? 'Lo que sobre queda en la nevera.' : `${queda(r, cocinas - suma).replace(/^Queda/, 'Sobra')} para otro hueco.`) : 'Sin sobras.'}</p>
                  </div>
                  <div className="stepper">
                    <button onClick={() => setS({ cocinas: cocinas - 1 })} disabled={cocinas <= minimo} aria-label="Cocinar menos"><Icono n="menos" /></button>
                    <strong aria-live="polite">{cocinas}</strong>
                    <button onClick={() => setS({ cocinas: cocinas + 1 })} aria-label="Cocinar más"><Icono n="mas" /></button>
                  </div>
                </div>
              </section>
            </>
          ) : s.tipo === 'alimento' && i ? (
            <>
              <div className="tarjeta" style={{ marginTop: 16 }}><div className="fila">
                <span className="texto"><span className="t1" style={{ display: 'block' }}>{mayus(i.nombre)}</span><span className="t2 num" style={{ display: 'block' }}>{num(i.kcal)} kcal por 100 g</span></span>
                <button className="boton texto" onClick={() => setS({ ingrediente: null })}>Cambiar</button>
              </div></div>
              <section className="seccion">
                <div className="seccion-cab"><h2>Cantidad</h2><span className="suave num" style={{ fontSize: 14 }}>≈ {num((i.kcal * gramos(i, decimal(s.cantidad) || 0, s.unidad === 'ud' ? null : s.unidad)) / 100)} kcal</span></div>
                <div className="cantidad-ed">
                  <input className="entrada num" inputMode="decimal" value={s.cantidad} onChange={(e) => setS({ cantidad: e.target.value })} aria-label="Cantidad" />
                  {us.length > 1 ? (
                    <div className="segmentado" role="group" aria-label="Unidad">
                      {us.map((u) => (
                        <button key={u} onClick={() => setS({ unidad: u, cantidad: u === 'g' ? '100' : '1' })} aria-pressed={u === s.unidad}>{u === 'ud' ? 'unidad' : u}</button>
                      ))}
                    </div>
                  ) : <span className="suave">gramos</span>}
                </div>
              </section>
              <Quien s={s} ctx={ctx} setS={setS} />
            </>
          ) : (
            <>
              <label className="campo"><span>{s.tipo === 'fuera' ? 'Dónde' : 'Qué'}</span>
                <input value={s.texto} onChange={(e) => setS({ texto: e.target.value })} placeholder={s.tipo === 'fuera' ? 'Restaurante, en casa de mis padres…' : 'Lo que haya, un bocadillo…'} autoComplete="off" />
              </label>
              <label className="campo"><span>Kcal aproximadas</span>
                <span className="con-sufijo"><input className="num" inputMode="numeric" value={s.kcal} onChange={(e) => setS({ kcal: e.target.value.replace(/[^\d]/g, '') })} placeholder="Opcional" /><span className="sufijo">kcal</span></span>
                <small>Por persona. Si no las sabes, el día cuenta sin esta comida.</small>
              </label>
              <Quien s={s} ctx={ctx} setS={setS} />
            </>
          )}
        </main>
      </div>
      {!eligiendo && (
        <div className="pie"><div><button className="boton grande" onClick={guardar} disabled={!listo}>{guardando ? 'Añadiendo…' : `Añadir ${aEl(s.momento)} ${delDia(s.fecha)}`}</button></div></div>
      )}
    </>
  );
}

function Quien({ s, ctx, setS }: { s: Estado; ctx: Contexto; setS: (c: Partial<Estado>) => void }) {
  if (ctx.miembros.length < 2) return null;
  return (
    <section className="seccion">
      <div className="seccion-cab"><h2>¿Para quién?</h2></div>
      <div className="segmentado" role="group" aria-label="Para quién">
        {[...ctx.miembros.map((m) => [m.usuario_id, m.nombre]), ['ambos', 'Los dos']].map(([k, t]) => (
          <button key={k} onClick={() => setS({ quien: k })} aria-pressed={s.quien === k}>{t}</button>
        ))}
      </div>
    </section>
  );
}

function ResultadosRecetas({ s, todas, ctx, alElegir, alSobra }: { s: Estado; todas: Comida[]; ctx: Contexto; alElegir: (r: Receta) => void; alSobra: (x: Sobra) => void }) {
  const q = normal(s.buscar.trim());
  const uid = ctx.yo.usuario_id;
  const hueco = { fecha: s.fecha, momento: s.momento };
  const deAntes = (x: Sobra) => esMia(x.origen, uid) && antes(x.origen, hueco);
  const pendientes = q ? [] : [...sobras(todas, ctx, false), ...sobras(todas.filter((c) => c.fecha <= s.fecha), ctx, true)].filter(deAntes);
  const rs = [...ctx.recetas.values()].filter((r) => !q || normal(r.titulo).includes(q) || r.ingredientes.some((l) => normal(l.ingrediente).includes(q)));
  const ultimas = q ? [] : [...new Set(ordenar(todas.filter((c) => c.tipo === 'receta' && c.variante_id)).reverse().map((c) => ctx.ids.variante.get(c.variante_id!)?.receta))]
    .flatMap((slug) => (slug && ctx.recetas.get(slug) ? [ctx.recetas.get(slug)!] : [])).slice(0, 3);
  const fila = (r: Receta) => (
    <button key={r.slug} className="fila" onClick={() => alElegir(r)}>
      <Miniatura r={r} />
      <span className="texto"><span className="t1" style={{ display: 'block' }}>{r.titulo}</span><span className="t2" style={{ display: 'block' }}>{tiempoLista(r, r.variantes[0])} · {kcalLista(r, r.variantes[0])}</span></span>
    </button>
  );
  return (
    <>
      {pendientes.length > 0 && (
        <section className="seccion" style={{ marginTop: 16 }}>
          <div className="seccion-cab"><h2>Sobras y nevera</h2></div>
          <div className="tarjeta">
            {pendientes.map((x) => (
              <button key={x.origen.id} className="fila" onClick={() => alSobra(x)}>
                <span className="texto"><span className="t1" style={{ display: 'block' }}>{x.r.titulo}</span><span className="t2" style={{ display: 'block' }}>{queda(x.r, x.quedan)}, {deEl(x.origen.momento)} {delDia(x.origen.fecha)}</span></span>
              </button>
            ))}
          </div>
        </section>
      )}
      {ultimas.length > 0 && <section className="seccion" style={{ marginTop: 16 }}><div className="seccion-cab"><h2>Últimas</h2></div><div className="tarjeta">{ultimas.map(fila)}</div></section>}
      <section className="seccion" style={{ marginTop: 16 }}>
        <div className="seccion-cab"><h2>{q ? 'Recetas' : 'Todas'}</h2></div>
        {rs.length ? <div className="tarjeta lista-recetas">{rs.map(fila)}</div> : <p className="vacio-lista">Ninguna receta con «{s.buscar.trim()}».</p>}
      </section>
    </>
  );
}

function ResultadosAlimentos({ s, todas, ctx, alElegir, alDarDeAlta }: { s: Estado; todas: Comida[]; ctx: Contexto; alElegir: (i: Ingrediente) => void; alDarDeAlta: (t: string) => void }) {
  const texto = s.buscar.trim();
  const q = normal(texto);
  const puesto = (i: Ingrediente) => (normal(i.nombre).startsWith(q) ? 0 : (' ' + normal(i.nombre)).includes(' ' + q) ? 1 : 2);
  const habituales = [...new Set(ordenar(todas.filter((c) => c.tipo === 'alimento' && c.ingrediente_id)).reverse().map((c) => c.ingrediente_id!))]
    .flatMap((id) => (ctx.ingredientes.get(id) ? [ctx.ingredientes.get(id)!] : [])).slice(0, 8);
  const is = q
    ? [...ctx.ingredientes.values()].filter((i) => normal(i.nombre).includes(q) || (i.plural && normal(i.plural).includes(q))).sort((a, b) => puesto(a) - puesto(b) || a.nombre.length - b.nombre.length).slice(0, 30)
    : habituales;
  if (!q && !is.length) return <p className="vacio-lista">Escribe un alimento: yogur, fresas, pan…</p>;
  return (
    <section className="seccion" style={{ marginTop: 16 }}>
      {is.length > 0 && <div className="seccion-cab"><h2>{q ? 'Del catálogo' : 'Habituales'}</h2></div>}
      {is.length > 0 && (
        <div className="tarjeta">
          {is.map((i) => (
            <button key={i.id} className="fila" onClick={() => alElegir(i)}>
              <span className="texto"><span className="t1" style={{ display: 'block' }}>{mayus(i.nombre)}</span><span className="t2 num" style={{ display: 'block' }}>{num(i.kcal)} kcal por 100 g</span></span>
            </button>
          ))}
        </div>
      )}
      {q && !is.some((i) => normal(i.nombre) === q) && (
        <div className="vacio-lista" style={is.length ? { padding: '16px 0 0', textAlign: 'left' } : undefined}>
          {!is.length && <p>Ningún alimento con «{texto}».</p>}
          <button className="boton tonal" style={{ marginTop: 14 }} onClick={() => alDarDeAlta(texto)}><Icono n="mas" />Dar de alta «{texto}»</button>
        </div>
      )}
    </section>
  );
}
