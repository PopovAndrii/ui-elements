import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import path from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      name: 'UiElements',
      fileName: (format) => `index.${format}.js`,
      formats: ['es', 'cjs', 'umd'],
    },
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        assetFileNames: 'style.[ext]',
      },
    },
  },
  plugins: [dts()],
});