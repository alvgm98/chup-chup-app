import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// Foco al título al abrir; Escape o el velo cierran; al cerrar, el foco vuelve a lo que la abrió.
// Con Tab el foco no sale de la hoja. Si hay una encima de otra, solo atiende el teclado la de arriba.
const abiertas: HTMLElement[] = [];
const ENFOCABLES = 'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])';

function useModal(alCerrar: () => void) {
  const titulo = useRef<HTMLHeadingElement>(null);
  const cerrar = useRef(alCerrar);
  cerrar.current = alCerrar;
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const caja = titulo.current?.closest<HTMLElement>('[aria-modal]') ?? null;
    if (caja) abiertas.push(caja);
    titulo.current?.focus();
    document.body.style.overflow = 'hidden';
    const tecla = (e: KeyboardEvent) => {
      if (caja && abiertas[abiertas.length - 1] !== caja) return;
      if (e.key === 'Escape') return cerrar.current();
      if (e.key !== 'Tab' || !caja) return;
      const xs = [...caja.querySelectorAll<HTMLElement>(ENFOCABLES)].filter((x) => x.getClientRects().length > 0);
      const ahora = document.activeElement;
      if (!xs.length) return e.preventDefault();
      if (e.shiftKey && (ahora === xs[0] || ahora === titulo.current || !caja.contains(ahora))) { e.preventDefault(); xs[xs.length - 1].focus(); }
      else if (!e.shiftKey && (ahora === xs[xs.length - 1] || !caja.contains(ahora))) { e.preventDefault(); xs[0].focus(); }
    };
    addEventListener('keydown', tecla);
    return () => {
      removeEventListener('keydown', tecla);
      if (caja) abiertas.splice(abiertas.indexOf(caja), 1);
      if (!abiertas.length) document.body.style.overflow = '';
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
