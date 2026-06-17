import autoprefixer from 'autoprefixer';

// Vite picks this up automatically for the SCSS pipeline (scss → sass → postcss).
// Autoprefixer adds vendor prefixes based on the `browserslist` field in package.json,
// so the published dist/*.css ships with the right prefixes for consumers.
export default {
  plugins: [autoprefixer()],
};
