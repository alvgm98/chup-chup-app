import { QueryClient } from '@tanstack/react-query';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { del, get, set } from 'idb-keyval';

const SEMANA = 1000 * 60 * 60 * 24 * 7;

// Lo leído se guarda en el móvil (IndexedDB) para abrir la app sin cobertura;
// lo que se cambia sin red se queda en cola y se envía al volver.
export const clienteConsultas = new QueryClient({
  defaultOptions: {
    queries: { gcTime: SEMANA, staleTime: 60_000, networkMode: 'offlineFirst', retry: 2 },
    // Solo se reintenta si falló la conexión: un error de la base de datos no se arregla repitiendo.
    mutations: { networkMode: 'offlineFirst', retry: (n, e) => n < 3 && /fetch|network|load failed/i.test(e.message) },
  },
});

export const persistente = createAsyncStoragePersister({
  storage: { getItem: (k) => get(k), setItem: (k, v) => set(k, v), removeItem: (k) => del(k) },
  key: 'cc-cache',
  throttleTime: 1000,
});

export const opcionesPersistencia = { persister: persistente, maxAge: SEMANA, buster: 'v1' };

// Lanza el error de Supabase como excepción para que TanStack Query lo trate como tal.
export function datos<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data;
}
