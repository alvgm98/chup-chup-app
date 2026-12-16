import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// En desarrollo, las funciones de api/ (las de Vercel) se sirven desde el propio Vite.
const apiEnDesarrollo: Plugin = {
  name: 'api-en-desarrollo',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const m = req.url?.match(/^\/api\/(\w+)/);
      if (!m) return next();
      try {
        const mod = await server.ssrLoadModule(`/api/${m[1]}.ts`);
        const r: Response = await mod.GET(new Request('http://localhost' + req.url));
        res.statusCode = r.status;
        r.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(Buffer.from(await r.arrayBuffer()));
      } catch (e) {
        res.statusCode = 500;
        res.end(String(e));
      }
    });
  },
};

export default defineConfig({
  plugins: [
    react(),
    apiEnDesarrollo,
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Chup Chup',
        short_name: 'Chup Chup',
        description: 'Recetas, cuadrante de comidas y lista de la compra',
        lang: 'es-ES',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [
          { src: '/icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icono-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // La app entera se guarda para abrirla sin cobertura; los datos van aparte, en la caché de consultas.
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        // Avisos por Web Push (temporizadores con el móvil bloqueado y la víspera).
        importScripts: ['sw-avisos.js'],
        // Las fotos de las recetas, en cuanto se ven una vez, también sin cobertura.
        runtimeCaching: [{
          urlPattern: /\/storage\/v1\/object\/public\/cc_fotos\//,
          handler: 'CacheFirst',
          options: { cacheName: 'cc-fotos', expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 180 }, cacheableResponse: { statuses: [0, 200] } },
        }],
      },
    }),
  ],
});
