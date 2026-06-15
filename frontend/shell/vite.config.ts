import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';
import { defineConfig } from 'vite';

// Shell (host): consome os dois remotes via Module Federation.
// As URLs dos remotes vêm de env (em produção apontam para os domínios publicados).
const catalogoUrl = process.env.VITE_REMOTE_CATALOGO ?? 'http://localhost:5001/assets/remoteEntry.js';
const pedidosUrl = process.env.VITE_REMOTE_PEDIDOS ?? 'http://localhost:5002/assets/remoteEntry.js';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'shell',
      remotes: {
        remote_catalogo: catalogoUrl,
        remote_pedidos: pedidosUrl,
      },
      shared: ['react', 'react-dom'],
    }),
  ],
  build: { target: 'esnext', minify: false, cssCodeSplit: false },
});
