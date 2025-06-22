import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  build: {
    emptyOutDir: false,
    rollupOptions: {
      input: path.resolve(__dirname, 'src/scss/style.scss'),
      output: {
        assetFileNames: 'style.[ext]',
      },
    },
  },
});