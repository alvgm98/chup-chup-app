import { useEffect, type ReactNode } from 'react';
import { coincide, Enlace, navegar, useRuta, useScrollDeRuta } from './lib/ruta';
import { useSesion } from './lib/sesion';
import { supabase } from './lib/supabase';
import { Nav, type Seccion } from './componentes/Nav';
import { Entrar } from './pantallas/Entrar';
import { Cuenta } from './pantallas/Cuenta';

type Pantalla = { seccion: Seccion | null; titulo: string; publica?: boolean; nodo: ReactNode };

// Rutas de la app. Las del recetario se ven también sin sesión.
function resolver(camino: string): Pantalla {
  if (camino === '/') return { seccion: 'hoy', titulo: 'Hoy', nodo: <EnObras titulo="Hoy" conCuenta /> };
  if (camino === '/semana') return { seccion: 'semana', titulo: 'Semana', nodo: <EnObras titulo="Semana" /> };
  if (camino === '/recetas') return { seccion: 'recetas', titulo: 'Recetario', publica: true, nodo: <EnObras titulo="Recetario" /> };
  if (coincide('/recetas/:slug', camino)) return { seccion: null, titulo: 'Receta', publica: true, nodo: <EnObras titulo="Receta" /> };
  if (camino === '/compra') return { seccion: 'compra', titulo: 'Compra', nodo: <EnObras titulo="Compra" /> };
  if (camino === '/cuenta') return { seccion: null, titulo: 'Cuenta', nodo: <Cuenta /> };
  if (camino === '/entrar') return { seccion: null, titulo: 'Entrar', publica: true, nodo: <Entrar /> };
  return { seccion: null, titulo: 'No existe', publica: true, nodo: <NoExiste /> };
}

export function App() {
  const { camino, query } = useRuta();
  const { sesion, cargando, sinAcceso } = useSesion();
  useScrollDeRuta(camino + query.toString());
  const p = resolver(camino);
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
