// Confere os links relativos e as âncoras dos documentos Markdown.
// Uso: node scripts/checkDocs.mjs [pasta...]   (padrão: docs README.md)
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = process.cwd();
const targets = process.argv.slice(2).length > 0 ? process.argv.slice(2) : ['docs', 'README.md'];

const walk = (path) =>
  statSync(path).isDirectory()
    ? readdirSync(path).flatMap((name) => walk(join(path, name)))
    : path.endsWith('.md')
      ? [path]
      : [];

// Algoritmo de âncora do GitHub: minúsculas, só letras/números/marcas/_/-/espaço, espaço vira hífen
const slugOf = (heading) =>
  heading
    .replace(/<[^>]+>/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}_\- ]/gu, '')
    .replace(/ /g, '-');

const withoutCodeFences = (text) => {
  let inFence = false;
  return text.split('\n').map((line) => {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      return null;
    }
    return inFence ? null : line;
  });
};

const anchorsCache = new Map();
const anchorsOf = (file) => {
  if (anchorsCache.has(file)) return anchorsCache.get(file);
  const seen = new Map();
  const anchors = new Set();
  for (const line of withoutCodeFences(readFileSync(file, 'utf8'))) {
    const match = line?.match(/^#{1,6}\s+(.*?)\s*#*\s*$/);
    if (!match) continue;
    const base = slugOf(match[1]);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    anchors.add(count === 0 ? base : `${base}-${count}`);
  }
  anchorsCache.set(file, anchors);
  return anchors;
};

const problems = [];
const files = targets.filter((t) => existsSync(t)).flatMap(walk);
for (const file of files) {
  withoutCodeFences(readFileSync(file, 'utf8')).forEach((line, index) => {
    if (line === null) return;
    const text = line.replace(/`[^`]*`/g, '');
    for (const match of text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const target = match[1];
      if (/^(https?:|mailto:|#?$)/.test(target)) continue;
      const [path, rawAnchor] = target.split('#');
      const anchor = rawAnchor === undefined ? undefined : decodeURIComponent(rawAnchor);
      const destination = path === '' ? file : resolve(dirname(file), path);
      const where = `${relative(ROOT, file)}:${index + 1}`;
      if (!existsSync(destination)) {
        problems.push(`${where}  arquivo inexistente: ${target}`);
        continue;
      }
      if (
        anchor !== undefined &&
        destination.endsWith('.md') &&
        !anchorsOf(destination).has(anchor)
      ) {
        problems.push(`${where}  âncora inexistente: ${target}`);
      }
    }
  });
}

console.log(`${files.length} arquivos Markdown verificados`);
if (problems.length > 0) {
  console.log(`${problems.length} problema(s):\n${problems.map((p) => '  ' + p).join('\n')}`);
  process.exit(1);
}
console.log('todos os links e âncoras existem');
