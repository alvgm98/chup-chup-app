import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { datos } from '../lib/consultas';
import { useSesion } from '../lib/sesion';
import { useTema, type Tema } from '../lib/tema';
import { volver } from '../lib/ruta';
import { Icono } from '../componentes/Icono';
import { useAjuste } from '../lib/ajustes';

export function Cuenta() {
  const { yo, sesion } = useSesion();
  const [tema, setTema] = useTema();
  const [avisoRelojes, setAvisoRelojes] = useAjuste('avisos-temporizadores', true);
  const qc = useQueryClient();

  const vispera = useMutation({
    mutationFn: async (valor: boolean) => datos(await supabase.from('cc_miembros').update({ aviso_vispera: valor }).eq('usuario_id', yo!.usuario_id)),
    onMutate: async (valor) => {
      const clave = ['miembros', sesion?.user.id];
      const antes = qc.getQueryData(clave);
      qc.setQueryData(clave, (xs: { usuario_id: string }[] | undefined) => xs?.map((m) => (m.usuario_id === yo!.usuario_id ? { ...m, aviso_vispera: valor } : m)));
      return { antes, clave };
    },
    onError: (_e, _v, ctx) => ctx && qc.setQueryData(ctx.clave, ctx.antes),
  });

  if (!yo) return null;
  return (
    <div className="pantalla sin-nav">
      <header className="barra">
        <button className="icono" onClick={() => volver('/')} aria-label="Volver">{<Icono n="volver" />}</button>
        <h1 className="titulo">Cuenta</h1>
      </header>
      <main className="contenido">
        <div className="perfil">
          <span className={`avatar ${yo.color} enorme`} aria-hidden="true">{yo.inicial}</span>
          <div><p className="t1">{yo.nombre}</p><p className="t2">Cuenta de Tandem</p></div>
        </div>
        <section className="seccion">
          <div className="seccion-cab"><h2>Tema</h2></div>
          <div className="segmentado" role="group" aria-label="Tema">
            {([['sistema', 'Automático'], ['claro', 'Claro'], ['oscuro', 'Oscuro']] as [Tema, string][]).map(([k, t]) => (
              <button key={k} onClick={() => setTema(k)} aria-pressed={tema === k}>{t}</button>
            ))}
          </div>
        </section>
        <section className="seccion">
          <div className="seccion-cab"><h2>Avisos en este móvil</h2></div>
          <div className="tarjeta">
            <div className="fila">
              <span className="texto"><span className="t1" style={{ display: 'block' }}>La víspera</span><span className="t2" style={{ display: 'block' }}>Por la noche, si mañana toca preparar algo el día antes</span></span>
              <button className="interruptor" role="switch" aria-checked={yo.aviso_vispera} onClick={() => vispera.mutate(!yo.aviso_vispera)} aria-label="Aviso la víspera" />
            </div>
            <div className="fila">
              <span className="texto"><span className="t1" style={{ display: 'block' }}>Temporizadores</span><span className="t2" style={{ display: 'block' }}>Suenan aunque el móvil esté bloqueado</span></span>
              <button className="interruptor" role="switch" aria-checked={avisoRelojes} onClick={() => setAvisoRelojes(!avisoRelojes)} aria-label="Avisos de los temporizadores" />
            </div>
          </div>
        </section>
        <section className="seccion">
          <div className="tarjeta"><button className="fila salir" onClick={() => supabase.auth.signOut()}>Cerrar sesión</button></div>
        </section>
      </main>
    </div>
  );
}
