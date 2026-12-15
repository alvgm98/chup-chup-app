// Genera los iconos de la app (favicon y PWA) a partir del logo: una olla con burbujas, el «chup chup».
// Uso: npm run iconos
import fs from 'node:fs';
import sharp from 'sharp';

const NARANJA = '#c2410c';
const OLLA = '<path d="M4.5 11h15v4.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5z"/><path d="M2.5 11h19"/><circle cx="10" cy="6.5" r="1.5"/><circle cx="14.5" cy="4" r="1"/>';

// tamaño: del lado del icono; ocupa: parte del lado que llena la olla; radio: esquinas del fondo (0 = cuadrado entero)
const svg = (tamano, ocupa, radio) => {
  const s = (tamano * ocupa) / 19;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tamano} ${tamano}">
<rect width="${tamano}" height="${tamano}" rx="${radio}" fill="${NARANJA}"/>
<g transform="translate(${tamano / 2} ${tamano / 2}) scale(${s}) translate(-12 -11.5)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${OLLA}</g>
</svg>`;
};

fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/favicon.svg', svg(64, 0.7, 14));
const png = (contenido, lado, archivo) => sharp(Buffer.from(contenido)).resize(lado, lado).png().toFile('public/' + archivo);
await png(svg(512, 0.6, 112), 192, 'icono-192.png');
await png(svg(512, 0.6, 112), 512, 'icono-512.png');
// Enmascarable: fondo entero y la olla dentro de la zona segura (círculo del 80 %)
await png(svg(512, 0.5, 0), 512, 'icono-maskable-512.png');
await png(svg(512, 0.6, 0), 180, 'apple-touch-icon.png');
console.log('Iconos en public/');
