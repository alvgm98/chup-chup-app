// Deja en src/lib/tipos-db.ts solo lo de Chup Chup (prefijo cc_) de los tipos que genera Supabase
// para el esquema public, que comparte con otras apps.
// Uso: node scripts/tipos-cc.mjs <tipos.ts | respuesta.json de generate_typescript_types>
import fs from 'node:fs';

const entrada = process.argv[2];
if (!entrada) {
  console.error('Uso: node scripts/tipos-cc.mjs <tipos.ts | respuesta.json>');
  process.exit(1);
}
let texto = fs.readFileSync(entrada, 'utf8');
if (texto.trimStart().startsWith('{')) texto = JSON.parse(texto).types;

// Cada tabla, vista, función o enum es una entrada con 6 espacios de sangría; se quitan las que no son cc_
const fuera = [];
let quitando = false;
let dentro = true; // solo en «export type Database» y «export const Constants»; las utilidades de en medio van tal cual
const lineas = texto.split('\n').filter((l) => {
  if (/^type DatabaseWithoutInternals/.test(l)) dentro = false;
  if (/^export const Constants/.test(l)) dentro = true; // los enums de Constants también se filtran
  if (!dentro) return true;
  const clave = l.match(/^ {6}(\w+):/);
  if (clave) {
    quitando = !clave[1].startsWith('cc_');
    if (quitando) fuera.push(clave[1]);
  } else if (/^ {0,4}\S/.test(l)) quitando = false;
  return !quitando;
});
const salida = lineas.join('\n');

const ajenas = [...salida.matchAll(/referencedRelation: "(\w+)"/g)].map((m) => m[1]).filter((n) => !n.startsWith('cc_'));
if (ajenas.length) throw new Error(`Relaciones con tablas ajenas: ${ajenas.join(', ')}`);

const cabecera = '// Generado con los tipos de Supabase (proyecto tandem) y filtrado a lo cc_ con scripts/tipos-cc.mjs. No lo edites a mano.\n\n';
fs.mkdirSync('src/lib', { recursive: true });
fs.writeFileSync('src/lib/tipos-db.ts', cabecera + salida);
console.log(`src/lib/tipos-db.ts: ${fuera.length} entradas de otras apps quitadas`);
