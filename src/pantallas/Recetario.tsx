import { useState } from 'react';
import { Enlace } from '../lib/ruta';
import { useSesion } from '../lib/sesion';
import { normal } from '../lib/formato';
import { kcalLista, tiempoLista, tipoTexto, TIPOS, useRecetario, type Receta, type TipoPlato } from '../lib/recetas';
import { Icono } from '../componentes/Icono';
import { Miniatura, Motivo } from '../componentes/Motivo';
import { Cargando, ErrorCarga } from '../componentes/Estados';

// Cabecera común del recetario: pestañas Recetas e Ingredientes.
export function CabeceraRecetario({ activa }: { activa: 'recetas' | 'ingredientes' }) {
  const { sesion } = useSesion();
  return (
    <>
      {!sesion && (
        <header className="barra"><span className="hueco" /><Enlace className="boton texto" a="/entrar">Entrar</Enlace></header>
      )}
      <div className="cabecera" style={{ paddingTop: sesion ? 20 : 0 }}><h1>Recetario</h1></div>
      <nav className="pestanas" aria-label="Recetario">
        <Enlace a="/recetas" reemplazar aria-current={activa === 'recetas' ? 'page' : undefined}>Recetas</Enlace>
        <Enlace a="/ingredientes" reemplazar aria-current={activa === 'ingredientes' ? 'page' : undefined}>Ingredientes</Enlace>
      </nav>
    </>
  );
}

// Búsqueda y filtro se conservan al ir a una receta y volver.
const filtro = { texto: '', tipo: null as TipoPlato | null };

function filtrar(rs: Receta[], texto: string, tipo: TipoPlato | null) {
  const q = normal(texto.trim());
  return rs.filter((r) => (!tipo || r.tipos.includes(tipo))
    && (!q || normal(r.titulo).includes(q) || r.ingredientes.some((l) => normal(l.ingrediente).includes(q) || normal(l.nombre).includes(q))));
}

export function Recetario() {
  const { data, isPending, isError, refetch } = useRecetario();
  const [texto, setTexto] = useState(filtro.texto);
  const [tipo, setTipo] = useState(filtro.tipo);
  filtro.texto = texto;
  filtro.tipo = tipo;
  const rs = data ? filtrar(data, texto, tipo) : [];
  const presentes = TIPOS.filter((t) => data?.some((r) => r.tipos.includes(t)));

  return (
    <div className="pantalla">
      <CabeceraRecetario activa="recetas" />
      <main className="contenido">
        <label className="buscador" style={{ marginTop: 16 }}>
          <Icono n="buscar" /><span className="sr">Buscar</span>
          <input type="search" placeholder="Buscar por nombre o ingrediente" value={texto} onChange={(e) => setTexto(e.target.value)} autoComplete="off" enterKeyHint="search" />
        </label>
        <Enlace className="atajo" a="/nevera"><Icono n="nevera" />Con lo que tengo en la nevera<Icono n="chevron" clase="i chevron" /></Enlace>
        {presentes.length > 1 && (
          <div className="chips" role="group" aria-label="Tipo">
            <button className="chip" onClick={() => setTipo(null)} aria-pressed={!tipo}>Todas</button>
            {presentes.map((t) => <button key={t} className="chip" onClick={() => setTipo(tipo === t ? null : t)} aria-pressed={tipo === t}><Motivo tipo={t} tam={20} trazo={1.5} />{tipoTexto(t)}</button>)}
          </div>
        )}
        <div className="seccion" style={{ marginTop: 12 }}>
          {isPending ? <Cargando texto="Cargando el recetario…" />
            : isError && !data ? <ErrorCarga que="el recetario" reintentar={() => refetch()} />
            : !rs.length ? <p className="vacio-lista">{texto.trim() ? `Ninguna receta con «${texto.trim()}»${tipo ? ' en ' + tipoTexto(tipo).toLowerCase() : ''}.` : 'Ninguna receta de este tipo.'}</p>
            : (
              <div className="tarjeta lista-recetas">
                {rs.map((r) => {
                  const va = r.variantes[0];
                  return (
                    <Enlace key={r.slug} className="fila" a={`/recetas/${r.slug}`}>
                      <Miniatura r={r} />
                      <span className="texto">
                        <span className="t1" style={{ display: 'block' }}>{r.titulo}</span>
                        <span className="t2" style={{ display: 'block' }}>{tiempoLista(r, va)} · {kcalLista(r, va)}{r.variantes.length > 1 ? ` · ${r.variantes.length} formas` : ''}</span>
                      </span>
                      <Icono n="chevron" clase="i chevron" />
                    </Enlace>
                  );
                })}
              </div>
            )}
        </div>
      </main>
    </div>
  );
}
