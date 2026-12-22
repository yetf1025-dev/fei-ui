import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'node:path';

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: {
        'fei-ui': path.resolve(__dirname, 'src/index.ts'),
        resolver: path.resolve(__dirname, 'src/resolver.ts'),
      },
      formats: ['es', 'cjs'],
      fileName: (fmt, entryName) => (fmt === 'es' ? `${entryName}.js` : `${entryName}.cjs`),
      cssFileName: 'fei-ui',
    },
    cssCodeSplit: false,
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      external: ['vue'],
      output: {
        globals: {
          vue: 'Vue',
        },
        exports: 'named',
      },
    },
  },
});
