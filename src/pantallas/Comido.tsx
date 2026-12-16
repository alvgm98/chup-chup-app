import { navegar, volver } from '../lib/ruta';
import { lista, num } from '../lib/formato';
import { diasDe, esFecha, hoy, lunesDe, nombreDia, numDia, rangoSemana, sumarDias } from '../lib/fechas';
import { comensal, describir, esMia, sumar, useComidas, useContexto } from '../lib/cuadrante';
import { Icono } from '../componentes/Icono';
import { Cargando, ErrorCarga } from '../componentes/Estados';

// Resumen de lo comido: solo lo tuyo, sin objetivos. Los días que no han llegado cuentan lo planificado.
export function Comido({ query }: { query: URLSearchParams }) {
  const q = query.get('semana');
  const lunes = esFecha(q) ? lunesDe(q) : lunesDe(hoy());
  const { ctx, cargando, error, reintentar } = useContexto();
  const comidas = useComidas(lunes, sumarDias(lunes, 6));
  const ir = (n: number) => navegar(`/comido?semana=${sumarDias(lunes, n * 7)}`, { reemplazar: true });

  const cabecera = (
    <>
      <header className="barra">
        <button className="icono" onClick={() => volver('/')} aria-label="Volver"><Icono n="volver" /></button>
        <h1 className="titulo">Lo comido</h1>
      </header>
      <div className="selector-semana">
        <button className="icono" onClick={() => ir(-1)} aria-label="Semana anterior"><Icono n="izquierda" /></button>
        <strong>{rangoSemana(lunes)}</strong>
        <button className="icono" onClick={() => ir(1)} aria-label="Semana siguiente"><Icono n="chevron" /></button>
      </div>
    </>
  );
  if (!ctx || !comidas.data) {
    return (
      <div className="pantalla sin-nav">
        {cabecera}
        {error || (comidas.isError && !comidas.data)
          ? <ErrorCarga que="el cuadrante" reintentar={() => { reintentar(); comidas.refetch(); }} />
          : (cargando || comidas.isPending) && <Cargando />}
      </div>
    );
  }

  const uid = ctx.yo.usuario_id;
  const hoyIso = hoy();
  const todas = comidas.data;
  const dias = diasDe(lunes).map((f) => {
    const cs = todas.filter((c) => c.fecha === f && esMia(c, uid));
    // «Fuera» u «otro» sin kcal apuntadas: no suman nada.
    const sinKcal = cs.filter((c) => !['receta', 'sobras', 'alimento'].includes(c.tipo) && !comensal(c, uid)?.kcal);
    return { f, ...sumar(cs, uid, ctx), sinKcal };
  });
  const conDatos = dias.filter((d) => d.kcal > 0);
  const media = (k: 'kcal' | 'p' | 'h' | 'g') => conDatos.reduce((s, d) => s + d[k], 0) / (conDatos.length || 1);
  const p = media('p'), h = media('h'), g = media('g');
  const totalMacros = p * 4 + h * 4 + g * 9 || 1;
  const pc = { p: Math.round((p * 400) / totalMacros), h: Math.round((h * 400) / totalMacros), g: Math.round((g * 900) / totalMacros) };
  const max = Math.max(...dias.map((d) => d.kcal), 1);
  const hayFuturo = dias.some((d) => d.f > hoyIso && d.kcal > 0);
  const huecos = dias.filter((d) => d.sinKcal.length);

  return (
    <div className="pantalla sin-nav">
      {cabecera}
      <main className="contenido">
        {conDatos.length ? (
          <div className="tarjeta comido" style={{ marginTop: 8 }}>
            <div className="total"><strong>≈ {num(media('kcal'))} kcal</strong><span className="suave">al día, de media</span></div>
            {hayFuturo && <p className="suave" style={{ marginTop: 2, fontSize: 13 }}>Cuenta lo planificado de los días que faltan.</p>}
            <div className="reparto" role="img" aria-label={`Reparto de las kcal: proteínas ${pc.p} %, hidratos ${pc.h} %, grasas ${pc.g} %`}>
              <span className="r-p" style={{ width: `${pc.p}%` }} /><span className="r-h" style={{ width: `${pc.h}%` }} /><span className="r-g" style={{ width: `${pc.g}%` }} />
            </div>
            <div className="leyenda">
              <span><i className="r-p" />Proteínas<b>{num(p)} g</b><small>{pc.p} % de las kcal</small></span>
              <span><i className="r-h" />Hidratos<b>{num(h)} g</b><small>{pc.h} %</small></span>
              <span><i className="r-g" />Grasas<b>{num(g)} g</b><small>{pc.g} %</small></span>
            </div>
          </div>
        ) : (
          <p className="vacio-lista">Esta semana no tienes nada en el cuadrante.</p>
        )}
        {conDatos.length > 0 && (
          <section className="seccion">
            <div className="seccion-cab"><h2>Por día</h2><span className="suave" style={{ fontSize: 14 }}>kcal</span></div>
            <div className="tarjeta barras-dias">
              <ul>
                {dias.map((d) => (
                  <li key={d.f} className={`barra-dia${d.f === hoyIso ? ' hoy' : ''}${d.f > hoyIso ? ' plan' : ''}`}>
                    <span className="etq">{nombreDia(d.f).slice(0, 3)} {numDia(d.f)}</span>
                    <span aria-hidden="true"><span className="b" style={{ width: `${(d.kcal / max) * 100}%` }} /></span>
                    <span className="valor num">
                      {d.kcal ? num(d.kcal) : '—'}{d.sinKcal.length ? '*' : ''}
                      {d.f > hoyIso && d.kcal > 0 && <span className="sr">, planificado</span>}
                    </span>
                  </li>
                ))}
              </ul>
              {dias.some((d) => d.f > hoyIso && d.kcal > 0) && dias.some((d) => d.f <= hoyIso && d.kcal > 0) && (
                <p className="leyenda-barras" aria-hidden="true"><span><i />Comido</span><span><i className="plan" />Planificado</span></p>
              )}
            </div>
            {huecos.length > 0 && (
              <p className="suave" style={{ margin: '10px 4px 0', fontSize: 13 }}>
                {huecos.map((d) => {
                  const ts = d.sinKcal.map((c) => `«${describir(c, todas, ctx).t1}»`);
                  return `* El ${nombreDia(d.f)} no cuenta ${lista(ts).replace(/ y («[^»]*»)$/, ' ni $1')}: no ${ts.length > 1 ? 'tienen' : 'tiene'} kcal apuntadas.`;
                }).join(' ')}
              </p>
            )}
          </section>
        )}
        <p className="suave" style={{ margin: '28px 4px 0', fontSize: 13 }}>Solo ves tus números. Son aproximados.</p>
      </main>
    </div>
  );
}
