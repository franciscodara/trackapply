// Verifica a integridade do dist: todo arquivo referenciado no manifest e todo
// import estático do service-worker-loader / chunks deve existir. Falha o build se não.

import { readFileSync, existsSync, readdirSync } from 'fs';
import { join, dirname, resolve } from 'path';

const DIST = join(process.cwd(), 'dist');
const errors = [];

const manifest = JSON.parse(readFileSync(join(DIST, 'manifest.json'), 'utf-8'));
const refs = new Set();
if (manifest.background?.service_worker) refs.add(manifest.background.service_worker);
if (manifest.action?.default_popup) refs.add(manifest.action.default_popup);
for (const cs of manifest.content_scripts ?? []) {
  (cs.js ?? []).forEach((f) => refs.add(f));
  (cs.css ?? []).forEach((f) => refs.add(f));
}
Object.values(manifest.icons ?? {}).forEach((f) => refs.add(f));
for (const entry of manifest.web_accessible_resources ?? []) {
  (entry.resources ?? []).filter((r) => !r.includes('*')).forEach((f) => refs.add(f));
}

for (const ref of refs) {
  if (!existsSync(join(DIST, ref))) errors.push(`manifest referencia arquivo inexistente: ${ref}`);
}

// Imports relativos em arquivos js (loader e chunks)
const importRe = /(?:import\s*(?:[^'"]*from\s*)?|import\()\s*['"](\.{1,2}\/[^'"]+)['"]/g;
function jsFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? jsFiles(join(dir, d.name)) : d.name.endsWith('.js') ? [join(dir, d.name)] : []
  );
}
for (const file of jsFiles(DIST)) {
  const src = readFileSync(file, 'utf-8');
  for (const m of src.matchAll(importRe)) {
    const target = resolve(dirname(file), m[1]);
    if (!existsSync(target)) errors.push(`${file.replace(DIST + '/', '')} importa arquivo inexistente: ${m[1]}`);
  }
}

for (const f of readdirSync(join(DIST, 'assets'))) {
  if (f.includes('.ts-')) errors.push(`nome inválido para a Chrome Web Store: assets/${f}`);
}

if (errors.length) {
  console.error('✗ Verificação do dist falhou:\n  - ' + errors.join('\n  - '));
  process.exit(1);
}
console.log('✓ dist íntegro: manifest e imports apontam para arquivos existentes.');
