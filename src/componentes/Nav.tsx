import { Enlace } from '../lib/ruta';
import { Icono } from './Icono';
import type { NombreIcono } from './iconos';

export type Seccion = 'hoy' | 'semana' | 'recetas' | 'compra';
const SECCIONES: [Seccion, string, string][] = [['hoy', 'Hoy', '/'], ['semana', 'Semana', '/semana'], ['recetas', 'Recetario', '/recetas'], ['compra', 'Compra', '/compra']];

export function Nav({ activa }: { activa: Seccion | null }) {
  return (
    <nav className="nav" aria-label="Secciones">
      <ul>
        {SECCIONES.map(([id, texto, a]) => (
          <li key={id}>
            <Enlace a={a} aria-current={activa === id ? 'page' : undefined}>
              <span className="pildora"><Icono n={id as NombreIcono} /></span>
              {texto}
            </Enlace>
          </li>
        ))}
      </ul>
    </nav>
  );
}
