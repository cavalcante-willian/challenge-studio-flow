import ts from 'typescript';

import { isReference } from './isReference';
import { nodesOf } from './nodesOf';
import {
  IMPORT_META_PREFIX,
  SIDE_EFFECT_ALLOWANCES,
  TRY_CATCH_PREFIX,
} from './sideEffectAllowances';

const isOutside = (fileName: string, prefixes: readonly string[]): boolean =>
  !prefixes.some((prefix) => fileName.startsWith(prefix));

const isForbiddenHere = (fileName: string, name: string): boolean => {
  const prefixes = SIDE_EFFECT_ALLOWANCES.get(name);
  return prefixes !== undefined && isOutside(fileName, prefixes);
};

const usageViolations = (fileName: string, nodes: readonly ts.Node[]): string[] =>
  nodes
    .filter(ts.isIdentifier)
    .filter(isReference)
    .filter((identifier) => isForbiddenHere(fileName, identifier.text))
    .map(
      (identifier) =>
        `${fileName}: \`${identifier.text}\` só pode ser usado em ` +
        (SIDE_EFFECT_ALLOWANCES.get(identifier.text) ?? []).join(' ou '),
    );

const importMetaViolations = (fileName: string, nodes: readonly ts.Node[]): string[] =>
  nodes
    .filter(ts.isMetaProperty)
    .filter(() => isOutside(fileName, [IMPORT_META_PREFIX]))
    .map(() => `${fileName}: \`import.meta\` só pode ser lido em ${IMPORT_META_PREFIX}`);

const tryCatchViolations = (fileName: string, nodes: readonly ts.Node[]): string[] =>
  nodes
    .filter(ts.isTryStatement)
    .filter(() => isOutside(fileName, [TRY_CATCH_PREFIX]))
    .map(() => `${fileName}: \`try/catch\` só pode existir em ${TRY_CATCH_PREFIX}`);

/**
 * Efeitos colaterais fora do lugar: `console`, `fetch`, `Date`, `performance` e o armazenamento do
 * navegador só onde a camada permite, `import.meta` só na composição e `try/catch` só na
 * infraestrutura. O caminho é relativo a `src/`.
 */
export const sideEffectViolations = (fileName: string, source: ts.SourceFile): string[] => {
  const nodes = nodesOf(source);
  return [
    ...usageViolations(fileName, nodes),
    ...importMetaViolations(fileName, nodes),
    ...tryCatchViolations(fileName, nodes),
  ];
};
