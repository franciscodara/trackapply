// Remove ".ts" do meio dos nomes de arquivo gerados pelo @crxjs/vite-plugin
// Exemplo: "content-script.ts-Abc123.js" → "content-script-Abc123.js"
// Reescreve as referências em TODOS os arquivos de texto do dist
// (manifest.json, service-worker-loader.js, html, chunks js), não só no manifest.

import { readdirSync, renameSync, readFileSync, writeFileSync, statSync } from 'fs';
import { join } from 'path';

const DIST_DIR = join(process.cwd(), 'dist');
const ASSETS_DIR = join(DIST_DIR, 'assets');

const renames = [];
for (const file of readdirSync(ASSETS_DIR)) {
  if (!/\.ts-[^.]+\.js$/.test(file)) continue;
  const fixedName = file.replace(/\.ts-([^.]+\.js)$/, '-$1');
  renameSync(join(ASSETS_DIR, file), join(ASSETS_DIR, fixedName));
  renames.push([file, fixedName]);
  console.log(`  renamed: assets/${file} → assets/${fixedName}`);
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const TEXT_EXT = /\.(js|json|html|css|mjs)$/;
for (const path of walk(DIST_DIR)) {
  if (!TEXT_EXT.test(path)) continue;
  const original = readFileSync(path, 'utf-8');
  let text = original;
  for (const [oldName, newName] of renames) text = text.replaceAll(oldName, newName);
  if (text !== original) {
    writeFileSync(path, text, 'utf-8');
    console.log(`  referências atualizadas: ${path.replace(DIST_DIR + '/', '')}`);
  }
}
console.log('  fix-names concluído ✓');
