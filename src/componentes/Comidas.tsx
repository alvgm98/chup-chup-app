import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Enlace, navegar } from '../lib/ruta';
import { lista } from '../lib/formato';
import { MOMENTOS, NOMBRE_MOMENTO, aEl, delDia, diasDe, lunesDe, nombreDia, numDia, LA, type Momento } from '../lib/fechas';
import {
  cambiarComensales, cantidadReceta, comensal, describir, errorCuadrante, moverComida, pasoRaciones, quedan, quitarComida, recetaDe,
  type Comensal, type Comida, type Contexto,
} from '../lib/cuadrante';
import { fraccion } from '../lib/formato';
import { cambiarReceta } from '../lib/estado-receta';
import { Icono } from './Icono';
import { Hoja } from './Hoja';
import { useAviso } from './Avisos';

export const urlAnadir = (p: { fecha: string; momento?: Momento; volver: string; receta?: string; v?: string }) =>
  '/anadir?' + new URLSearchParams(Object.entries(p).filter(([, x]) => x) as [string, string][]);

export function Avatares({ c, ctx }: { c: Comida; ctx: Contexto }) {
  const ms = ctx.miembros.filter((m) => comensal(c, m.usuario_id));
  return (
    <span className="comensales" aria-label={`Para ${lista(ms.map((m) => m.nombre))}`}>
      {ms.map((m) => <span key={m.usuario_id} className={`avatar ${m.color}`} aria-hidden="true">{m.inicial}</span>)}
    </span>
  );
}

// Los cinco momentos de un día. En Hoy, los vacíos se ven con «Añadir»; en la semana, van aparte como huecos.
export function Momentos({ fecha, mias, todas, ctx, conVacios, volver, alAbrir }: {
  fecha: string; mias: Comida[]; todas: Comida[]; ctx: Contexto; conVacios: boolean; volver: string; alAbrir: (c: Comida) => void;
}) {
  return (
    <>
      {MOMENTOS.map(([id, nombre]) => {
        const cs = mias.filter((c) => c.momento === id);
        if (!cs.length) {
          return conVacios ? (
            <div key={id} className="momento vacio">
              <h3>{nombre}</h3>
              <div><Enlace className="anadir" a={urlAnadir({ fecha, momento: id, volver })} aria-label={`Añadir ${aEl(id)}`}><Icono n="mas" />Añadir</Enlace></div>
            </div>
          ) : null;
        }
        return (
          <div key={id} className="momento">
            <h3>{nombre}</h3>
            <div className="cosas">
              {cs.map((c) => {
                const d = describir(c, todas, ctx);
                return (
                  <button key={c.id} className="cosa" onClick={() => alAbrir(c)} aria-haspopup="dialog">
                    <span className="texto"><span className="t1" style={{ display: 'block' }}>{d.t1}</span>{d.t2 && <span className="t2" style={{ display: 'block' }}>{d.t2}</span>}</span>
                    <Avatares c={c} ctx={ctx} />
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}

// Hoja de una comida: cuánto come cada uno, mover, quitar y ver la receta.
export function HojaComida({ c, todas, ctx, alCerrar }: { c: Comida; todas: Comida[]; ctx: Contexto; alCerrar: () => void }) {
  const qc = useQueryClient();
  const aviso = useAviso();
  const [mover, setMover] = useState<{ fecha: string; momento: Momento } | null>(null);
  const d = describir(c, todas, ctx);
  const x = recetaDe(c, ctx);
  const porRaciones = (c.tipo === 'receta' || c.tipo === 'sobras') && x;
  const ks = c.cc_comensales;
  const suma = ks.reduce((a, k) => a + (k.cantidad || 0), 0);
  const paso = x ? pasoRaciones(x.r) : 1;
  // Las sobras no pueden pasar de lo que queda de la receta de la que salen.
  const origen = c.tipo === 'sobras' ? todas.find((y) => y.id === c.sobras_de) : undefined;
  const tope = origen ? quedan(origen, todas) : Infinity;

  const guardar = (nuevos: Comensal[]) => cambiarComensales(qc, c, nuevos).catch((e) => aviso(errorCuadrante(e)));
  function cambiarCantidad(uid: string, delta: number) {
    const k = comensal(c, uid);
    const v = Math.max(0, Math.round(((k?.cantidad || 0) + delta) * 1000) / 1000);
    const resto = ks.filter((y) => y.usuario_id !== uid);
    guardar(v ? [...resto, { usuario_id: uid, cantidad: v, kcal: null }] : resto);
  }
  function cambiarQuien(uid: string) {
    const k = comensal(c, uid);
    const otro = ks[0];
    guardar(k ? ks.filter((y) => y.usuario_id !== uid) : [...ks, { usuario_id: uid, cantidad: otro?.cantidad ?? null, kcal: otro?.kcal ?? null }]);
  }
  async function quitar() {
    alCerrar();
    try {
      const deshacer = await quitarComida(qc, c);
      const conSobras = todas.some((x) => x.sobras_de === c.id);
      aviso(`Quitado de ${LA[c.momento]} ${delDia(c.fecha)}${conSobras ? ', con sus sobras' : ''}`, () => deshacer().catch((e) => aviso(errorCuadrante(e))));
    } catch (e) {
      aviso(errorCuadrante(e));
    }
  }
  async function moverYa() {
    if (!mover) return;
    const antes = { fecha: c.fecha, momento: c.momento };
    alCerrar();
    try {
      await moverComida(qc, c, mover.fecha, mover.momento);
      aviso(`Movido ${aEl(mover.momento)} ${delDia(mover.fecha)}`, () => moverComida(qc, { ...c, ...mover }, antes.fecha, antes.momento).catch(() => {}));
    } catch (e) {
      aviso(errorCuadrante(e));
    }
  }
  function verReceta() {
    if (!x) return;
    cambiarReceta(x.r, { variante: x.va.slug, ...(c.tipo === 'receta' && c.raciones_cocinadas ? { raciones: c.raciones_cocinadas } : {}) });
    alCerrar();
    navegar(`/recetas/${x.r.slug}`);
  }

  return (
    <Hoja titulo={d.t1} sub={`${NOMBRE_MOMENTO[c.momento]} ${delDia(c.fecha)}`} alCerrar={alCerrar}>
      {mover ? (
        <>
          <div className="dias" role="group" aria-label="Día" style={{ marginTop: 16 }}>
            {diasDe(lunesDe(c.fecha)).map((f) => (
              <button key={f} onClick={() => setMover((x) => x && { ...x, fecha: f })} aria-pressed={mover.fecha === f} aria-label={`${nombreDia(f)} ${numDia(f)}`}>
                <span aria-hidden="true">{nombreDia(f).slice(0, 2).replace(/^./, (l) => l.toUpperCase())}</span><b aria-hidden="true">{numDia(f)}</b>
              </button>
            ))}
          </div>
          <div className="chips envuelta" role="group" aria-label="Momento">
            {MOMENTOS.map(([id, n]) => <button key={id} className="chip" onClick={() => setMover((x) => x && { ...x, momento: id })} aria-pressed={mover.momento === id}>{n}</button>)}
          </div>
          <div className="acciones-hoja">
            <button className="boton texto" onClick={() => setMover(null)}>Cancelar</button>
            <span className="hueco" />
            <button className="boton" onClick={moverYa} disabled={mover.fecha === c.fecha && mover.momento === c.momento}>Mover {aEl(mover.momento)} {delDia(mover.fecha)}</button>
          </div>
        </>
      ) : (
        <>
          <div className="tarjeta">
            {ctx.miembros.map((m) => {
              const k = comensal(c, m.usuario_id);
              const v = k?.cantidad || 0;
              return (
                <div key={m.usuario_id} className="fila">
                  <span className={`avatar ${m.color} grande`} aria-hidden="true">{m.inicial}</span>
                  <span className="texto">
                    <span className="t1" style={{ display: 'block' }}>{m.nombre}</span>
                    <span className="t2" style={{ display: 'block' }}>{porRaciones ? (v ? cantidadReceta(x.r, v) : 'No come') : k ? 'Come' : 'No come'}</span>
                  </span>
                  {porRaciones ? (
                    <div className="stepper">
                      <button onClick={() => cambiarCantidad(m.usuario_id, -paso)} aria-label={`Menos para ${m.nombre}`} disabled={!v || suma - paso <= 0}><Icono n="menos" /></button>
                      <strong aria-live="polite">{v ? fraccion(x.r.rinde?.porciones ? v * x.r.rinde.porciones : v) : '0'}</strong>
                      <button onClick={() => cambiarCantidad(m.usuario_id, paso)} aria-label={`Más para ${m.nombre}`} disabled={tope < paso - 0.001}><Icono n="mas" /></button>
                    </div>
                  ) : (
                    <button className="interruptor" role="switch" aria-checked={!!k} aria-label={`Para ${m.nombre}`} onClick={() => cambiarQuien(m.usuario_id)} disabled={!!k && ks.length < 2} />
                  )}
                </div>
              );
            })}
          </div>
          <div className="acciones-hoja">
            {x && <button className="boton tonal" onClick={verReceta}>Ver la receta</button>}
            <span className="hueco" />
            <button className="boton texto" onClick={() => setMover({ fecha: c.fecha, momento: c.momento })}>Mover</button>
            <button className="boton texto peligro" onClick={quitar}>Quitar</button>
          </div>
        </>
      )}
    </Hoja>
  );
}
