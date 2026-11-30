import { basename } from 'node:path';
import ts from 'typescript';

const DECLARATION_KINDS = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.FunctionDeclaration,
  ts.SyntaxKind.ClassDeclaration,
  ts.SyntaxKind.InterfaceDeclaration,
  ts.SyntaxKind.TypeAliasDeclaration,
  ts.SyntaxKind.EnumDeclaration,
  ts.SyntaxKind.VariableStatement,
]);

const hasFlag = (node: ts.Node, flag: ts.ModifierFlags): boolean =>
  (ts.getCombinedModifierFlags(node as ts.Declaration) & flag) !== 0;

const isDeclaration = (statement: ts.Statement): boolean => DECLARATION_KINDS.has(statement.kind);
const isExported = (statement: ts.Statement): boolean =>
  hasFlag(statement, ts.ModifierFlags.Export);
const isDefaultExport = (statement: ts.Statement): boolean =>
  ts.isExportAssignment(statement) || hasFlag(statement, ts.ModifierFlags.Default);

/** O único símbolo que existe só no sistema de tipos: `declare const brand: unique symbol`. */
const isBrandSymbol =
  (fileName: string) =>
  (statement: ts.Statement): boolean =>
    basename(fileName, '.ts') === 'Brand' && hasFlag(statement, ts.ModifierFlags.Ambient);

const namedOf = (node: ts.Node): ts.NamedDeclaration => node as ts.NamedDeclaration;

const namesOf = (statement: ts.Statement): string[] =>
  ts.isVariableStatement(statement)
    ? statement.declarationList.declarations.map((declaration) => declaration.name.getText())
    : [namedOf(statement).name].flatMap((name) => (name ? [name.getText()] : []));

const exportedNames = (source: ts.SourceFile): string[] =>
  source.statements.filter(isDeclaration).filter(isExported).flatMap(namesOf);

const looseNames = (fileName: string, source: ts.SourceFile): string[] =>
  source.statements
    .filter(isDeclaration)
    .filter((statement) => !isExported(statement))
    .filter((statement) => !isBrandSymbol(fileName)(statement))
    .flatMap(namesOf);

const expectedName = (fileName: string): string => basename(fileName).replace(/\.tsx?$/, '');

const countViolation = (fileName: string, names: readonly string[]): string[] =>
  names.length === 1 ? [] : [`${fileName}: exporta ${names.length} peças, e deve ser exatamente 1`];

const nameViolation = (fileName: string, names: readonly string[]): string[] =>
  names.every((name) => name === expectedName(fileName))
    ? []
    : [`${fileName}: o export (${names.join(', ')}) deve ter o nome do arquivo`];

const defaultViolation = (fileName: string, source: ts.SourceFile): string[] =>
  source.statements.some(isDefaultExport) ? [`${fileName}: export default é proibido`] : [];

const looseViolation = (fileName: string, source: ts.SourceFile): string[] =>
  looseNames(fileName, source).map(
    (name) => `${fileName}: declaração solta no topo (${name}); extraia para o seu arquivo`,
  );

/** Um export por arquivo, com o nome do arquivo, sem `default` e sem declaração solta. */
export const exportViolations = (fileName: string, source: ts.SourceFile): string[] => [
  ...countViolation(fileName, exportedNames(source)),
  ...nameViolation(fileName, exportedNames(source)),
  ...defaultViolation(fileName, source),
  ...looseViolation(fileName, source),
];
