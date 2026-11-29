import { type ImportGraph } from './importGraph';

const parentOf = (parents: ReadonlyMap<string, string>, node: string): string =>
  parents.get(node) ?? node;

/** Os vizinhos de `node` ainda não visitados, já registrando de quem cada um veio. */
const discover = (graph: ImportGraph, node: string, parents: Map<string, string>): string[] =>
  (graph.get(node) ?? [])
    .filter((next) => !parents.has(next))
    .map((next) => {
      parents.set(next, node);
      return next;
    });

/** Percorre tudo o que `start` alcança, guardando por onde cada arquivo foi alcançado. */
const reachFrom = (graph: ImportGraph, start: string): Map<string, string> => {
  const parents = new Map<string, string>();
  const queue = [start];
  for (const node of queue) queue.push(...discover(graph, node, parents));
  return parents;
};

const walkBack = (parents: ReadonlyMap<string, string>, node: string, start: string): string[] =>
  node === start ? [start] : [...walkBack(parents, parentOf(parents, node), start), node];

/** O caminho `start -> … -> start`, se `start` alcança a si mesmo; vazio se não. */
const cycleThrough = (graph: ImportGraph, start: string): string[] => {
  const parents = reachFrom(graph, start);
  return parents.has(start) ? [...walkBack(parents, parentOf(parents, start), start), start] : [];
};

const isSmallestMember = (cycle: readonly string[]): boolean => cycle[0] === [...cycle].sort()[0];

const describeCycle = (cycle: readonly string[]): string =>
  `ciclo de importação: ${cycle.join(' -> ')}`;

/** Cada ciclo do grafo, uma vez só, contado a partir do menor arquivo que participa dele. */
export const importCycles = (graph: ImportGraph): string[] =>
  [...graph.keys()]
    .map((file) => cycleThrough(graph, file))
    .filter((cycle) => cycle.length > 0)
    .filter(isSmallestMember)
    .map(describeCycle);
