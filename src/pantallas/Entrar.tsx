import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { Enlace } from '../lib/ruta';
import { Icono } from '../componentes/Icono';
import { useEnLinea } from '../lib/red';

// Sin registro: se entra con las cuentas de Tandem que ya existen.
function mensajeDeError(e: { message: string; status?: number; code?: string }, enLinea: boolean) {
  if (!enLinea || /fetch|network/i.test(e.message)) return 'Sin conexión. Prueba otra vez cuando tengas cobertura.';
  if (e.code === 'invalid_credentials' || /invalid login credentials/i.test(e.message)) return 'El correo o la contraseña no son correctos.';
  if (e.status === 429 || /rate limit|too many/i.test(e.message)) return 'Demasiados intentos. Espera un minuto y vuelve a probar.';
  if (/email not confirmed/i.test(e.message)) return 'Esta cuenta aún no está confirmada en Tandem.';
  return 'No se ha podido entrar. Vuelve a probar.';
}

export function Entrar() {
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [ver, setVer] = useState(false);
  const [error, setError] = useState('');
  const [entrando, setEntrando] = useState(false);
  const enLinea = useEnLinea();

  async function entrar(e: FormEvent) {
    e.preventDefault();
    if (!correo.trim() || !clave) {
      setError(!correo.trim() ? 'Escribe tu correo.' : 'Escribe tu contraseña.');
      document.getElementById(!correo.trim() ? 'entrar-correo' : 'entrar-clave')?.focus();
      return;
    }
    setEntrando(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
    setEntrando(false);
    if (error) setError(mensajeDeError(error, navigator.onLine));
  }

  return (
    <div className="entrar">
      <div className="marca-app">
        <span className="logo" aria-hidden="true"><Icono n="olla" /></span>
        <h1>Chup Chup</h1>
        <p>Entra con tu cuenta de Tandem.</p>
      </div>
      {!enLinea && <p className="sin-red" style={{ justifyContent: 'center' }}><Icono n="nubeNo" />Sin conexión: el recetario guardado sigue disponible.</p>}
      <form className="formulario" onSubmit={entrar} noValidate>
        <label className="campo"><span>Correo</span>
          <input type="email" id="entrar-correo" autoComplete="username" inputMode="email" autoCapitalize="off" value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </label>
        <label className="campo"><span>Contraseña</span>
          <span className="con-boton">
            <input type={ver ? 'text' : 'password'} id="entrar-clave" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} />
            <button type="button" className="icono" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar la contraseña' : 'Mostrar la contraseña'}><Icono n="ojo" /></button>
          </span>
        </label>
        <p className="error" role="alert">{error}</p>
        <button className="boton grande" type="submit" disabled={entrando}>{entrando ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <Enlace className="boton texto" a="/recetas">Ver el recetario sin entrar</Enlace>
    </div>
  );
}
