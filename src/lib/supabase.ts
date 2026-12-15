import { createClient } from '@supabase/supabase-js';
import type { Database } from './tipos-db';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const clave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
if (!url || !clave) throw new Error('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY (mira .env.example).');

// Proyecto compartido «tandem»: la app solo toca lo que lleva el prefijo cc_.
export const supabase = createClient<Database>(url, clave, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'cc-auth' },
});

export type Tablas = Database['public']['Tables'];
export type Vistas = Database['public']['Views'];
export type Fila<T extends keyof Tablas> = Tablas[T]['Row'];
