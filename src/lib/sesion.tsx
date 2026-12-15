import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { useQuery } from '@tanstack/react-query';
import { supabase, type Fila } from './supabase';
import { clienteConsultas, datos } from './consultas';

export type Miembro = Fila<'cc_miembros'> & { color: 'a' | 'c'; inicial: string };

type ValorSesion = {
  sesion: Session | null;
  cargando: boolean;
  yo: Miembro | null;
  miembros: Miembro[];
  sinAcceso: boolean; // cuenta de Tandem que no es de ningún hogar de Chup Chup
};

const Ctx = createContext<ValorSesion>({ sesion: null, cargando: true, yo: null, miembros: [], sinAcceso: false });

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSesion(data.session); setCargando(false); });
    const { data } = supabase.auth.onAuthStateChange((evento, s) => {
      setSesion(s);
      if (evento === 'SIGNED_OUT') clienteConsultas.clear();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const uid = sesion?.user.id;
  const consulta = useQuery({
    queryKey: ['miembros', uid],
    enabled: !!uid,
    queryFn: async () => datos(await supabase.from('cc_miembros').select('*').order('creado')),
  });

  // Colores fijos por persona (DESIGN.md): el primero del hogar en azul, el segundo en verde.
  const miembros: Miembro[] = (consulta.data || []).map((m, i) => ({ ...m, color: i === 0 ? 'a' : 'c', inicial: m.nombre.charAt(0).toUpperCase() }));
  const yo = miembros.find((m) => m.usuario_id === uid) || null;
  const valor: ValorSesion = {
    sesion,
    cargando: cargando || (!!uid && consulta.isPending && !consulta.data),
    yo,
    miembros,
    sinAcceso: !!uid && consulta.isSuccess && !yo,
  };
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export const useSesion = () => useContext(Ctx);
