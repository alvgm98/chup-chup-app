import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { clienteConsultas, opcionesPersistencia } from './lib/consultas';
import { ProveedorSesion } from './lib/sesion';
import { seguirTemaGuardado } from './lib/tema';
import { ProveedorAvisos } from './componentes/Avisos';
import { App } from './App';
import './estilos/app.css';

seguirTemaGuardado();

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <PersistQueryClientProvider
      client={clienteConsultas}
      persistOptions={opcionesPersistencia}
      // Lo que se cambió sin red y quedó en cola, se envía al arrancar.
      onSuccess={() => clienteConsultas.resumePausedMutations()}
    >
      <ProveedorSesion>
        <ProveedorAvisos>
          <App />
        </ProveedorAvisos>
      </ProveedorSesion>
    </PersistQueryClientProvider>
  </StrictMode>,
);
