import { useState } from 'react';
import { Enlace, navegar, volver } from '../lib/ruta';
import { useSesion } from '../lib/sesion';
import { mayus, normal, num } from '../lib/formato';
import { dondeSeCompra, FUENTES, nombreUnidad, slugIng, useCatalogo } from '../lib/catalogo';
import { useRecetario } from '../lib/recetas';
import { Icono } from '../componentes/Icono';
import { Cargando, ErrorCarga } from '../componentes/Estados';
import { CabeceraRecetario } from './Recetario';

const filtro = { texto: '' };
export const urlNuevoIngrediente = (nombre = '', vuelta?: string) =>
  '/ingredientes/nuevo' + (nombre || vuelta ? '?' + new URLSearchParams({ ...(nombre ? { nombre } : {}), ...(vuelta ? { volver: vuelta } : {}) }) : '');

export function Ingredientes() {
  const { sesion } = useSesion();
  const { data, isPending, isError, refetch } = useCatalogo();
  const [texto, setTexto] = useState(filtro.texto);
  filtro.texto = texto;
  const q = normal(texto.trim());
  const is = (data || []).filter((i) => !q || normal(i.nombre).includes(q) || (i.plural && normal(i.plural).includes(q)));

  return (
    <div className="pantalla">
      <CabeceraRecetario activa="ingredientes" />
      <main className="contenido">
        <label className="buscador" style={{ marginTop: 16 }}>
          <Icono n="buscar" /><span className="sr">Buscar ingrediente</span>
          <input type="search" placeholder="Buscar ingrediente" value={texto} onChange={(e) => setTexto(e.target.value)} autoComplete="off" enterKeyHint="search" />
        </label>
        <div className="seccion" style={{ marginTop: 20 }}>
          {isPending ? <Cargando texto="Cargando los ingredientes…" />
            : isError && !data ? <ErrorCarga que="los ingredientes" reintentar={() => refetch()} />
            : !is.length ? (
              <div className="vacio-lista">
                <p>Ningún ingrediente con «{texto.trim()}».</p>
                {sesion && <Enlace className="boton tonal" style={{ marginTop: 14 }} a={urlNuevoIngrediente(texto.trim())}><Icono n="mas" />Dar de alta «{texto.trim()}»</Enlace>}
              </div>
            ) : (
              <>
                <div className="seccion-cab"><h2>{is.length} {is.length > 1 ? 'ingredientes' : 'ingrediente'}</h2><span className="suave" style={{ fontSize: 14 }}>kcal por 100 g</span></div>
                <div className="tarjeta">
                  {is.map((i) => (
                    <Enlace key={i.id} className="fila" a={`/ingredientes/${slugIng(i.nombre)}`}>
                      <span className="texto"><span className="t1" style={{ display: 'block' }}>{mayus(i.nombre)}</span><span className="t2" style={{ display: 'block' }}>{dondeSeCompra(i)}</span></span>
                      <span className="final num">{num(i.kcal)}</span><Icono n="chevron" clase="i chevron" />
                    </Enlace>
                  ))}
                </div>
              </>
            )}
        </div>
      </main>
      {sesion && <Enlace className="fab" a={urlNuevoIngrediente()}><Icono n="mas" />Nuevo ingrediente</Enlace>}
    </div>
  );
}

export function Ingrediente({ slug }: { slug: string }) {
  const { sesion } = useSesion();
  const { data, isPending, isError, refetch } = useCatalogo();
  const recetario = useRecetario();
  const i = data?.find((x) => slugIng(x.nombre) === slug);
  const atras = (
    <button className="icono" onClick={() => volver('/ingredientes')} aria-label="Volver a los ingredientes"><Icono n="volver" /></button>
  );
  if (!i) {
    return (
      <div className="pantalla sin-nav">
        <header className="barra">{atras}</header>
        {isPending ? <Cargando /> : isError ? <ErrorCarga que="el ingrediente" reintentar={() => refetch()} />
          : <div className="cabecera"><h1>No está en el catálogo</h1><p>Puede que haya cambiado de nombre.</p></div>}
      </div>
    );
  }
  const usos = (recetario.data || []).filter((r) => r.ingredientes.some((l) => l.ingrediente === i.nombre || l.opciones?.some((o) => o.ingrediente === i.nombre)));
  const editar = `/ingredientes/${slug}/editar`;
  return (
    <div className="pantalla sin-nav">
      <header className="barra">
        {atras}
        <h1 className="titulo">{mayus(i.nombre)}</h1>
        {sesion && <Enlace className="icono" a={editar} aria-label="Retocar el ingrediente"><Icono n="lapiz" /></Enlace>}
      </header>
      <main className="contenido">
        <div className="tarjeta nutri" style={{ marginTop: 4 }}>
          <div className="nutri-cab"><h2>Por 100 g</h2><span>aproximado</span></div>
          <ul>
            <li><strong>{num(i.kcal)}</strong><span>kcal</span></li>
            <li><strong>{num(i.proteinas, 1)} g</strong><span>proteínas</span></li>
            <li><strong>{num(i.hidratos, 1)} g</strong><span>hidratos</span></li>
            <li><strong>{num(i.grasas, 1)} g</strong><span>grasas</span></li>
          </ul>
          <p className="porcion">Fuente: {FUENTES[i.fuente] || i.fuente}</p>
        </div>
        <section className="seccion">
          <div className="seccion-cab"><h2>Dónde se compra</h2></div>
          <div className="tarjeta">
            {(() => {
              const dentro = <span className="texto"><span className="t1" style={{ display: 'block' }}>{i.tienda?.nombre || 'Sin tienda'}</span><span className="t2" style={{ display: 'block' }}>{i.pasillo?.nombre || (i.se_compra ? 'Sin pasillo' : 'No se compra')}</span></span>;
              return sesion ? <Enlace className="fila" a={editar}>{dentro}<Icono n="chevron" clase="i chevron" /></Enlace> : <div className="fila">{dentro}</div>;
            })()}
          </div>
        </section>
        {i.cc_equivalencias.length > 0 && (
          <section className="seccion">
            <div className="seccion-cab"><h2>Equivalencias</h2></div>
            <div className="tarjeta">
              {i.cc_equivalencias.map((e) => <div key={e.unidad} className="fila"><span className="texto">1 {nombreUnidad(e.unidad)}</span><span className="final num">≈ {num(e.gramos, 1)} g</span></div>)}
            </div>
          </section>
        )}
        <section className="seccion">
          <div className="seccion-cab"><h2>En recetas</h2><span className="suave num" style={{ fontSize: 14 }}>{usos.length}</span></div>
          {usos.length ? (
            <div className="tarjeta">
              {usos.map((r) => <button key={r.slug} className="fila" onClick={() => navegar(`/recetas/${r.slug}`)}><span className="texto t1">{r.titulo}</span><Icono n="chevron" clase="i chevron" /></button>)}
            </div>
          ) : <p className="suave" style={{ padding: '0 4px' }}>Todavía no sale en ninguna receta.</p>}
        </section>
        {i.basico && <p className="nota-ejemplo">Se da por hecho: no cuenta al buscar por lo que hay en la nevera ni entra en la lista de la compra.</p>}
      </main>
    </div>
  );
}
