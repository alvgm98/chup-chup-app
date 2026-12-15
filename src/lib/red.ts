import { useSyncExternalStore } from 'react';

const suscribir = (f: () => void) => {
  addEventListener('online', f);
  addEventListener('offline', f);
  return () => { removeEventListener('online', f); removeEventListener('offline', f); };
};

export const useEnLinea = () => useSyncExternalStore(suscribir, () => navigator.onLine, () => true);
