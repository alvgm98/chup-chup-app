import { useEnLinea } from '../lib/red';

// Lo que se ve mientras llega algo por primera vez (luego sale de la caché del móvil al instante).
export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return <p className="vacio-lista" role="status" aria-live="polite">{texto}</p>;
}

export function ErrorCarga({ que, reintentar }: { que: string; reintentar: () => void }) {
  const enLinea = useEnLinea();
  return (
    <div className="vacio-lista" role="alert">
      <p>{enLinea ? `No se ha podido cargar ${que}.` : `Sin conexión: ${que} se podrá ver cuando vuelva la cobertura.`}</p>
      <button className="boton tonal" style={{ marginTop: 16 }} onClick={reintentar}>Reintentar</button>
    </div>
  );
}
