import { useEffect, type ReactNode } from 'react';
import { coincide, Enlace, navegar, useRuta, useScrollDeRuta } from './lib/ruta';
import { useSesion } from './lib/sesion';
import { supabase } from './lib/supabase';
import { Nav, type Seccion } from './componentes/Nav';
import { Entrar } from './pantallas/Entrar';
import { Cuenta } from './pantallas/Cuenta';
import { Recetario } from './pantallas/Recetario';
import { Receta } from './pantallas/Receta';
import { Cocina } from './pantallas/Cocina';
import { Nevera } from './pantallas/Nevera';
import { Ingredientes, Ingrediente } from './pantallas/Ingredientes';
import { EditarIngrediente } from './pantallas/EditarIngrediente';
import { Retocar } from './pantallas/Retocar';
import { Hoy } from './pantallas/Hoy';
import { Semana, Sobras } from './pantallas/Semana';
import { Anadir } from './pantallas/Anadir';
import { Compra, HacerLista } from './pantallas/Compra';
import { useAvisosHogar } from './lib/cuadrante';
import { RelojGlobal } from './componentes/Relojes';
import { useAviso } from './componentes/Avisos';
import { vigilarRelojes } from './lib/relojes';

type Pantalla = { seccion: Seccion | null; titulo: string; publica?: boolean; cocina?: boolean; nodo: ReactNode };

// Rutas de la app. Las del recetario se ven también sin sesión.
function resolver(camino: string, query: URLSearchParams): Pantalla {
  let m: Record<string, string> | null;
  if (camino === '/') return { seccion: 'hoy', titulo: 'Hoy', nodo: <Hoy /> };
  if (camino === '/semana') return { seccion: 'semana', titulo: 'Semana', nodo: <Semana query={query} /> };
  if (camino === '/recetas') return { seccion: 'recetas', titulo: 'Recetario', publica: true, nodo: <Recetario /> };
  if (camino === '/ingredientes') return { seccion: 'recetas', titulo: 'Ingredientes', publica: true, nodo: <Ingredientes /> };
  if (camino === '/ingredientes/nuevo') return { seccion: null, titulo: 'Nuevo ingrediente', nodo: <EditarIngrediente key={query.toString()} query={query} /> };
  if ((m = coincide('/ingredientes/:slug', camino))) return { seccion: null, titulo: 'Ingrediente', publica: true, nodo: <Ingrediente key={m.slug} slug={m.slug} /> };
  if ((m = coincide('/ingredientes/:slug/editar', camino))) return { seccion: null, titulo: 'Retocar ingrediente', nodo: <EditarIngrediente key={m.slug} slug={m.slug} query={query} /> };
  if (camino === '/nevera') return { seccion: null, titulo: 'Con lo que tengo', publica: true, nodo: <Nevera /> };
  if ((m = coincide('/recetas/:slug', camino))) return { seccion: null, titulo: 'Receta', publica: true, nodo: <Receta key={m.slug} slug={m.slug} /> };
  if ((m = coincide('/recetas/:slug/cocinar', camino))) return { seccion: null, titulo: 'Cocinando', publica: true, cocina: true, nodo: <Cocina key={m.slug} slug={m.slug} query={query} /> };
  if ((m = coincide('/recetas/:slug/retocar', camino))) return { seccion: null, titulo: 'Retocar', nodo: <Retocar key={m.slug} slug={m.slug} /> };
  if (camino === '/anadir') return { seccion: null, titulo: 'Añadir', nodo: <Anadir key={query.toString()} query={query} /> };
  if (camino === '/sobras') return { seccion: null, titulo: 'Colocar sobras', nodo: <Sobras /> };
  if (camino === '/comido') return { seccion: 'hoy', titulo: 'Lo comido', nodo: <EnObras titulo="Lo comido" /> };
  if (camino === '/compra') return { seccion: 'compra', titulo: 'Compra', nodo: <Compra /> };
  if (camino === '/compra/hacer') return { seccion: null, titulo: 'Hacer la lista', nodo: <HacerLista key={query.toString()} query={query} /> };
  if (camino === '/cuenta') return { seccion: null, titulo: 'Cuenta', nodo: <Cuenta /> };
  if (camino === '/entrar') return { seccion: null, titulo: 'Entrar', publica: true, nodo: <Entrar /> };
  return { seccion: null, titulo: 'No existe', publica: true, nodo: <NoExiste /> };
}

export function App() {
  const { camino, query } = useRuta();
  const { sesion, cargando, sinAcceso } = useSesion();
  useScrollDeRuta(camino + query.toString());
  const p = resolver(camino, query);
  const aviso = useAviso();
  useAvisosHogar();
  useEffect(() => vigilarRelojes((x) => aviso(`Listo: ${x.que.replace(/^Paso \d+: /, '')}`)), [aviso]);
  const titulo = !sesion && !cargando && !p.publica ? 'Entrar' : p.titulo;
  useEffect(() => { document.title = 'Chup Chup · ' + titulo; }, [titulo]);

  if (cargando) return null;
  if (sesion && camino === '/entrar') return <Redirigir a="/" />;
  if (!sesion && !p.publica) return <Entrar />;
  if (sinAcceso) return <SinAcceso />;
  return (
    <>
      {p.nodo}
      {sesion && p.seccion && <Nav activa={p.seccion} />}
      {!p.cocina && <RelojGlobal />}
    </>
  );
}

function Redirigir({ a }: { a: string }) {
  useEffect(() => navegar(a, { reemplazar: true }), [a]);
  return null;
}

function EnObras({ titulo, conCuenta }: { titulo: string; conCuenta?: boolean }) {
  const { yo } = useSesion();
  return (
    <div className="pantalla">
      <header className="barra">
        <span className="hueco" />
        {conCuenta && yo && <Enlace className="icono" a="/cuenta" aria-label="Cuenta"><span className={`avatar ${yo.color} grande`} aria-hidden="true">{yo.inicial}</span></Enlace>}
      </header>
      <div className="cabecera"><h1>{titulo}</h1><p>Esta parte llega en el siguiente bloque.</p></div>
    </div>
  );
}

function SinAcceso() {
  return (
    <div className="entrar">
      <div className="marca-app"><h1>Sin acceso</h1><p>Esta cuenta de Tandem no está en ningún hogar de Chup Chup.</p></div>
      <button className="boton grande" onClick={() => supabase.auth.signOut()}>Entrar con otra cuenta</button>
      <Enlace className="boton texto" a="/recetas">Ver el recetario</Enlace>
    </div>
  );
}

function NoExiste() {
  return (
    <div className="pantalla sin-nav">
      <div className="cabecera" style={{ paddingTop: 72 }}><h1>Aquí no hay nada</h1><p>Puede que el enlace esté mal escrito.</p></div>
      <div className="contenido"><Enlace className="boton tonal" a="/">Ir a Hoy</Enlace></div>
    </div>
  );
}
