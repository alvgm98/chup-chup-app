import { Enlace, navegar, volver } from '../lib/ruta';
import { useSesion } from '../lib/sesion';
import { mayus, minutos, num } from '../lib/formato';
import {
  DIFICULTAD, ETIQUETAS, FASES, ORDEN_FASES, espera, lineas, macrosDe, pasos, tipoTexto, trozosPaso, unidades, useReceta, variante,
  type EtiquetaNota, type Linea, type Receta as TReceta,
} from '../lib/recetas';
import { cambiarReceta, marcarIngrediente, useEstadoReceta, useSeguir } from '../lib/estado-receta';
import { Icono } from '../componentes/Icono';
import type { NombreIcono } from '../componentes/iconos';
import { Cargando, ErrorCarga } from '../componentes/Estados';
import { Miniatura, Motivo } from '../componentes/Motivo';
import { useAviso } from '../componentes/Avisos';

export const NOTA_ICONO: Record<EtiquetaNota, NombreIcono> = { consejo: 'bombilla', truco: 'bombilla', variante: 'intercambiar', se_conserva: 'nevera', para_servir: 'cubiertos' };

export function TextoPaso({ texto }: { texto: string }) {
  return <>{trozosPaso(texto).map((t, k) => (t.clave ? <span key={k} className="mencion">{t.texto}</span> : t.texto))}</>;
}

export function LineaTexto({ l }: { l: Linea }) {
  return (
    <>
      {!l.alGusto && l.cant && <><b>{l.cant}</b> </>}
      {l.nom}
      {l.opciones?.length ? ', o ' + l.opciones.map((o) => o.nombre).join(', o ') : ''}
      {l.alGusto && <> <em>al gusto</em></>}
      {l.nota && <> <em>({l.nota})</em></>}
      {l.opcional && <> <em>(opcional)</em></>}
    </>
  );
}

// Para entrar al modo cocina: variante, raciones y paso por el que empezar (0 = el primero).
export const urlCocina = (slug: string, v: string, raciones: number, paso = 0) =>
  `/recetas/${slug}/cocinar?` + new URLSearchParams({ v, r: String(raciones), ...(paso ? { paso: String(paso + 1) } : {}) });

export function Receta({ slug }: { slug: string }) {
  const { receta: r, isPending, isError, refetch } = useReceta(slug);
  if (r) return <VistaReceta r={r} />;
  return (
    <div className="pantalla sin-nav">
      <header className="barra"><button className="icono" onClick={() => volver('/recetas')} aria-label="Volver a las recetas"><Icono n="volver" /></button></header>
      {isPending ? <Cargando texto="Cargando la receta…" />
        : isError ? <ErrorCarga que="la receta" reintentar={() => refetch()} />
        : <div className="cabecera"><h1>No está en el recetario</h1><p>Puede que la receta haya cambiado de nombre.</p></div>}
    </div>
  );
}

function VistaReceta({ r }: { r: TReceta }) {
  const { sesion } = useSesion();
  const aviso = useAviso();
  const e = useEstadoReceta(r)!;
  const seguir = useSeguir(r.slug);
  const va = variante(r, e.variante);
  const factor = e.raciones / va.raciones;
  const m = macrosDe(r, va);
  const ls = lineas(r, va.slug, factor);
  const grupos: { g: string; ls: Linea[] }[] = [];
  for (const l of ls) {
    const g = l.grupo || '';
    let x = grupos.find((y) => y.g === g);
    if (!x) grupos.push((x = { g, ls: [] }));
    x.ls.push(l);
  }
  const ps = pasos(r, va.slug);
  const notas = (r.notas || []).filter((n) => !n.variantes || n.variantes.includes(va.slug));
  const porcion = r.rinde?.porciones ? Math.round(m.kcal / r.rinde.porciones) : null;
  const sigue = seguir && seguir.variante === va.slug && seguir.paso < ps.length ? seguir : null;
  const esperaTxt = espera(r, va);

  function cocinar() {
    const paso = sigue ? sigue.paso : 0;
    navegar(urlCocina(r.slug, va.slug, sigue ? sigue.raciones : e.raciones, paso));
    if ('wakeLock' in navigator) aviso('La pantalla se queda encendida mientras cocinas.');
  }

  return (
    <>
      <div className="pantalla sin-nav receta">
        <header className="barra">
          <button className="icono" onClick={() => volver('/recetas')} aria-label="Volver a las recetas"><Icono n="volver" /></button>
          <span className="hueco" />
          {sesion && <Enlace className="icono" a={`/recetas/${r.slug}/retocar`} aria-label="Retocar la receta"><Icono n="lapiz" /></Enlace>}
        </header>
        {r.foto && <img className="foto" src={r.foto} alt="" />}
        <main className="contenido">
          {!r.foto && <Miniatura r={r} grande />}
          <h1>{r.titulo}</h1>
          {r.descripcion && <p className="descripcion">{r.descripcion}</p>}
          <div className="chips">
            <span className="chip"><Icono n="reloj" />{minutos(va.preparacion + va.coccion)}</span>
            {esperaTxt && <span className="chip">{mayus(esperaTxt)}</span>}
            <span className="chip"><Icono n="nivel" />{DIFICULTAD[va.dificultad]}</span>
            {r.tipos.map((t) => <span key={t} className="chip"><Motivo tipo={t} tam={20} trazo={1.5} />{tipoTexto(t)}</span>)}
          </div>
          {r.variantes.length > 1 && (
            <div className="segmentado" role="group" aria-label="Cómo hacerla">
              {r.variantes.map((x) => (
                <button key={x.slug} onClick={() => cambiarReceta(r, { variante: x.slug })} aria-pressed={x.slug === va.slug}>{x.nombre}</button>
              ))}
            </div>
          )}
          <div className="tarjeta raciones-tarjeta">
            <div>
              <h2>{r.rinde ? mayus(e.raciones > 1 ? r.rinde.plural : r.rinde.nombre) : 'Raciones'}</h2>
              {r.rinde?.porciones && <p>En {r.rinde.porciones} porciones</p>}
            </div>
            <div className="stepper">
              <button onClick={() => cambiarReceta(r, { raciones: e.raciones - 1 })} aria-label="Una menos" disabled={e.raciones <= 1}><Icono n="menos" /></button>
              <strong aria-live="polite">{e.raciones}</strong>
              <button onClick={() => cambiarReceta(r, { raciones: e.raciones + 1 })} aria-label="Una más" disabled={e.raciones >= 50}><Icono n="mas" /></button>
            </div>
          </div>
          <div className="tarjeta nutri">
            <div className="nutri-cab"><h2>Información nutricional</h2><span>por {r.rinde?.nombre || 'ración'}, aprox.</span></div>
            <ul>
              <li><strong>{num(m.kcal)}</strong><span>kcal</span></li>
              <li><strong>{num(m.proteinas)} g</strong><span>proteínas</span></li>
              <li><strong>{num(m.hidratos)} g</strong><span>hidratos</span></li>
              <li><strong>{num(m.grasas)} g</strong><span>grasas</span></li>
            </ul>
            {porcion && <p className="porcion">≈ {porcion} kcal cada porción</p>}
          </div>

          <section className="bloque">
            <div className="bloque-cab"><h2>Ingredientes</h2><span>Para {unidades(r, e.raciones)}</span></div>
            {grupos.map((g) => (
              <div key={g.g}>
                {g.g && <h3 className="grupo">{g.g}</h3>}
                <ul>
                  {g.ls.map((l) => (
                    <li key={l.i}>
                      <button className="ing" onClick={() => marcarIngrediente(r, l.i)} aria-pressed={e.ings.has(l.i)}>
                        <span className="circulo"><Icono n="check" /></span>
                        <span className="texto-ing"><LineaTexto l={l} /></span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          {ps.length > 0 && (
            <section className="bloque">
              <h2>Pasos</h2>
              {ORDEN_FASES.filter((f) => ps.some((p) => p.fase === f)).map((f) => (
                <div key={f}>
                  <h3 className="fase">{FASES[f]}</h3>
                  <ol>
                    {ps.filter((p) => p.fase === f).map((p) => (
                      <li key={p.i} className="paso">
                        <span className="bola" aria-hidden="true">{p.n}</span>
                        <div>
                          <p><span className="sr">Paso {p.n}. </span><TextoPaso texto={p.texto} /></p>
                          {p.consejo && <p className="consejo">{p.consejo.etiqueta}: {p.consejo.texto}</p>}
                          {p.temporizador && <p className="tempo"><Icono n="reloj" />{minutos(Math.round(p.temporizador / 60))}</p>}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </section>
          )}

          {notas.length > 0 && (
            <section className="bloque">
              <h2>Notas</h2>
              {notas.map((n, k) => (
                <div key={k} className="nota"><Icono n={NOTA_ICONO[n.etiqueta] || 'bombilla'} /><div><b>{ETIQUETAS[n.etiqueta]}</b><p>{n.texto}</p></div></div>
              ))}
            </section>
          )}
          {r.etiquetas.length > 0 && <p className="etiquetas">{r.etiquetas.join(' · ')}</p>}
        </main>
      </div>
      <div className={sesion ? 'pie dos' : 'pie'}>
        <div>
          {sesion && (
            <Enlace className="boton tonal grande" a={`/anadir?` + new URLSearchParams({ receta: r.slug, v: va.slug, r: String(e.raciones) })}>
              <Icono n="cuadrante" />Al cuadrante
            </Enlace>
          )}
          {ps.length > 0 && <button className="boton grande" onClick={cocinar}>{sigue ? `Seguir en el paso ${sigue.paso + 1}` : 'Empezar a cocinar'}</button>}
        </div>
      </div>
    </>
  );
}
