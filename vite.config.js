import { defineConfig } from 'vite'
import path from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      name: 'Ui Elements',
      fileName: (format) => `index.${format}.js`,
    },
    cssCodeSplit: false, // объединяет всё в один CSS
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          // Переименовываем итоговый CSS
          if (assetInfo.name?.endsWith('.css')) {
            return 'style.css';
          }
          return '[name][extname]';
        },
      },
    },
  },
  css: {
    preprocessorOptions: {
      scss: {},
    },
  },
})