import { useEffect, useState } from 'react';

export type Tema = 'sistema' | 'claro' | 'oscuro';
const CLAVE = 'cc-tema';
const oscuroDelMovil = matchMedia('(prefers-color-scheme: dark)');

function aplicar(t: Tema) {
  const oscuro = t === 'oscuro' || (t === 'sistema' && oscuroDelMovil.matches);
  document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro';
  document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content = oscuro ? '#121214' : '#ffffff';
}

export function useTema() {
  const [tema, setTema] = useState<Tema>(() => (localStorage.getItem(CLAVE) as Tema) || 'sistema');
  useEffect(() => {
    aplicar(tema);
    localStorage.setItem(CLAVE, tema);
    if (tema !== 'sistema') return;
    const cambio = () => aplicar('sistema');
    oscuroDelMovil.addEventListener('change', cambio);
    return () => oscuroDelMovil.removeEventListener('change', cambio);
  }, [tema]);
  return [tema, setTema] as const;
}

// Para el arranque: sigue el tema del móvil aunque no esté abierta la pantalla de Cuenta.
export function seguirTemaGuardado() {
  const cambio = () => aplicar((localStorage.getItem(CLAVE) as Tema) || 'sistema');
  oscuroDelMovil.addEventListener('change', cambio);
}
