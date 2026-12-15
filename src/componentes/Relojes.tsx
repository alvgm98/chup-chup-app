import { useState } from 'react';
import { navegar } from '../lib/ruta';
import { mayus, minus, reloj } from '../lib/formato';
import {
  claveReloj, pausarReloj, quedaReloj, quitarReloj, reiniciarReloj, seguirReloj, sumarMinuto, useAhora, useRelojes, type Reloj,
} from '../lib/relojes';
import { urlCocina } from '../pantallas/Receta';
import { Icono } from './Icono';
import { Hoja } from './Hoja';

const corto = (titulo: string) => mayus(minus(titulo.split(/ (?:con|al|de) /)[0]));

// Los temporizadores en marcha, arriba del modo cocina. Los de otra receta llevan su nombre delante.
export function RelojesActivos({ slug }: { slug: string }) {
  const rs = useRelojes();
  const ahora = useAhora(rs.some((x) => x.corriendo));
  const [abierto, setAbierto] = useState<string | null>(null);
  const x = rs.find((y) => claveReloj(y) === abierto);
  return (
    <>
      <div className="relojes">
        {rs.map((x) => {
          const k = claveReloj(x);
          const q = quedaReloj(x, ahora);
          const listo = q <= 0;
          return (
            <div key={k} className={'reloj-activo' + (listo ? ' listo' : '')} role="timer">
              <button className="que" onClick={() => setAbierto(k)} aria-haspopup="dialog">{(x.slug !== slug ? corto(x.titulo) + ' · ' : '') + x.que}</button>
              <strong>{listo ? '¡Listo!' : reloj(q)}</strong>
              <button className="accion" onClick={() => (listo ? quitarReloj(k) : x.corriendo ? pausarReloj(k) : seguirReloj(k))} aria-label={listo ? 'Quitar' : x.corriendo ? 'Pausar' : 'Seguir'}>
                <Icono n={listo ? 'cerrar' : x.corriendo ? 'pausa' : 'play'} />
              </button>
            </div>
          );
        })}
      </div>
      {x && <HojaReloj x={x} alCerrar={() => setAbierto(null)} />}
    </>
  );
}

export function HojaReloj({ x, alCerrar }: { x: Reloj; alCerrar: () => void }) {
  const ahora = useAhora(x.corriendo);
  const q = quedaReloj(x, ahora);
  const k = claveReloj(x);
  return (
    <Hoja titulo={x.que} sub={x.titulo} alCerrar={alCerrar}>
      <p className="reloj-grande num" role="timer">{q <= 0 ? '¡Listo!' : reloj(q)}</p>
      <div className="acciones-hoja">
        <button className="boton tonal" onClick={() => sumarMinuto(k)}>+1 min</button>
        <button className="boton texto" onClick={() => reiniciarReloj(k)}>Reiniciar</button>
        <span className="hueco" />
        <button className="boton texto peligro" onClick={() => { quitarReloj(k); alCerrar(); }}>Quitar</button>
      </div>
    </Hoja>
  );
}

// Fuera del modo cocina: el temporizador que antes acaba, encima de la navegación. Tocarlo te lleva a su paso.
export function RelojGlobal() {
  const rs = useRelojes();
  const ahora = useAhora(rs.some((x) => x.corriendo));
  if (!rs.length) return null;
  const x = [...rs].sort((a, b) => quedaReloj(a, ahora) - quedaReloj(b, ahora))[0];
  const q = quedaReloj(x, ahora);
  const mas = rs.length - 1;
  return (
    <button className="reloj-global" id="reloj-global" onClick={() => navegar(urlCocina(x.slug, x.variante, x.raciones, x.n - 1))} aria-label="Ir al paso del temporizador">
      <Icono n="reloj" />
      <span className="texto"><span className="t1">{x.que}</span><span className="t2">{x.titulo}{mas ? ` · y ${mas} más` : ''}</span></span>
      <strong role="timer">{q <= 0 ? '¡Listo!' : reloj(q)}</strong>
    </button>
  );
}
