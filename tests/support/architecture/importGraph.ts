import { dirname, join } from 'node:path';

import { importsOf } from './importsOf';
import { type LayerSource } from './layerSources';

/** Arquivo → arquivos de `src/` que ele importa, todos sem extensão. */
export type ImportGraph = ReadonlyMap<string, readonly string[]>;

const withoutExtension = (file: string): string => file.replace(/\.tsx?$/, '');

const absoluteTarget = (specifier: string): string[] =>
  specifier.startsWith('@/') ? [specifier.slice(2)] : [];

const siblingTarget = (from: string, specifier: string): string[] =>
  specifier.startsWith('./') ? [join(dirname(from), specifier)] : [];

/** O arquivo de `src/` a que o import se refere; um pacote não aponta para nenhum. */
const targetOf = (from: string, specifier: string): string[] => [
  ...absoluteTarget(specifier),
  ...siblingTarget(from, specifier),
];

const edgesOf = ({ file, source }: LayerSource): [string, string[]] => {
  const from = withoutExtension(file);
  return [from, importsOf(source).flatMap((specifier) => targetOf(from, specifier))];
};

/** Lê os imports de cada arquivo e monta o grafo de dependência entre os arquivos de `src/`. */
export const importGraph = (sources: readonly LayerSource[]): ImportGraph =>
  new Map(sources.map(edgesOf));
