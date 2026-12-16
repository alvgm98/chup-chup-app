import { useState, type FormEvent } from 'react';
import { Enlace, volver } from '../lib/ruta';
import { lista, mayus, minus, normal } from '../lib/formato';
import { useAjuste } from '../lib/ajustes';
import { cambiarReceta } from '../lib/estado-receta';
import { deVariante, useCatalogoNevera, useRecetario, type IngredienteNevera, type Receta, type Variante } from '../lib/recetas';
import { Icono } from '../componentes/Icono';
import { Miniatura } from '../componentes/Motivo';
import { Cargando, ErrorCarga } from '../componentes/Estados';

type Resultado = { r: Receta; va: Variante; f: string[]; usa: number };

// Para cada receta, la variante a la que menos le falta. Sal, aceite de oliva y agua (básicos) se dan por hechos.
function faltan(r: Receta, tengo: Set<string>, basicos: Set<string>): Resultado {
  let mejor: Resultado | null = null;
  for (const va of r.variantes) {
    const nombres = [...new Set(r.ingredientes.filter((l) => deVariante(l, va.slug) && !l.opcional && l.cantidad != null && !basicos.has(l.ingrediente)).map((l) => l.ingrediente))];
    const f = nombres.filter((n) => !tengo.has(n));
    if (!mejor || f.length < mejor.f.length) mejor = { r, va, f, usa: nombres.length - f.length };
  }
  return mejor!;
}

export function Nevera() {
  const recetario = useRecetario();
  const catalogo = useCatalogoNevera();
  const [tengo, setTengo] = useAjuste<string[]>('nevera', []);
  const [texto, setTexto] = useState('');
  const basicos = new Set((catalogo.data || []).filter((i) => i.basico).map((i) => i.nombre));
  const q = normal(texto.trim());
  // Primero lo que empieza por lo escrito, luego lo que lo tiene al principio de una palabra.
  const puesto = (i: IngredienteNevera) => (normal(i.nombre).startsWith(q) ? 0 : (' ' + normal(i.nombre)).includes(' ' + q) ? 1 : 2);
  const sugerencias: IngredienteNevera[] = q ? (catalogo.data || [])
    .filter((i) => !i.basico && !tengo.includes(i.nombre) && (normal(i.nombre).includes(q) || (i.plural && normal(i.plural).includes(q))))
    .sort((x, y) => puesto(x) - puesto(y) || x.nombre.length - y.nombre.length).slice(0, 5) : [];
  const res = (recetario.data || []).map((r) => faltan(r, new Set(tengo), basicos)).filter((x) => x.usa > 0).sort((a, b) => a.f.length - b.f.length || b.usa - a.usa);

  const anadir = (n: string) => { setTengo([...tengo, n]); setTexto(''); document.getElementById('nevera-buscar')?.focus(); };
  // Intro solo añade si no hay duda: lo escrito es un ingrediente o solo hay una sugerencia.
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const exacto = sugerencias.find((i) => normal(i.nombre) === q || (i.plural && normal(i.plural) === q));
    if (exacto || sugerencias.length === 1) anadir((exacto || sugerencias[0]).nombre);
  };

  const grupos: [string, Resultado[]][] = [
    ['Puedes hacer', res.filter((x) => !x.f.length)],
    ['Te falta poco', res.filter((x) => x.f.length && x.f.length <= 2)],
    ['Te faltan más cosas', res.filter((x) => x.f.length > 2)],
  ];
  const conAlgo = grupos.filter(([, xs]) => xs.length);

  return (
    <div className="pantalla sin-nav">
      <header className="barra">
        <button className="icono" onClick={() => volver('/recetas')} aria-label="Volver a las recetas"><Icono n="volver" /></button>
        <h1 className="titulo">Con lo que tengo</h1>
      </header>
      <main className="contenido">
        <form className="buscador" onSubmit={enviar}>
          <Icono n="mas" /><label className="sr" htmlFor="nevera-buscar">Añadir lo que tienes</label>
          <input type="search" id="nevera-buscar" placeholder="¿Qué hay en la nevera?" value={texto} onChange={(e) => setTexto(e.target.value)} autoComplete="off" enterKeyHint="done" />
        </form>
        {q && (sugerencias.length ? (
          <div className="tarjeta" style={{ marginTop: 8 }}>
            {sugerencias.map((i) => <button key={i.nombre} className="fila" onClick={() => anadir(i.nombre)}><span className="texto">{mayus(i.nombre)}</span><Icono n="mas" clase="i chevron" /></button>)}
          </div>
        ) : <p className="suave" style={{ padding: '12px 4px 0', fontSize: 14 }}>{catalogo.data ? `Ningún ingrediente con «${texto.trim()}».` : 'Cargando los ingredientes…'}</p>)}
        {tengo.length > 0 && (
          <ul className="chips envuelta" aria-label="Lo que tienes">
            {tengo.map((n) => <li key={n}><button className="chip quitar" onClick={() => setTengo(tengo.filter((x) => x !== n))} aria-label={`Quitar ${n}`}>{mayus(n)}<Icono n="cerrar" /></button></li>)}
          </ul>
        )}
        <p className="suave" style={{ margin: '10px 4px 0', fontSize: 13 }}>Sal, aceite de oliva y agua se dan por hechos.</p>
        {recetario.isPending ? <Cargando texto="Cargando el recetario…" />
          : recetario.isError && !recetario.data ? <ErrorCarga que="el recetario" reintentar={() => recetario.refetch()} />
          : !conAlgo.length ? <p className="vacio-lista">Añade lo que tienes y te digo qué recetas puedes hacer.</p>
          : conAlgo.map(([t, xs]) => {
            const filas = (
              <div className="tarjeta">
                {xs.map((x) => (
                  <Enlace key={x.r.slug} className="fila" a={`/recetas/${x.r.slug}`} onClick={() => elegirVariante(x)}>
                    <Miniatura r={x.r} />
                    <span className="texto">
                      <span className="t1" style={{ display: 'block' }}>{x.r.titulo}{x.r.variantes.length > 1 && x.va.nombre && <span className="suave" style={{ fontWeight: 400 }}> · {minus(x.va.nombre)}</span>}</span>
                      <span className="t2" style={{ display: 'block' }}>
                        {x.f.length ? `Te falta${x.f.length > 1 ? 'n' : ''} ${lista(x.f.length > 4 ? [...x.f.slice(0, 3), `${x.f.length - 3} más`] : x.f)}` : <b className="lo-tienes">Lo tienes todo</b>}
                      </span>
                    </span>
                    <Icono n="chevron" clase="i chevron" />
                  </Enlace>
                ))}
              </div>
            );
            // Lo que pide muchas cosas que no tienes va plegado: eso no es «puedes hacer».
            return t === 'Te faltan más cosas' && conAlgo.length > 1 ? (
              <details key={t} className="seccion plegable">
                <summary className="seccion-cab"><h2>{t}</h2><span className="suave num">{xs.length}<Icono n="abajo" /></span></summary>
                {filas}
              </details>
            ) : (
              <section key={t} className="seccion"><div className="seccion-cab"><h2>{t}</h2></div>{filas}</section>
            );
          })}
      </main>
    </div>
  );
}

// Al abrir la receta desde aquí, sale en la variante a la que menos le falta.
function elegirVariante(x: Resultado) {
  cambiarReceta(x.r, { variante: x.va.slug });
}
