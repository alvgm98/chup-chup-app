import { useEffect, useState } from 'react';
import { navegar, volver } from '../lib/ruta';
import { mayus, num } from '../lib/formato';
import {
  errorAlGuardar, nombreUnidad, recienCreado, pasilloDeCategoria, slugIng, useCatalogo, useGuardarIngrediente, usePropuestas, useTiendas,
  type DatosIngrediente, type Equivalencia, type Ingrediente,
} from '../lib/catalogo';
import { Icono } from '../componentes/Icono';
import { Cargando, ErrorCarga } from '../componentes/Estados';
import { useAviso } from '../componentes/Avisos';

const decimal = (v: string) => parseFloat(v.replace(',', '.'));
const UNIDADES_EQ = ['ud', 'diente', 'cda', 'cdta', 'lata', 'bote', 'tarrina', 'paquete', 'loncha', 'rebanada', 'hoja', 'taza'];

// Si las kcal no cuadran con 4·P + 4·H + 9·G (más de un 15 %), seguramente hay un número mal copiado.
function avisoKcal(m: Record<'kcal' | 'p' | 'h' | 'g', string>) {
  const [k, p, h, g] = [m.kcal, m.p, m.h, m.g].map(decimal);
  if ([k, p, h, g].some((v) => isNaN(v))) return '';
  const calc = 4 * p + 4 * h + 9 * g;
  return calc && Math.abs(k - calc) / calc > 0.15 ? `Con esos valores salen unas ${num(calc)} kcal. Revisa la etiqueta.` : '';
}

function useRetrasado<T>(valor: T, ms: number) {
  const [v, setV] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setV(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return v;
}

// Alta (sin slug) o cambio (con slug) de un ingrediente del catálogo.
export function EditarIngrediente({ slug, query }: { slug?: string; query: URLSearchParams }) {
  const catalogo = useCatalogo();
  const tiendas = useTiendas();
  const i = slug ? catalogo.data?.find((x) => slugIng(x.nombre) === slug) : undefined;
  const vuelta = query.get('volver') || (slug ? `/ingredientes/${slug}` : '/ingredientes');
  if (tiendas.data && (!slug || i)) return <Formulario key={i?.id || 'nuevo'} i={i} tiendas={tiendas.data} nombreInicial={query.get('nombre') || ''} vuelta={vuelta} volverConAlimento={!!query.get('volver')} />;
  return (
    <div className="pantalla sin-nav">
      <header className="barra"><button className="icono" onClick={() => volver(vuelta)} aria-label="Cerrar sin guardar"><Icono n="cerrar" /></button></header>
      {catalogo.isPending || tiendas.isPending ? <Cargando /> : catalogo.isError || tiendas.isError ? <ErrorCarga que="el catálogo" reintentar={() => { catalogo.refetch(); tiendas.refetch(); }} />
        : <div className="cabecera"><h1>No está en el catálogo</h1></div>}
    </div>
  );
}

type Props = { i?: Ingrediente; tiendas: NonNullable<ReturnType<typeof useTiendas>['data']>; nombreInicial: string; vuelta: string; volverConAlimento: boolean };

function Formulario({ i, tiendas, nombreInicial, vuelta, volverConAlimento }: Props) {
  const editar = !!i;
  const aviso = useAviso();
  const guardar = useGuardarIngrediente();
  const mercadona = tiendas.find((t) => t.nombre === 'Mercadona');
  const [nombre, setNombre] = useState(i?.nombre || nombreInicial);
  const [elegida, setElegida] = useState<number | 'mano' | null>(editar ? 'mano' : null);
  const inicialMano = i ? { kcal: num(i.kcal, 1), p: num(i.proteinas, 1), h: num(i.hidratos, 1), g: num(i.grasas, 1) } : { kcal: '', p: '', h: '', g: '' };
  const [mano, setMano] = useState(inicialMano);
  const [tiendaId, setTiendaId] = useState<string | null>(i ? i.tienda_id : mercadona?.id || null);
  const [pasilloId, setPasilloId] = useState<string | null>(i?.pasillo_id || null);
  const [propuesto, setPropuesto] = useState(false); // el pasillo sale de la categoría en Mercadona
  const [elegirPasillo, setElegirPasillo] = useState(false);
  const [equivs, setEquivs] = useState<Equivalencia[] | null>(i ? i.cc_equivalencias : null);
  const [nuevaEq, setNuevaEq] = useState<{ unidad: string; gramos: string } | null>(null);
  const [envase, setEnvase] = useState<string | null | undefined>(i ? i.envase : undefined); // undefined: aún sin elegir
  const [error, setError] = useState('');

  const buscado = useRetrasado(nombre, 500);
  const propuestas = usePropuestas(buscado, !editar);
  const props = editar ? [] : propuestas.data || [];
  const x = typeof elegida === 'number' ? props[elegida] : undefined;

  // Al llegar propuestas, se elige la primera y su pasillo; si no hay, a mano.
  useEffect(() => {
    if (editar || !propuestas.data) return;
    if (propuestas.data.length) elegirPropuesta(0, propuestas.data);
    else setElegida('mano');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propuestas.data]);

  function elegirPropuesta(k: number, ps = props) {
    setElegida(k);
    const nombrePasillo = pasilloDeCategoria(ps[k]?.categoria);
    const p = mercadona?.cc_pasillos.find((y) => y.nombre === nombrePasillo);
    if (p && tiendaId === mercadona?.id && (propuesto || !pasilloId)) {
      setPasilloId(p.id);
      setPropuesto(true);
    }
  }

  const tienda = tiendas.find((t) => t.id === tiendaId);
  const pasillo = tienda?.cc_pasillos.find((p) => p.id === pasilloId);
  const verChips = elegirPasillo || !pasillo;
  const equivsVistas = equivs || (x?.envase ? [x.envase] : []);
  // Sin elegir, se compra por el envase de Mercadona si lo hay, y si no, a peso.
  const envaseVisto = envase !== undefined ? envase : x?.envase ? x.envase.unidad : null;
  const envaseValido = envaseVisto === 'g' || equivsVistas.some((e) => e.unidad === envaseVisto) ? envaseVisto : null;
  const manual = elegida === 'mano';
  const valoresOk = ['kcal', 'p', 'h', 'g'].every((k) => decimal(mano[k as keyof typeof mano]) >= 0);
  const puede = !!nombre.trim() && (manual ? valoresOk : !!x) && !guardar.isPending;

  async function enviar() {
    setError('');
    const n = nombre.trim();
    const cambiaronValores = !i || ['kcal', 'p', 'h', 'g'].some((k) => mano[k as keyof typeof mano] !== inicialMano[k as keyof typeof mano]);
    const vals = x
      ? { kcal: x.kcal, proteinas: x.proteinas, hidratos: x.hidratos, grasas: x.grasas, fibra: x.fibra ?? null, azucares: x.azucares ?? null, saturadas: x.saturadas ?? null, sal: x.sal ?? null, fuente: 'mercadona' as const, fuente_detalle: x.nombre }
      : i && !cambiaronValores
        ? { kcal: i.kcal, proteinas: i.proteinas, hidratos: i.hidratos, grasas: i.grasas, fibra: i.fibra, azucares: i.azucares, saturadas: i.saturadas, sal: i.sal, fuente: i.fuente, fuente_detalle: i.fuente_detalle }
        : { kcal: decimal(mano.kcal), proteinas: decimal(mano.p), hidratos: decimal(mano.h), grasas: decimal(mano.g), fibra: null, azucares: null, saturadas: null, sal: null, fuente: 'etiqueta' as const, fuente_detalle: null };
    const d: DatosIngrediente = { id: i?.id, nombre: n, ...vals, tienda_id: tiendaId, pasillo_id: tiendaId ? pasilloId : null, envase: envaseValido, equivalencias: equivsVistas };
    try {
      await guardar.mutateAsync(d);
    } catch (e) {
      setError(errorAlGuardar(e));
      return;
    }
    aviso(editar ? 'Cambios guardados' : `${mayus(n)}, guardado en los ingredientes`);
    if (volverConAlimento) { recienCreado.nombre = n; volver(vuelta); }
    else navegar(`/ingredientes/${slugIng(n)}`, { reemplazar: true });
  }

  function anadirEquivalencia() {
    if (!nuevaEq) return;
    const g = decimal(nuevaEq.gramos);
    const u = nuevaEq.unidad.trim().toLowerCase();
    if (!u || !(g > 0)) return;
    setEquivs([...equivsVistas.filter((e) => e.unidad !== u), { unidad: u, gramos: g }]);
    setNuevaEq(null);
  }

  const campos = (
    <>
      <div className="rejilla-4">
        {([['kcal', 'kcal', '0'], ['p', 'Proteínas', '0 g'], ['h', 'Hidratos', '0 g'], ['g', 'Grasas', '0 g']] as const).map(([k, t, ph]) => (
          <label key={k} className="campo"><span>{t}</span>
            <input className="num" inputMode="decimal" placeholder={ph} value={mano[k]} onChange={(e) => setMano({ ...mano, [k]: e.target.value })} />
          </label>
        ))}
      </div>
      <p className="aviso-campo" role="status">{avisoKcal(mano)}</p>
    </>
  );
  const ayuda = propuestas.isFetching ? 'Buscando en las etiquetas de Mercadona…'
    : propuestas.isError ? 'No se ha podido consultar Mercadona. Escribe los valores de la etiqueta.'
    : props.length ? 'Propuestas de las etiquetas de Mercadona.'
    : nombre.trim().length >= 3 ? 'No hay ninguna etiqueta de Mercadona con ese nombre: escribe los valores de la etiqueta o de BEDCA.'
    : 'Escribe el nombre y te propongo los valores de las etiquetas de Mercadona.';

  return (
    <>
      <div className="pantalla sin-nav">
        <header className="barra">
          <button className="icono" onClick={() => volver(vuelta)} aria-label="Cerrar sin guardar"><Icono n="cerrar" /></button>
          <h1 className="titulo">{editar ? 'Retocar ingrediente' : 'Nuevo ingrediente'}</h1>
        </header>
        <main className="contenido">
          <label className="campo" style={{ marginTop: 4 }}><span>Nombre</span>
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="off" autoFocus={!nombre} />
            <small>Como dirías que lo tienes en la nevera.</small>
          </label>

          <section className="seccion">
            <div className="seccion-cab"><h2>Valores por 100 g</h2><span className="suave" style={{ fontSize: 14 }}>aproximados</span></div>
            {editar ? campos : (
              <>
                <div className="tarjeta" role="radiogroup" aria-label="De dónde salen">
                  {props.map((y, k) => (
                    <button key={y.nombre} className="opcion" role="radio" aria-checked={elegida === k} onClick={() => elegirPropuesta(k)}>
                      <span className="radio" aria-hidden="true" />
                      <span className="texto">
                        <span className="t1" style={{ display: 'block' }}>{y.nombre}</span>
                        <span className="t2 num" style={{ display: 'block' }}>{num(y.kcal)} kcal · {num(y.proteinas, 1)} g proteínas · {num(y.hidratos, 1)} g hidratos · {num(y.grasas, 1)} g grasas</span>
                      </span>
                    </button>
                  ))}
                  <button className="opcion" role="radio" aria-checked={manual} onClick={() => setElegida('mano')}>
                    <span className="radio" aria-hidden="true" />
                    <span className="texto"><span className="t1" style={{ display: 'block' }}>Escribirlos a mano</span><span className="t2" style={{ display: 'block' }}>De la etiqueta, si es de otra marca</span></span>
                  </button>
                </div>
                {manual && campos}
                <p className="suave" style={{ margin: '8px 4px 0', fontSize: 13 }} aria-live="polite">{ayuda}</p>
              </>
            )}
          </section>

          <section className="seccion">
            <div className="seccion-cab"><h2>Dónde se compra</h2></div>
            <div className="segmentado" role="group" aria-label="Tienda">
              {tiendas.map((t) => (
                <button key={t.id} onClick={() => { setTiendaId(t.id); setPasilloId(null); setPropuesto(false); }} aria-pressed={tiendaId === t.id}>{t.nombre}</button>
              ))}
            </div>
            {!verChips ? (
              <div className="tarjeta" style={{ marginTop: 12 }}>
                <div className="fila">
                  <span className="texto"><span className="t1" style={{ display: 'block' }}>{pasillo!.nombre}</span><span className="t2" style={{ display: 'block' }}>{propuesto ? 'Por su categoría en Mercadona' : 'Pasillo'}</span></span>
                  <button className="boton texto" onClick={() => setElegirPasillo(true)}>Cambiar</button>
                </div>
              </div>
            ) : tienda?.cc_pasillos.length ? (
              <div className="chips envuelta" role="group" aria-label="Pasillo">
                {tienda.cc_pasillos.map((p) => (
                  <button key={p.id} className="chip" onClick={() => { setPasilloId(p.id); setPropuesto(false); setElegirPasillo(false); }} aria-pressed={pasilloId === p.id}>{p.nombre}</button>
                ))}
              </div>
            ) : <p className="suave" style={{ margin: '10px 4px 0', fontSize: 14 }}>Esta tienda no tiene pasillos: sale todo junto.</p>}
          </section>

          <section className="seccion">
            <div className="seccion-cab"><h2>Equivalencias</h2></div>
            {equivsVistas.length > 0 && (
              <div className="tarjeta">
                {equivsVistas.map((e) => (
                  <div key={e.unidad} className="fila">
                    <span className="texto">1 {nombreUnidad(e.unidad)}</span><span className="final num">≈ {num(e.gramos, 1)} g</span>
                    <button className="icono" onClick={() => setEquivs(equivsVistas.filter((y) => y.unidad !== e.unidad))} aria-label={`Quitar la equivalencia de ${nombreUnidad(e.unidad)}`}><Icono n="cerrar" /></button>
                  </div>
                ))}
              </div>
            )}
            {nuevaEq ? (
              <div className="rejilla-3" style={{ marginTop: 8, alignItems: 'end' }}>
                <label className="campo"><span>Unidad</span>
                  <input list="unidades-eq" value={nuevaEq.unidad} onChange={(e) => setNuevaEq({ ...nuevaEq, unidad: e.target.value })} autoFocus autoCapitalize="off" />
                  <datalist id="unidades-eq">{UNIDADES_EQ.map((u) => <option key={u} value={u} />)}</datalist>
                </label>
                <label className="campo"><span>Gramos</span>
                  <input className="num" inputMode="decimal" value={nuevaEq.gramos} onChange={(e) => setNuevaEq({ ...nuevaEq, gramos: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && anadirEquivalencia()} />
                </label>
                <button className="boton tonal" onClick={anadirEquivalencia} disabled={!nuevaEq.unidad.trim() || !(decimal(nuevaEq.gramos) > 0)}>Añadir</button>
              </div>
            ) : (
              <button className="boton texto" style={{ marginTop: 4 }} onClick={() => setNuevaEq({ unidad: '', gramos: '' })}><Icono n="mas" />Añadir equivalencia</button>
            )}
            <p className="suave" style={{ margin: '8px 4px 0', fontSize: 13 }}>Cuánto pesa 1 unidad, 1 diente, 1 cda o 1 lata, para calcular los macros de las recetas.</p>
          </section>

          <section className="seccion">
            <div className="seccion-cab"><h2>Se compra por</h2></div>
            <div className="chips envuelta" role="group" aria-label="Se compra por" style={{ marginTop: 0 }}>
              <button className="chip" onClick={() => setEnvase('g')} aria-pressed={envaseValido === 'g'}>A peso</button>
              {equivsVistas.filter((e) => !['cda', 'cdta', 'diente', 'pizca'].includes(e.unidad)).map((e) => (
                <button key={e.unidad} className="chip" onClick={() => setEnvase(e.unidad)} aria-pressed={envaseValido === e.unidad}>{e.unidad === 'ud' ? 'Unidades' : mayus(nombreUnidad(e.unidad))}</button>
              ))}
              <button className="chip" onClick={() => setEnvase(null)} aria-pressed={envaseValido === null}>Lo que pidan</button>
            </div>
            <p className="suave" style={{ margin: '8px 4px 0', fontSize: 13 }}>Cómo sale en la lista de la compra: «2 latas», «500 g» o lo que pidan las recetas. Para comprar por lata o bote, añade antes su equivalencia.</p>
          </section>
          {error && <p className="error" role="alert" style={{ marginTop: 16 }}>{error}</p>}
        </main>
      </div>
      <div className="pie">
        <div>
          <button className="boton grande" onClick={enviar} disabled={!puede}>
            {guardar.isPending ? 'Guardando…' : editar ? 'Guardar cambios' : `Guardar «${nombre.trim() || '…'}»`}
          </button>
        </div>
      </div>
    </>
  );
}
