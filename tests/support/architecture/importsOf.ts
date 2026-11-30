import ts from 'typescript';

const textOf = (specifier: ts.Expression): string =>
  ts.isStringLiteral(specifier) ? specifier.text : '';

const fromImports = (source: ts.SourceFile): string[] =>
  source.statements.filter(ts.isImportDeclaration).map((node) => textOf(node.moduleSpecifier));

const fromReExports = (source: ts.SourceFile): string[] =>
  source.statements
    .filter(ts.isExportDeclaration)
    .flatMap((node) => (node.moduleSpecifier ? [textOf(node.moduleSpecifier)] : []));

/** Os textos de origem de todo `import` e de todo `export … from` do arquivo. */
export const importsOf = (source: ts.SourceFile): string[] => [
  ...fromImports(source),
  ...fromReExports(source),
];
