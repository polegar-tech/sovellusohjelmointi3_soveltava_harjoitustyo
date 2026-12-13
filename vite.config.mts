import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig(({ command }) => ({
  root: here('./src/client'),
  plugins: [react()],
  define: command === 'build' ? { 'process.env.NODE_ENV': JSON.stringify('production') } : {},
  server: { port: 5173, proxy: { '/api': 'http://localhost:4000' } },
  build: {
    outDir: here('./wp-plugin/kumiankka-contact/assets'),
    emptyOutDir: true,
    lib: {
      entry: here('./src/client/embed.tsx'),
      name: 'KumiankkaContact',
      formats: ['iife'],
      fileName: () => 'kumiankka-contact.js',
      cssFileName: 'kumiankka-contact',
    },
  },
}));