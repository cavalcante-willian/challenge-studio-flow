import { basename } from 'node:path';
import ts from 'typescript';

const indexViolation = (fileName: string): string[] =>
  /^index\.tsx?$/.test(basename(fileName))
    ? [`${fileName}: arquivo index (barrel) é proibido`]
    : [];

const reExportViolations = (fileName: string, source: ts.SourceFile): string[] =>
  source.statements
    .filter(ts.isExportDeclaration)
    .map(() => `${fileName}: export em lista ou re-export é proibido; exporte na declaração`);

/** Nenhum `index.*` e nenhum `export { … }`, `export { … } from` ou `export * from`. */
export const barrelViolations = (fileName: string, source: ts.SourceFile): string[] => [
  ...indexViolation(fileName),
  ...reExportViolations(fileName, source),
];
