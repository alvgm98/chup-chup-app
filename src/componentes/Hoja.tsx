import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// Foco al título al abrir; Escape o el velo cierran; al cerrar, el foco vuelve a lo que la abrió.
function useModal(alCerrar: () => void) {
  const titulo = useRef<HTMLHeadingElement>(null);
  const cerrar = useRef(alCerrar);
  cerrar.current = alCerrar;
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    titulo.current?.focus();
    document.body.style.overflow = 'hidden';
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar.current(); };
    addEventListener('keydown', tecla);
    return () => {
      removeEventListener('keydown', tecla);
      document.body.style.overflow = '';
      if (antes?.isConnected) antes.focus({ preventScroll: true });
    };
  }, []);
  return titulo;
}

export function Hoja({ titulo, sub, alCerrar, children }: { titulo: ReactNode; sub?: ReactNode; alCerrar: () => void; children: ReactNode }) {
  const id = useId();
  const ref = useModal(alCerrar);
  return createPortal(
    <>
      <div className="velo" onClick={alCerrar} />
      <section className="hoja" role="dialog" aria-modal="true" aria-labelledby={id}>
        <span className="asa" aria-hidden="true" />
        <h2 id={id} tabIndex={-1} ref={ref}>{titulo}</h2>
        {sub && <p className="hoja-sub">{sub}</p>}
        {children}
      </section>
    </>,
    document.body,
  );
}

export function Dialogo({ titulo, texto, no, si, alNo, alSi }: { titulo: string; texto: string; no: string; si: string; alNo: () => void; alSi: () => void }) {
  const id = useId();
  const ref = useModal(alNo);
  return createPortal(
    <>
      <div className="velo" onClick={alNo} />
      <section className="dialogo" role="alertdialog" aria-modal="true" aria-labelledby={id} aria-describedby={id + 'p'}>
        <h2 id={id} tabIndex={-1} ref={ref}>{titulo}</h2>
        <p id={id + 'p'}>{texto}</p>
        <div className="acciones-hoja">
          <span className="hueco" />
          <button className="boton texto" onClick={alNo}>{no}</button>
          <button className="boton texto peligro" onClick={alSi}>{si}</button>
        </div>
      </section>
    </>,
    document.body,
  );
}
