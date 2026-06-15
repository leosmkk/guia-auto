import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';
import { defineConfig } from 'vite';

// Remote de Catálogo de Peças: expõe o módulo ./CatalogoApp para o shell.
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'remote_catalogo',
      filename: 'remoteEntry.js',
      exposes: { './CatalogoApp': './src/CatalogoApp.tsx' },
      shared: ['react', 'react-dom'],
    }),
  ],
  build: { target: 'esnext', minify: false, cssCodeSplit: false },
});
