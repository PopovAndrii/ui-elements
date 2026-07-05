import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  build: {
    emptyOutDir: false,
    rollupOptions: {
      input: {
        style: path.resolve(__dirname, 'src/scss/style.scss'),
        base: path.resolve(__dirname, 'src/scss/base.scss'),
        'theme-light': path.resolve(__dirname, 'src/scss/theme-light.scss'),
        'theme-dark': path.resolve(__dirname, 'src/scss/theme-dark.scss'),
        'theme-light-neon': path.resolve(__dirname, 'src/scss/theme-light-neon.scss'),
        'theme-dark-neon': path.resolve(__dirname, 'src/scss/theme-dark-neon.scss'),
        'theme-light-solarized': path.resolve(__dirname, 'src/scss/theme-light-solarized.scss'),
        'theme-dark-solarized': path.resolve(__dirname, 'src/scss/theme-dark-solarized.scss'),
      },
      output: {
        assetFileNames: '[name].[ext]',  // важно — было 'style.[ext]', все файлы назывались style.css
      },
    },
  },
});