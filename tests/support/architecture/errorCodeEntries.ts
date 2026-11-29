import ts from 'typescript';

export interface ErrorCodeEntry {
  readonly file: string;
  readonly interfaceName: string;
  /** O literal da propriedade `code`, ou vazio se a interface não declara um. */
  readonly code: string;
}

const STRING_LITERAL = /^'[^']*'$/;

const isCodeProperty = (member: ts.TypeElement): member is ts.PropertySignature =>
  ts.isPropertySignature(member) && member.name.getText() === 'code';

const typeTextOf = (property: ts.PropertySignature): string =>
  property.type === undefined ? '' : property.type.getText();

const literalOf = (typeText: string): string =>
  STRING_LITERAL.test(typeText) ? typeText.slice(1, -1) : '';

const entryOf =
  (file: string) =>
  (declaration: ts.InterfaceDeclaration): ErrorCodeEntry => ({
    file,
    interfaceName: declaration.name.text,
    code: declaration.members.filter(isCodeProperty).map(typeTextOf).map(literalOf).join(''),
  });

/** Os contratos genéricos (`*Shape`) não são variantes: não têm um código só deles. */
const isVariantFile = (file: string): boolean => !/Shape\.tsx?$/.test(file);

/** Cada interface de variante de erro do arquivo, com o código literal que ela declara. */
export const errorCodeEntries = (file: string, source: ts.SourceFile): ErrorCodeEntry[] =>
  isVariantFile(file) ? source.statements.filter(ts.isInterfaceDeclaration).map(entryOf(file)) : [];
