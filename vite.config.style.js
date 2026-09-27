import { defineConfig } from 'vite';
import path from 'path';
import fs from 'fs';

// One standalone stylesheet per component (dist/<name>.css), e.g.
// `question-label.css` — for pages that need a single component, not style.css.
const components = Object.fromEntries(
  fs
    .readdirSync(path.resolve(__dirname, 'src/scss/components'))
    .filter((f) => f.endsWith('.scss'))
    .map((f) => [f.slice(0, -5), path.resolve(__dirname, 'src/scss/components', f)]),
);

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
        ...components,
      },
      output: {
        assetFileNames: '[name].[ext]',  // важно — было 'style.[ext]', все файлы назывались style.css
      },
    },
  },
});