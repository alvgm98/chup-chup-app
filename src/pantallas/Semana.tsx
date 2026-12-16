import { useLayoutEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Enlace, fueAtras, navegar } from '../lib/ruta';
import { mayus, minus, num } from '../lib/formato';
import {
  MOMENTOS, NOMBRE_MOMENTO, LA, aEl, antes, deEl, delDia, diasDe, esFecha, hoy, lunesDe, nombreDia, numDia, rangoSemana, sumarDias, type Momento,
} from '../lib/fechas';
import {
  anadirComida, cantidadReceta, queda, comensalesSobras, descartarSobras, errorCuadrante, esMia, ordenar, quitarComida, sobras, sumar, useComidas, useContexto,
  type Comida, type Contexto, type Sobra,
} from '../lib/cuadrante';
import { Icono } from '../componentes/Icono';
import { Cargando, ErrorCarga } from '../componentes/Estados';
import { HojaComida, Momentos, urlAnadir } from '../componentes/Comidas';
import { useAviso } from '../componentes/Avisos';

export function Semana({ query }: { query: URLSearchParams }) {
  const q = query.get('semana');
  const lunes = esFecha(q) ? lunesDe(q) : lunesDe(hoy());
  const dias = diasDe(lunes);
  const comidas = useComidas(sumarDias(lunes, -7), sumarDias(lunes, 13));
  const { ctx, cargando, error, reintentar } = useContexto();
  const [abierta, setAbierta] = useState<string | null>(null);
  const irA = (l: string) => navegar(l === lunesDe(hoy()) ? '/semana' : `/semana?semana=${l}`, { reemplazar: true });
  const volver = lunes === lunesDe(hoy()) ? '/semana' : `/semana?semana=${lunes}`;
  // Al abrir la semana actual, se empieza por hoy (salvo al volver atrás, que conserva dónde estabas).
  const listo = !!(ctx && comidas.data);
  const desplazado = useRef(false);
  useLayoutEffect(() => {
    if (!listo || desplazado.current) return;
    desplazado.current = true;
    if (fueAtras() || lunes !== lunesDe(hoy()) || hoy() === lunes) return;
    const el = document.getElementById(`dia-${hoy()}`);
    if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY - 72);
  }, [listo, lunes]);

  const cabecera = (
    <>
      <header className="barra"><span className="hueco" /><Enlace className="boton texto" a={`/compra/hacer?semana=${lunes}`}><Icono n="compra" />Hacer la lista</Enlace></header>
      <div className="cabecera"><h1>Semana</h1></div>
      <div className="selector-semana">
        <button className="icono" onClick={() => irA(sumarDias(lunes, -7))} aria-label="Semana anterior"><Icono n="izquierda" /></button>
        <strong>{rangoSemana(lunes)}</strong>
        <button className="icono" onClick={() => irA(sumarDias(lunes, 7))} aria-label="Semana siguiente"><Icono n="chevron" /></button>
      </div>
    </>
  );
  if (!ctx || !comidas.data) {
    return (
      <div className="pantalla">
        {cabecera}
        {(error || (comidas.isError && !comidas.data)) ? <ErrorCarga que="la semana" reintentar={() => { reintentar(); comidas.refetch(); }} />
          : (cargando || comidas.isPending) && <Cargando texto="Cargando la semana…" />}
      </div>
    );
  }
  const todas = comidas.data;
  const uid = ctx.yo.usuario_id;
  const pendientes = sobras(todas, ctx, false).filter((s) => esMia(s.origen, uid));
  const c = abierta ? todas.find((x) => x.id === abierta) : undefined;
  const prox = pendientes[0];

  return (
    <div className="pantalla">
      {cabecera}
      {prox && (
        <div className="sobras" role="status">
          <Icono n="sobras" />
          <p>
            <b>{pendientes.length > 1 ? `${pendientes.length} sobras sin colocar` : 'Sobras sin colocar'}</b>
            {pendientes.length > 1 ? 'La más próxima: ' : ''}{cantidadReceta(prox.r, prox.quedan)} de {minus(prox.r.titulo)}, {deEl(prox.origen.momento)} {delDia(prox.origen.fecha)}
          </p>
          <Enlace className="boton" a="/sobras" style={{ minHeight: 40, padding: '0 16px', fontSize: 14 }}>Colocar</Enlace>
        </div>
      )}
      <main>
        {dias.map((f) => {
          const mias = ordenar(todas.filter((x) => x.fecha === f && esMia(x, uid)));
          const t = sumar(mias, uid, ctx);
          const vacios = MOMENTOS.filter(([id]) => !mias.some((x) => x.momento === id));
          return (
            <section key={f} className="dia" id={`dia-${f}`} aria-labelledby={`t-${f}`}>
              <div className="dia-cab">
                <h2 id={`t-${f}`}>{mayus(nombreDia(f))} {numDia(f)}{f === hoy() && <span className="hoy">Hoy</span>}</h2>
                <span className="num">{t.kcal ? '≈ ' + num(t.kcal) + ' kcal' : ''}</span>
              </div>
              <div className="tarjeta">
                <Momentos fecha={f} mias={mias} todas={todas} ctx={ctx} conVacios={false} volver={volver} alAbrir={(x) => setAbierta(x.id)} />
                {vacios.length > 0 && (
                  <div className="huecos" style={mias.length ? { borderTop: '1px solid var(--linea)' } : undefined}>
                    {vacios.map(([id, n]) => (
                      <Enlace key={id} a={urlAnadir({ fecha: f, momento: id, volver })} aria-label={`Añadir ${aEl(id)} del ${nombreDia(f)}`}><Icono n="mas" />{n}</Enlace>
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        })}
        <p className="nota-ejemplo" style={{ margin: '28px 20px 0' }}>Ves lo tuyo y lo compartido; lo que es solo de {ctx.miembros.filter((m) => m.usuario_id !== uid).map((m) => m.nombre).join(' y ') || 'la otra persona'} no sale aquí.</p>
      </main>
      {c && <HojaComida c={c} todas={todas} ctx={ctx} alCerrar={() => setAbierta(null)} />}
    </div>
  );
}

// ---------- Colocar sobras
export function Sobras() {
  const dia = hoy();
  const comidas = useComidas(sumarDias(dia, -14), sumarDias(dia, 14));
  const { ctx, cargando, error, reintentar } = useContexto();
  const [todos, setTodos] = useState<Set<string>>(new Set());
  const cabecera = (
    <header className="barra">
      <button className="icono" onClick={() => history.length > 1 ? history.back() : navegar('/semana')} aria-label="Volver a la semana"><Icono n="volver" /></button>
      <h1 className="titulo">Colocar sobras</h1>
    </header>
  );
  if (!ctx || !comidas.data) {
    return (
      <div className="pantalla sin-nav">
        {cabecera}
        {(error || (comidas.isError && !comidas.data)) ? <ErrorCarga que="las sobras" reintentar={() => { reintentar(); comidas.refetch(); }} /> : (cargando || comidas.isPending) && <Cargando />}
      </div>
    );
  }
  const todas = comidas.data;
  const pendientes = sobras(todas, ctx, false).filter((s) => esMia(s.origen, ctx.yo.usuario_id));
  return (
    <div className="pantalla sin-nav">
      {cabecera}
      <main className="contenido">
        {pendientes.length ? pendientes.map((s) => (
          <Sobra key={s.origen.id} s={s} todas={todas} ctx={ctx} verTodos={todos.has(s.origen.id)} alVerTodos={() => setTodos(new Set([...todos, s.origen.id]))} />
        )) : <p className="vacio-lista">No quedan sobras por colocar.</p>}
        <p className="nota-ejemplo">Colocar sobras no suma nada a la lista de la compra.</p>
      </main>
    </div>
  );
}

function Sobra({ s, todas, ctx, verTodos, alVerTodos }: { s: Sobra; todas: Comida[]; ctx: Contexto; verTodos: boolean; alVerTodos: () => void }) {
  const qc = useQueryClient();
  const aviso = useAviso();
  const o = s.origen;
  const uid = ctx.yo.usuario_id;
  // Los huecos de después: primero los libres; si no, también los que ya tienen algo (en un hueco caben varias cosas).
  const tipos: Momento[] = ['desayuno', 'merienda'].includes(o.momento) ? [o.momento] : ['comida', 'cena'];
  const desde = o.fecha > hoy() ? o.fecha : hoy();
  const siguientes: { fecha: string; momento: Momento }[] = [];
  for (let k = 0; k < 7; k++) {
    const fecha = sumarDias(desde, k);
    for (const momento of tipos) if (antes(o, { fecha, momento })) siguientes.push({ fecha, momento });
  }
  const libre = (h: { fecha: string; momento: Momento }) => !todas.some((c) => c.fecha === h.fecha && c.momento === h.momento && esMia(c, uid));
  const huecos = [...siguientes.filter(libre), ...siguientes.filter((h) => !libre(h))];
  const vistos = verTodos ? huecos : huecos.slice(0, 4);

  async function colocar(h: { fecha: string; momento: Momento }) {
    try {
      const id = await anadirComida(qc, ctx.yo, { ...h, tipo: 'sobras', sobras_de: o.id, comensales: comensalesSobras(s, ctx) });
      aviso(`Sobras colocadas en ${LA[h.momento]} ${delDia(h.fecha)}`, async () => {
        const c = qc.getQueriesData<Comida[]>({ queryKey: ['comidas'] }).flatMap(([, cs]) => cs || []).find((x) => x.id === id);
        if (c) await quitarComida(qc, c).catch(() => {});
      });
    } catch (e) {
      aviso(errorCuadrante(e));
    }
  }
  async function fuera(congelador: boolean) {
    try {
      await descartarSobras(qc, o, true);
      aviso(congelador ? 'Sobras al congelador' : 'Sobras quitadas', () => descartarSobras(qc, o, false).catch(() => {}));
    } catch (e) {
      aviso(errorCuadrante(e));
    }
  }
  return (
    <section className="seccion">
      <div className="seccion-cab"><h2>{s.r.titulo}</h2></div>
      <p className="suave" style={{ margin: '-4px 4px 10px', fontSize: 14 }}>{queda(s.r, s.quedan)}, {deEl(o.momento)} {delDia(o.fecha)}.</p>
      {huecos.length ? (
        <div className="chips envuelta" style={{ marginTop: 0 }}>
          {vistos.map((h) => (
            <button key={h.fecha + h.momento} className="chip" onClick={() => colocar(h)}><Icono n="mas" />{NOMBRE_MOMENTO[h.momento]} {delDia(h.fecha)}</button>
          ))}
          {vistos.length < huecos.length && <button className="chip-accion" onClick={alVerTodos}>Más huecos</button>}
        </div>
      ) : <p className="suave" style={{ margin: '0 4px', fontSize: 14 }}>No quedan huecos en los próximos días.</p>}
      <div className="acciones-sobra">
        <button className="boton texto" onClick={() => fuera(true)}>Al congelador</button>
        <button className="boton texto" onClick={() => fuera(false)}>Ya no quedan</button>
      </div>
    </section>
  );
}
