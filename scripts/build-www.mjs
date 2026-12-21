// Copia a www/ solo los archivos de la app (lo mismo que se publica en la web, según .assetsignore),
// para que Capacitor empaquete la app dentro del móvil y no la cargue desde internet.
// Uso: node scripts/build-www.mjs && npx cap sync
import { readFileSync, readdirSync, statSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(root, 'www');
const pats = readFileSync(join(root, '.assetsignore'), 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
// Además de lo que ya no se publica en la web, nada de los proyectos nativos ni de la propia carpeta www
const extra = ['www', 'ios', 'android', '_headers'];
const ignored = rel => { const top = rel.split('/')[0]; return [...pats, ...extra].some(p => p.replace(/\/$/, '') === top || p.replace(/\/$/, '') === rel); };

rmSync(out, { recursive: true, force: true });
let n = 0;
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name), rel = relative(root, abs).split('\\').join('/');
    if (ignored(rel)) continue;
    if (statSync(abs).isDirectory()) { walk(abs); continue; }
    mkdirSync(dirname(join(out, rel)), { recursive: true }); copyFileSync(abs, join(out, rel)); n++;
  }
})(root);
console.log(`www/ listo: ${n} archivos`);
