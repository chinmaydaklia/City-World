// Finishes the single-file build: no links to other files are left in it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('.tmp/single/index.html', 'utf8').replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\s*/g, '');
const left = html.replace(/<script[\s\S]*?<\/script>/g, '').match(/(src|href)="(?!data:)[^"]+"/g);
if (left) throw new Error(`Still refers to other files: ${left.join(' ')}`);
mkdirSync('release', { recursive: true });
writeFileSync('release/city-world.html', html);
console.log(`release/city-world.html, ${(html.length / 1024).toFixed(0)} kB`);
