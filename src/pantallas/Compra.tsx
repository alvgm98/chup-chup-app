import { useMemo, useState } from 'react';
import { Enlace, navegar, volver } from '../lib/ruta';
import { useSesion } from '../lib/sesion';
import { useEnLinea } from '../lib/red';
import { useCatalogo, useTiendas, type Ingrediente } from '../lib/catalogo';
import { lista, mayus, normal, num } from '../lib/formato';
import { diasDe, esFecha, hoy, lunesDe, nombreDia, numDia, rangoSemana, sumarDias } from '../lib/fechas';
import { esMia, useComidas, useContexto } from '../lib/cuadrante';
import {
  cantidadItem, juntar, nuevoId, ordenTiendas, useCompra, useItems, useListas, usePendientes,
  type Item, type Lista, type NuevoItem, type Propuesta,
} from '../lib/compra';
import { Icono } from '../componentes/Icono';
import { Hoja } from '../componentes/Hoja';
import { Cargando, ErrorCarga } from '../componentes/Estados';
import { useAviso } from '../componentes/Avisos';

const CLAVE_LISTA = 'cc-lista';
const listaGuardada = () => localStorage.getItem(CLAVE_LISTA);
const recordarLista = (id: string) => localStorage.setItem(CLAVE_LISTA, id);

export function Compra() {
  const { yo, miembros } = useSesion();
  const listas = useListas();
  const items = useItems();
  const cat = useCatalogo();
  const tiendas = useTiendas();
  const pendientes = usePendientes();
  const enLinea = useEnLinea();
  const aviso = useAviso();
  const hacer = useCompra(aviso);
  const [elegida, setElegida] = useState(listaGuardada);
  const [nueva, setNueva] = useState(false);
  const [texto, setTexto] = useState('');
  const [recien, setRecien] = useState<Set<string>>(new Set());
  const otro = miembros.find((m) => m.usuario_id !== yo?.usuario_id);

  const cabecera = (
    <>
      <header className="barra"><span className="hueco" /><Enlace className="boton texto" a="/compra/hacer"><Icono n="cuadrante" />Hacer la lista</Enlace></header>
      <div className="cabecera"><h1>Compra</h1></div>
    </>
  );
  if (!yo || !listas.data || !items.data) {
    return (
      <div className="pantalla">
        {cabecera}
        {(listas.isError && !listas.data) || (items.isError && !items.data)
          ? <ErrorCarga que="las listas" reintentar={() => { listas.refetch(); items.refetch(); }} />
          : <Cargando texto="Cargando las listas…" />}
      </div>
    );
  }
  const ls = listas.data;
  const L = ls.find((l) => l.id === elegida) || ls[0];
  const elegir = (id: string) => { setElegida(id); recordarLista(id); };

  if (!L) {
    return (
      <div className="pantalla">
        {cabecera}
        <main className="contenido">
          <div className="vacio-lista">
            <p>Todavía no hay ninguna lista.</p>
            <div className="acciones-hoja" style={{ justifyContent: 'center' }}>
              <Enlace className="boton" a="/compra/hacer">Hacerla desde el cuadrante</Enlace>
              <button className="boton tonal" onClick={() => setNueva(true)}><Icono n="mas" />Nueva lista</button>
            </div>
          </div>
        </main>
        {nueva && <HojaNuevaLista alCerrar={() => setNueva(false)} alCrear={(id) => { elegir(id); setNueva(false); }} />}
      </div>
    );
  }

  const deL = items.data.filter((x) => x.lista_id === L.id);
  const orden = ordenTiendas(tiendas.data);
  const porCoger = deL.filter((x) => !x.marcado);
  const visibles = deL.filter((x) => !x.marcado || recien.has(x.id)).sort((a, b) => orden.comparar({ ...a, nombre: a.texto }, { ...b, nombre: b.texto }));
  const carro = deL.filter((x) => x.marcado && !recien.has(x.id)).sort((a, b) => (b.marcado_en || '').localeCompare(a.marcado_en || ''));
  const grupos: { tienda: string | null; nombre: string; xs: Item[] }[] = [];
  for (const x of visibles) {
    const g = grupos[grupos.length - 1];
    if (g && g.tienda === x.tienda_id) g.xs.push(x);
    else grupos.push({ tienda: x.tienda_id, nombre: orden.tienda(x.tienda_id)?.nombre || 'Otras cosas', xs: [x] });
  }
  const enviando = deL.some((x) => pendientes.has(x.id));

  function marcar(x: Item) {
    const si = !x.marcado;
    hacer({ op: 'marcar', id: x.id, marcado: si, por: si ? yo!.usuario_id : null, en: si ? new Date().toISOString() : null });
    if (si) {
      // Se queda tachado en su sitio un momento antes de irse al carro.
      setRecien((s) => new Set(s).add(x.id));
      setTimeout(() => setRecien((s) => { const n = new Set(s); n.delete(x.id); return n; }), 1200);
    }
  }
  function anadir(t: string, i?: Ingrediente) {
    const nombre = t.trim();
    if (!nombre && !i) return;
    const ing = i || cat.data?.find((y) => normal(y.nombre) === normal(nombre) || (y.plural && normal(y.plural) === normal(nombre)));
    const ya = ing && porCoger.find((x) => x.ingrediente_id === ing.id);
    setTexto('');
    if (ya) return aviso(`${mayus(ya.texto)} ya está en la lista`);
    hacer({ op: 'insertar', filas: [{
      id: nuevoId(), lista_id: L.id, ingrediente_id: ing?.id || null, texto: ing?.nombre || nombre, cantidad: null, unidad: null, nota: null,
      tienda_id: ing?.tienda_id || null, pasillo_id: ing?.pasillo_id || null,
    }] });
  }
  function terminar() {
    const filas = carro.map(({ id, lista_id, ingrediente_id, texto, cantidad, unidad, nota, tienda_id, pasillo_id, marcado, marcado_en, marcado_por }) =>
      ({ id, lista_id, ingrediente_id, texto, cantidad, unidad, nota, tienda_id, pasillo_id, marcado, marcado_en, marcado_por }));
    hacer({ op: 'quitar', ids: filas.map((x) => x.id) });
    aviso(`Compra terminada: ${filas.length > 1 ? `${filas.length} cosas quitadas` : '1 cosa quitada'} de la lista`, () => hacer({ op: 'insertar', filas }));
  }
  function borrarLista() {
    hacer({ op: 'borrar-lista', id: L.id });
    aviso(`Lista «${L.nombre}» borrada`);
  }
  const sugerencias = texto.trim().length > 1 && cat.data
    ? cat.data.filter((i) => normal(i.nombre).includes(normal(texto.trim())) && !porCoger.some((x) => x.ingrediente_id === i.id))
      .sort((a, b) => Number(!normal(a.nombre).startsWith(normal(texto.trim()))) - Number(!normal(b.nombre).startsWith(normal(texto.trim()))) || a.nombre.length - b.nombre.length).slice(0, 5)
    : [];

  return (
    <div className="pantalla">
      {cabecera}
      <main className="contenido">
        <div className="chips" role="group" aria-label="Listas" style={{ marginTop: 8 }}>
          {ls.map((l) => <button key={l.id} className="chip" onClick={() => elegir(l.id)} aria-pressed={l.id === L.id}>{l.nombre}</button>)}
          <button className="chip-accion" onClick={() => setNueva(true)}><Icono n="mas" />Nueva lista</button>
        </div>
        <p className="estado-lista">
          {L.dueno_id ? 'Solo tuya' : otro ? `Compartida con ${otro.nombre}` : 'Del hogar'} · {porCoger.length} por coger{enLinea ? (enviando ? ' · enviando…' : ' · al día') : ''}
        </p>
        {!enLinea && <p className="sin-red"><Icono n="nubeNo" />Sin conexión. Lo que marques se envía al volver.</p>}
        <form className="buscador" style={{ marginTop: 12 }} onSubmit={(e) => { e.preventDefault(); anadir(texto); }}>
          <Icono n="mas" /><label className="sr" htmlFor="anadir-lista">Añadir a la lista</label>
          <input id="anadir-lista" placeholder="Añadir algo" value={texto} onChange={(e) => setTexto(e.target.value)} autoComplete="off" enterKeyHint="done" />
        </form>
        {sugerencias.length > 0 && (
          <div className="tarjeta" style={{ marginTop: 8 }}>
            {sugerencias.map((i) => (
              <button key={i.id} className="fila" onClick={() => anadir(i.nombre, i)}>
                <span className="texto t1">{mayus(i.nombre)}</span><Icono n="mas" clase="i chevron" />
              </button>
            ))}
          </div>
        )}
        {grupos.map((g, k) => {
          let pasillo: string | null | undefined;
          return (
            <section key={k} className="seccion">
              <div className="seccion-cab"><h2>{g.nombre}</h2><span className="suave num" style={{ fontSize: 14 }}>{g.xs.filter((x) => !x.marcado).length || ''}</span></div>
              <ul className="tarjeta lista-compra">
                {g.xs.flatMap((x) => {
                  const cab = g.tienda && x.pasillo_id !== pasillo ? [<li key={'p' + x.id} className="pasillo"><h3>{orden.pasillo(x.pasillo_id)?.nombre || 'Sin pasillo'}</h3></li>] : [];
                  pasillo = x.pasillo_id;
                  return [...cab, <FilaItem key={x.id} x={x} yo={yo.usuario_id} pendiente={!enLinea && pendientes.has(x.id)} alTocar={() => marcar(x)} />];
                })}
              </ul>
            </section>
          );
        })}
        {!porCoger.length && (
          <div className="vacio-lista">
            <p>{deL.length ? 'No queda nada por coger.' : 'La lista está vacía.'}</p>
            {!deL.length && (
              <div className="acciones-hoja" style={{ justifyContent: 'center' }}>
                <Enlace className="boton tonal" a="/compra/hacer">Llenarla desde el cuadrante</Enlace>
                <button className="boton texto peligro" onClick={borrarLista}>Borrar la lista</button>
              </div>
            )}
          </div>
        )}
        {carro.length > 0 && (
          <section className="seccion">
            <div className="seccion-cab"><h2>En el carro</h2><button onClick={terminar}>Terminar la compra</button></div>
            <ul className="tarjeta lista-compra">
              {carro.map((x) => <FilaItem key={x.id} x={x} yo={yo.usuario_id} pendiente={!enLinea && pendientes.has(x.id)} alTocar={() => marcar(x)} />)}
            </ul>
          </section>
        )}
      </main>
      {nueva && <HojaNuevaLista alCerrar={() => setNueva(false)} alCrear={(id) => { elegir(id); setNueva(false); }} />}
    </div>
  );
}

function FilaItem({ x, yo, pendiente, alTocar }: { x: Item; yo: string; pendiente: boolean; alTocar: () => void }) {
  const { miembros } = useSesion();
  const quien = x.marcado && x.marcado_por && x.marcado_por !== yo ? miembros.find((m) => m.usuario_id === x.marcado_por) : undefined;
  const cant = cantidadItem(x);
  return (
    <li>
      <button className="ing" onClick={alTocar} aria-pressed={x.marcado}>
        <span className="circulo"><Icono n="check" /></span>
        <span className="texto-ing">{mayus(x.texto)}{x.nota && !x.marcado && <span className="para">{x.nota}</span>}</span>
        {cant && <span className="cant-compra num">{cant}</span>}
        {quien && <span className={`avatar ${quien.color}`} role="img" aria-label={`Lo ha cogido ${quien.nombre}`}>{quien.inicial}</span>}
        {pendiente && <span className="pendiente" role="img" aria-label="Pendiente de enviar"><Icono n="nubeNo" /></span>}
      </button>
    </li>
  );
}

function HojaNuevaLista({ alCerrar, alCrear, nombre: inicial = '' }: { alCerrar: () => void; alCrear: (id: string) => void; nombre?: string }) {
  const { yo, miembros } = useSesion();
  const aviso = useAviso();
  const hacer = useCompra(aviso);
  const [nombre, setNombre] = useState(inicial);
  const [comun, setComun] = useState(true);
  const crear = () => {
    if (!nombre.trim() || !yo) return;
    const id = nuevoId();
    hacer({ op: 'lista', fila: { id, nombre: nombre.trim(), dueno_id: comun ? null : yo.usuario_id } });
    alCrear(id);
  };
  const otro = miembros.find((m) => m.usuario_id !== yo?.usuario_id);
  return (
    <Hoja titulo="Nueva lista" alCerrar={alCerrar}>
      <form onSubmit={(e) => { e.preventDefault(); crear(); }}>
        <label className="campo"><span>Nombre</span><input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Para el finde, Frutería…" autoComplete="off" autoFocus /></label>
        {otro && (
          <div className="segmentado" role="group" aria-label="Para quién" style={{ marginTop: 16 }}>
            <button type="button" onClick={() => setComun(true)} aria-pressed={comun}>Con {otro.nombre}</button>
            <button type="button" onClick={() => setComun(false)} aria-pressed={!comun}>Solo para mí</button>
          </div>
        )}
        <div className="acciones-hoja">
          <button type="button" className="boton texto" onClick={alCerrar}>Cancelar</button>
          <span className="hueco" />
          <button className="boton" disabled={!nombre.trim()}>Crear</button>
        </div>
      </form>
    </Hoja>
  );
}

// ---------- Hacer la lista desde el cuadrante
export function HacerLista({ query }: { query: URLSearchParams }) {
  const q = query.get('semana');
  const lunes = esFecha(q) ? lunesDe(q) : lunesDe(hoy());
  const { ctx, cargando, error, reintentar } = useContexto();
  const comidas = useComidas(lunes, sumarDias(lunes, 6));
  const listas = useListas();
  const items = useItems();
  const tiendas = useTiendas();
  const aviso = useAviso();
  const hacer = useCompra(aviso);
  // De hoy en adelante si es esta semana; la semana entera si es otra.
  const [dias, setDias] = useState<string[]>(() => { const ds = diasDe(lunes).filter((f) => f >= hoy()); return ds.length ? ds : diasDe(lunes); });
  const [elegido, setElegido] = useState<Map<string, boolean>>(new Map()); // lo que se ha tocado a mano
  const nombreNueva = `Semana del ${numDia(lunes)}`;
  const [destino, setDestino] = useState<string | null>(null);

  const props = useMemo(() => {
    if (!ctx || !comidas.data) return [];
    const cs = comidas.data.filter((c) => dias.includes(c.fecha) && esMia(c, ctx.yo.usuario_id));
    const orden = ordenTiendas(tiendas.data);
    return juntar(cs, ctx).sort((a, b) => orden.comparar({ ...a.ing, nombre: a.nombre }, { ...b.ing, nombre: b.nombre }));
  }, [ctx, comidas.data, dias, tiendas.data]);

  const cabecera = (
    <header className="barra">
      <button className="icono" onClick={() => volver('/compra')} aria-label="Volver a la lista"><Icono n="volver" /></button>
      <h1 className="titulo">Hacer la lista</h1>
    </header>
  );
  if (!ctx || !comidas.data || !listas.data) {
    return (
      <div className="pantalla sin-nav">
        {cabecera}
        {error || (comidas.isError && !comidas.data) ? <ErrorCarga que="el cuadrante" reintentar={() => { reintentar(); comidas.refetch(); }} /> : (cargando || comidas.isPending || listas.isPending) && <Cargando />}
      </div>
    );
  }
  const yo = ctx.yo;
  const ls = listas.data;
  const porNombre = ls.find((l) => l.nombre === nombreNueva);
  const dest: Lista | 'nueva' = (destino && ls.find((l) => l.id === destino)) || (destino === 'nueva' ? 'nueva' : porNombre || (ls.length ? (ls.find((l) => l.id === listaGuardada()) || ls[0]) : 'nueva'));
  const destNombre = dest === 'nueva' ? nombreNueva : dest.nombre;
  const delPlan = comidas.data.filter((c) => dias.includes(c.fecha) && esMia(c, yo.usuario_id));
  const n = (t: string) => delPlan.filter((c) => c.tipo === t).length;
  const resumen = [n('receta') && `${n('receta')} ${n('receta') > 1 ? 'recetas' : 'receta'}`, n('alimento') && `${n('alimento')} ${n('alimento') > 1 ? 'alimentos sueltos' : 'alimento suelto'}`].filter(Boolean) as string[];
  // Lo que ya está por coger en la lista de destino empieza quitado, para no duplicarlo.
  const enLista = new Set(dest === 'nueva' ? [] : (items.data || []).filter((x) => x.lista_id === dest.id && !x.marcado).map((x) => x.ingrediente_id));
  const incluye = (p: Propuesta) => elegido.get(p.clave) ?? !enLista.has(p.ing.id);
  const anadir = props.filter(incluye);
  const orden = ordenTiendas(tiendas.data);

  function guardar() {
    let listaId: string;
    if (dest === 'nueva') {
      listaId = nuevoId();
      hacer({ op: 'lista', fila: { id: listaId, nombre: nombreNueva, dueno_id: null } });
    } else listaId = dest.id;
    // Si ya está en la lista y se compra en lo mismo, se suma; si no, se añade.
    const ya = (items.data || []).filter((x) => x.lista_id === listaId && !x.marcado);
    const filas: NuevoItem[] = [];
    for (const p of anadir) {
      const x = ya.find((y) => y.ingrediente_id === p.ing.id && y.unidad === p.unidad && y.cantidad != null && p.cantidad != null);
      if (x) hacer({ op: 'cantidad', id: x.id, cantidad: x.cantidad! + p.cantidad!, nota: [...new Set([x.nota, p.nota].filter(Boolean))].join('; ') || null });
      else filas.push(fila(p, listaId));
    }
    if (filas.length) hacer({ op: 'insertar', filas });
    recordarLista(listaId);
    aviso(`${anadir.length} ${anadir.length > 1 ? 'cosas añadidas' : 'cosa añadida'} a «${destNombre}»`);
    navegar('/compra', { reemplazar: true });
  }
  const cambiarDia = (f: string) => setDias((ds) => (ds.includes(f) ? ds.filter((x) => x !== f) : [...ds, f].sort()));
  let tienda: string | undefined;

  return (
    <>
      <div className="pantalla sin-nav">
        {cabecera}
        <main className="contenido">
          <section>
            <div className="seccion-cab"><h2>¿Qué días?</h2></div>
            <div className="selector-semana" style={{ padding: 0, margin: '-4px -8px 8px' }}>
              <button className="icono" onClick={() => navegar(`/compra/hacer?semana=${sumarDias(lunes, -7)}`, { reemplazar: true })} aria-label="Semana anterior"><Icono n="izquierda" /></button>
              <strong style={{ fontSize: 15 }}>{rangoSemana(lunes)}</strong>
              <button className="icono" onClick={() => navegar(`/compra/hacer?semana=${sumarDias(lunes, 7)}`, { reemplazar: true })} aria-label="Semana siguiente"><Icono n="chevron" /></button>
            </div>
            <div className="dias" role="group" aria-label="Días">
              {diasDe(lunes).map((f) => (
                <button key={f} onClick={() => cambiarDia(f)} aria-pressed={dias.includes(f)} aria-label={`${nombreDia(f)} ${numDia(f)}`}>
                  <span aria-hidden="true">{mayus(nombreDia(f).slice(0, 2))}</span><b aria-hidden="true">{numDia(f)}</b>
                </button>
              ))}
            </div>
            <p className="suave" style={{ margin: '10px 4px 0', fontSize: 14 }}>
              {resumen.length ? `De ${lista(resumen)}.${n('sobras') ? ' Las sobras no suman.' : ''}` : 'Esos días no hay nada que comprar.'}
            </p>
          </section>
          <section className="seccion">
            <div className="seccion-cab"><h2>¿A qué lista?</h2></div>
            <div className="chips envuelta" role="group" aria-label="Lista" style={{ marginTop: 0 }}>
              {ls.map((l) => <button key={l.id} className="chip" onClick={() => setDestino(l.id)} aria-pressed={dest !== 'nueva' && dest.id === l.id}>{l.nombre}</button>)}
              {!porNombre && <button className="chip" onClick={() => setDestino('nueva')} aria-pressed={dest === 'nueva'}><Icono n="mas" />Nueva: {nombreNueva}</button>}
            </div>
          </section>
          {props.length > 0 && (
            <section className="seccion">
              <div className="seccion-cab"><h2>Quita lo que ya tienes</h2><span className="suave num" style={{ fontSize: 14 }}>{anadir.length} de {props.length}</span></div>
              <ul className="tarjeta lista-compra">
                {props.flatMap((p) => {
                  const t = orden.tienda(p.ing.tienda_id)?.nombre || 'Otras cosas';
                  const cab = t !== tienda ? [<li key={'t' + p.clave} className="pasillo"><h3>{t}</h3></li>] : [];
                  tienda = t;
                  const si = incluye(p);
                  const cant = cantidadItem(p);
                  return [...cab, (
                    <li key={p.clave}>
                      <button className="ing gen" role="checkbox" aria-checked={si} onClick={() => setElegido((m) => new Map(m).set(p.clave, !si))}>
                        <span className="circulo"><Icono n="check" /></span>
                        <span className="texto-ing">{mayus(p.nombre)}<span className="para">{si ? p.nota : enLista.has(p.ing.id) ? 'Ya está en la lista' : 'Ya lo tienes'}</span></span>
                        {cant && <span className="cant-compra num">{cant}</span>}
                      </button>
                    </li>
                  )];
                })}
              </ul>
            </section>
          )}
        </main>
      </div>
      <div className="pie"><div>
        <button className="boton grande" onClick={guardar} disabled={!anadir.length}>{anadir.length ? `Añadir ${num(anadir.length)} a «${destNombre}»` : 'Nada que añadir'}</button>
      </div></div>
    </>
  );
}

const fila = (p: Propuesta, lista_id: string): NuevoItem => ({
  id: nuevoId(), lista_id, ingrediente_id: p.ing.id, texto: p.nombre, cantidad: p.cantidad, unidad: p.unidad, nota: p.nota,
  tienda_id: p.ing.tienda_id, pasillo_id: p.ing.tienda_id ? p.ing.pasillo_id : null,
});
