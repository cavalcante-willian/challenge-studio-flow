import ts from 'typescript';

import { type LayerSource } from './layerSources';

const RUNTIME_KINDS = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.VariableStatement,
  ts.SyntaxKind.FunctionDeclaration,
  ts.SyntaxKind.ClassDeclaration,
]);

const hasFlag = (node: ts.Node, flag: ts.ModifierFlags): boolean =>
  (ts.getCombinedModifierFlags(node as ts.Declaration) & flag) !== 0;

const isExported = (statement: ts.Statement): boolean =>
  hasFlag(statement, ts.ModifierFlags.Export);

/** Tem valor em execução (função, constante, classe), e não só tipos que somem na compilação. */
const hasRuntimeExport = (source: ts.SourceFile): boolean =>
  source.statements.some((statement) => RUNTIME_KINDS.has(statement.kind) && isExported(statement));

/** `domain/step/canMove.ts` é testado por `domain/step/canMove.test.ts` (ou `.test.tsx`). */
export const testPathsOf = (file: string): string[] => {
  const base = file.replace(/\.tsx?$/, '');
  return [`${base}.test.ts`, `${base}.test.tsx`];
};

/** As peças com valor em execução que nenhum teste espelhado cobre. Tipos puros ficam de fora. */
export const untestedPieces = (
  sources: readonly LayerSource[],
  hasTest: (testPath: string) => boolean,
): string[] =>
  sources
    .filter(({ source }) => hasRuntimeExport(source))
    .filter(({ file }) => !testPathsOf(file).some(hasTest))
    .map(({ file }) => file);
