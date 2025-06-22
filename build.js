import { build } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

await build({ configFile: path.resolve(__dirname, 'vite.config.lib.js') });
await build({ configFile: path.resolve(__dirname, 'vite.config.style.js') });