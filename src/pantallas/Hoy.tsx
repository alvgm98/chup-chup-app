import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Enlace, navegar } from '../lib/ruta';
import { useSesion } from '../lib/sesion';
import { lista, minutos, num } from '../lib/formato';
import { LA, aEl, cuandoFue, fechaLarga, hoy, momentoAhora, sumarDias } from '../lib/fechas';
import { pasos } from '../lib/recetas';
import {
  anadirComida, cantidadReceta, queda, comensalesSobras, describir, descartarSobras, errorCuadrante, esMia, ordenar, quitarComida, recetaDe, sobras, sumar,
  useComidas, useContexto, type Comida, type Contexto, type Sobra,
} from '../lib/cuadrante';
import { Icono } from '../componentes/Icono';
import { Cargando, ErrorCarga } from '../componentes/Estados';
import { HojaComida, Momentos } from '../componentes/Comidas';
import { Hoja } from '../componentes/Hoja';
import { useAviso } from '../componentes/Avisos';
import { urlCocina } from './Receta';

export function Hoy() {
  const { yo } = useSesion();
  const dia = hoy();
  const comidas = useComidas(sumarDias(dia, -14), sumarDias(dia, 7));
  const { ctx, cargando, error, reintentar } = useContexto();
  const [abierta, setAbierta] = useState<string | null>(null);
  const [nevera, setNevera] = useState<string | null>(null);

  const cabecera = (
    <>
      <header className="barra">
        <span className="hueco" />
        <Enlace className="icono" a="/cuenta" aria-label="Tu cuenta"><span className={`avatar ${yo?.color || 'a'} grande`}>{yo?.inicial}</span></Enlace>
      </header>
      <div className="cabecera"><h1>Hoy</h1><p>{fechaLarga(dia)}</p></div>
    </>
  );
  if (!ctx || !comidas.data) {
    return (
      <div className="pantalla">
        {cabecera}
        {(error || (comidas.isError && !comidas.data)) ? <ErrorCarga que="el cuadrante" reintentar={() => { reintentar(); comidas.refetch(); }} />
          : (cargando || comidas.isPending) && <Cargando texto="Cargando el día…" />}
      </div>
    );
  }
  const todas = comidas.data;
  const uid = ctx.yo.usuario_id;
  const deHoy = ordenar(todas.filter((c) => c.fecha === dia && esMia(c, uid)));
  const t = sumar(deHoy, uid, ctx);
  const preparar = paraPreparar(todas, ctx, dia);
  const enNevera = sobras(todas.filter((c) => c.fecha <= dia), ctx, true).filter((s) => esMia(s.origen, uid) || !s.origen.cc_comensales.length);
  const c = abierta ? todas.find((x) => x.id === abierta) : undefined;
  const s = nevera ? enNevera.find((x) => x.origen.id === nevera) : undefined;
  const kcalMacros = t.p * 4 + t.h * 4 + t.g * 9 || 1;

  return (
    <div className="pantalla">
      {cabecera}
      <main className="contenido">
        <section className="seccion" aria-labelledby="t-comidas">
          <div className="seccion-cab"><h2 id="t-comidas">Comidas</h2><Enlace a="/semana">Ver la semana</Enlace></div>
          <div className="tarjeta"><Momentos fecha={dia} mias={deHoy} todas={todas} ctx={ctx} conVacios volver="/" alAbrir={(x) => setAbierta(x.id)} /></div>
        </section>

        {preparar.length > 0 && (
          <section className="seccion preparar" aria-labelledby="t-preparar">
            <div className="seccion-cab"><h2 id="t-preparar">Para preparar</h2></div>
            <div className="tarjeta">
              {preparar.map((p) => (
                <div key={p.clave} className="fila">
                  <div className="texto"><div className="t1">{p.t1}</div><div className="t2">{p.t2}</div></div>
                  <button className="boton tonal" onClick={() => navegar(p.url)} aria-label={`Empezar: ${p.t1}`}>Empezar</button>
                </div>
              ))}
            </div>
          </section>
        )}

        {enNevera.length > 0 && (
          <section className="seccion" aria-labelledby="t-nevera">
            <div className="seccion-cab"><h2 id="t-nevera">En la nevera</h2></div>
            <div className="tarjeta">
              {enNevera.map((x) => (
                <button key={x.origen.id} className="fila" onClick={() => setNevera(x.origen.id)} aria-haspopup="dialog">
                  <span className="texto"><span className="t1" style={{ display: 'block' }}>{x.r.titulo}</span><span className="t2" style={{ display: 'block' }}>{queda(x.r, x.quedan)}</span></span>
                  <Icono n="chevron" clase="i chevron" />
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="seccion" aria-labelledby="t-comido">
          <div className="seccion-cab"><h2 id="t-comido">Lo comido hoy</h2><Enlace a="/comido">Resumen</Enlace></div>
          <div className="tarjeta comido">
            <div className="total"><strong>≈ {num(t.kcal)} kcal</strong></div>
            <div className="reparto" aria-hidden="true">
              <span className="r-p" style={{ width: `${((t.p * 4) / kcalMacros) * 100}%` }} />
              <span className="r-h" style={{ width: `${((t.h * 4) / kcalMacros) * 100}%` }} />
              <span className="r-g" style={{ width: `${((t.g * 9) / kcalMacros) * 100}%` }} />
            </div>
            <div className="leyenda">
              <span><i className="r-p" />Proteínas<b>{num(t.p)} g</b></span>
              <span><i className="r-h" />Hidratos<b>{num(t.h)} g</b></span>
              <span><i className="r-g" />Grasas<b>{num(t.g)} g</b></span>
            </div>
            {t.sinMacros.length > 0 && (
              <p className="aviso">{lista(t.sinMacros.map((x) => describir(x, todas, ctx).t1))} solo {t.sinMacros.length > 1 ? 'cuentan' : 'cuenta'} con sus kcal.</p>
            )}
          </div>
        </section>
      </main>
      {c && <HojaComida c={c} todas={todas} ctx={ctx} alCerrar={() => setAbierta(null)} />}
      {s && <HojaNevera s={s} ctx={ctx} alCerrar={() => setNevera(null)} />}
    </div>
  );
}

type Preparar = { clave: string; t1: string; t2: string; url: string };
// Lo que toca hoy: la fase previa de las recetas de hoy y «el día antes» de las de mañana.
function paraPreparar(todas: Comida[], ctx: Contexto, dia: string): Preparar[] {
  const out: Preparar[] = [];
  const uid = ctx.yo.usuario_id;
  const manana = sumarDias(dia, 1);
  for (const c of ordenar(todas.filter((x) => (x.fecha === dia || x.fecha === manana) && x.tipo === 'receta' && esMia(x, uid)))) {
    const x = recetaDe(c, ctx);
    if (!x) continue;
    const fase = c.fecha === dia ? 'previa' : 'dia_antes';
    const ps = pasos(x.r, x.va.slug).filter((p) => p.fase === fase);
    if (!ps.length) continue;
    const esperas = ps.reduce((a, p) => a + (p.temporizador || 0), 0) / 60;
    const espera = esperas ? (fase === 'previa' ? `, con ${minutos(Math.round(esperas))} de espera` : `, con unas ${minutos(Math.max(30, Math.round(esperas / 30) * 30))} de esperas`) : '';
    out.push({
      clave: c.id + fase,
      t1: fase === 'previa' ? `${x.r.titulo}, para ${LA[c.momento]}` : `${x.r.titulo}, para ${LA[c.momento]} de mañana`,
      t2: `${fase === 'previa' ? 'Previa' : 'El día antes'}: ${ps.length} ${ps.length > 1 ? 'pasos' : 'paso'}${espera}`,
      url: urlCocina(x.r.slug, x.va.slug, c.raciones_cocinadas || x.va.raciones, ps[0].n),
    });
  }
  return out;
}

// Lo que se hace entero y sobra: se apunta cuando alguien se come una porción.
function HojaNevera({ s, ctx, alCerrar }: { s: Sobra; ctx: Contexto; alCerrar: () => void }) {
  const qc = useQueryClient();
  const aviso = useAviso();
  const momento = momentoAhora();
  async function apuntar() {
    alCerrar();
    try {
      const id = await anadirComida(qc, ctx.yo, { fecha: hoy(), momento, tipo: 'sobras', sobras_de: s.origen.id, comensales: comensalesSobras(s, ctx) });
      aviso(`Apuntado ${aEl(momento)} de hoy`, async () => {
        const c = qc.getQueriesData<Comida[]>({ queryKey: ['comidas'] }).flatMap(([, cs]) => cs || []).find((x) => x.id === id);
        if (c) await quitarComida(qc, c).catch(() => {});
      });
    } catch (e) {
      aviso(errorCuadrante(e));
    }
  }
  async function acabada() {
    alCerrar();
    try {
      await descartarSobras(qc, s.origen, true);
      aviso('Quitado de la nevera', () => descartarSobras(qc, s.origen, false).catch(() => {}));
    } catch (e) {
      aviso(errorCuadrante(e));
    }
  }
  return (
    <Hoja titulo={s.r.titulo} sub={`${queda(s.r, s.quedan)}. Se hizo ${cuandoFue(s.origen.fecha)}.`} alCerrar={alCerrar}>
      <div className="acciones-hoja">
        <button className="boton" onClick={apuntar}>Me como {cantidadReceta(s.r, comensalesSobras(s, ctx)[0].cantidad || 0).replace(/^1 /, 'una ')}</button>
        <span className="hueco" />
        <button className="boton texto" onClick={acabada}>Ya no queda</button>
      </div>
      <p className="hoja-sub" style={{ marginTop: 12, fontSize: 14 }}>Se apunta en {LA[momento]} de hoy; luego puedes moverlo o cambiarlo.</p>
    </Hoja>
  );
}
