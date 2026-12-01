// GitHub Pages has no server routing. Serving index.html as 404.html makes every deep link (/machine, /skills, ...)
// open the app, which then reads the path itself. Runs after `vite build`.
import { copyFileSync, existsSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
if (!existsSync(new URL('index.html', dist))) { console.error('spa-fallback: dist/index.html not found. Run vite build first.'); process.exit(1); }
copyFileSync(new URL('index.html', dist), new URL('404.html', dist));
console.log('spa-fallback: dist/404.html written.');
