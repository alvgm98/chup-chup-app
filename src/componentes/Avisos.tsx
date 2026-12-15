import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

// Aviso con «Deshacer» (snackbar): sustituye a las confirmaciones. Ver DESIGN.md.
type Aviso = { id: number; texto: string; deshacer?: () => void };
type Mostrar = (texto: string, deshacer?: () => void) => void;
const Ctx = createContext<Mostrar>(() => {});
export const useAviso = () => useContext(Ctx);

// Lo flotante se apila de abajo arriba: navegación o pie, temporizador, botón flotante y aviso.
export function colocarFlotantes(aviso?: HTMLElement | null) {
  const base = document.querySelector<HTMLElement>('#app .nav, #app .pie, #app .mandos');
  let abajo = base ? base.offsetHeight + 4 : 16;
  const reloj = document.getElementById('reloj-global');
  if (reloj) { reloj.style.bottom = abajo + 'px'; abajo += reloj.offsetHeight + 8; }
  const fab = document.querySelector<HTMLElement>('#app .fab');
  if (fab) { fab.style.bottom = abajo + 'px'; abajo += fab.offsetHeight + 8; }
  if (aviso) aviso.style.bottom = abajo + 'px';
  document.body.classList.toggle('con-reloj', !!reloj);
}

export function ProveedorAvisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const temporizador = useRef<number>(undefined);

  const mostrar = useCallback<Mostrar>((texto, deshacer) => {
    setAviso({ id: Date.now(), texto, deshacer });
    clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setAviso(null), deshacer ? 6000 : 3500);
  }, []);

  useLayoutEffect(() => { colocarFlotantes(ref.current); });
  useEffect(() => {
    const f = () => colocarFlotantes(ref.current);
    addEventListener('resize', f);
    // La pantalla de debajo cambia (navegación, pie): se recoloca.
    const obs = new MutationObserver(f);
    obs.observe(document.getElementById('app')!, { childList: true, subtree: true });
    return () => { removeEventListener('resize', f); obs.disconnect(); };
  }, []);

  return (
    <Ctx.Provider value={mostrar}>
      {children}
      <div className="aviso-flota" role="status" ref={ref} hidden={!aviso}>
        {aviso && <p>{aviso.texto}</p>}
        {aviso?.deshacer && (
          <button onClick={() => { aviso.deshacer!(); setAviso(null); }}>Deshacer</button>
        )}
      </div>
    </Ctx.Provider>
  );
}
