// Confere o artefato `dist/`: falha se o pacote chama uma URL de API inexistente, traz script
// ou estilo em linha, exporta variável VITE_* fora da lista, referencia mapa de fonte ou se a
// versão não segue o padrão X.Y.Z.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const ALLOWED_ENV = new Set(['VITE_API_URL']);

const failures = [];
const fail = (message) => failures.push(message);

const listFiles = (folder) =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? listFiles(join(folder, entry.name)) : [join(folder, entry.name)],
  );

if (!existsSync(DIST)) {
  console.error('dist/ não existe: rode `pnpm build` antes.');
  process.exit(1);
}

const files = listFiles(DIST);
const scripts = files.filter((file) => file.endsWith('.js'));
const bundle = scripts.map((file) => readFileSync(file, 'utf8')).join('\n');
const html = readFileSync(join(DIST, 'index.html'), 'utf8');

if (/["'`]undefined\/|VITE_API_URL\s*=\s*undefined/.test(bundle)) {
  fail('o pacote chama uma URL de API `undefined/...`: defina VITE_API_URL no build.');
}
if (!/https?:\/\//.test(bundle)) {
  fail('o pacote não contém a URL da API: defina VITE_API_URL no build.');
}
if (/<script(?![^>]*\bsrc=)[^>]*>/.test(html)) fail('index.html tem <script> em linha.');
if (/<style[\s>]/.test(html)) fail('index.html tem <style> em linha.');

const envNames = new Set(bundle.match(/VITE_[A-Z0-9_]+/g) ?? []);
for (const name of envNames) {
  if (!ALLOWED_ENV.has(name)) fail(`variável ${name} fora da lista permitida.`);
}

// `sourcemap: 'hidden'` gera o .map sem referenciá-lo no JavaScript. O arquivo só não pode ser
// servido: a implantação o move para um local privado. Referência no JavaScript é vazamento.
if (/\/\/# sourceMappingURL=/.test(bundle)) {
  fail('o JavaScript referencia um mapa de fonte (//# sourceMappingURL).');
}

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
if (!/^\d+\.\d+\.\d+$/.test(version)) fail(`versão "${version}" fora do padrão X.Y.Z.`);

if (failures.length > 0) {
  console.error(failures.map((message) => `  ✗ ${message}`).join('\n'));
  process.exit(1);
}
console.log(`dist/ conferido: ${files.length} arquivos, versão ${version}.`);
