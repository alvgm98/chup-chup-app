import { useEffect, useState } from 'react';

// Ajustes de este móvil (no se comparten): se guardan en localStorage.
export function leerAjuste<T>(clave: string, porDefecto: T): T {
  try {
    const v = localStorage.getItem('cc-' + clave);
    return v == null ? porDefecto : (JSON.parse(v) as T);
  } catch {
    return porDefecto;
  }
}

export function useAjuste<T>(clave: string, porDefecto: T) {
  const [valor, setValor] = useState<T>(() => leerAjuste(clave, porDefecto));
  useEffect(() => { localStorage.setItem('cc-' + clave, JSON.stringify(valor)); }, [clave, valor]);
  return [valor, setValor] as const;
}
