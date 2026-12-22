import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'node:path';

export default defineConfig({
  base: './',
  plugins: [vue()],
  resolve: {
    alias: {
      'fei-ui': path.resolve(__dirname, 'src/index.ts'),
    },
  },
  build: {
    outDir: 'dist-docs',
    emptyOutDir: true,
  },
  server: {
    host: '127.0.0.1',
    port: 4180,
  },
});
