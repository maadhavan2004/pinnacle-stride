import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  envDir: path.resolve(__dirname, '../..'),
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  server: {
    port: 3000,
  },
  preview: {
    port: 3000,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@ps/ui': path.resolve(__dirname, '../../packages/ui/src/index.ts'),
      '@ps/schemas': path.resolve(__dirname, '../../packages/schemas/src/index.ts'),
      '@ps/content': path.resolve(__dirname, '../../packages/content/src/index.ts'),
    },
  },
});
