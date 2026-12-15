import { ICONOS, type NombreIcono } from './iconos';

export function Icono({ n, clase = 'i' }: { n: NombreIcono; clase?: string }) {
  return <svg className={clase} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONOS[n] }} />;
}
