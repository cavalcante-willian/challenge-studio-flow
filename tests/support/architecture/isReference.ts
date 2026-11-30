import ts from 'typescript';

const isNameOfParent = (identifier: ts.Identifier): boolean =>
  (identifier.parent as { name?: ts.Node }).name === identifier;

const isTypePosition = (identifier: ts.Identifier): boolean =>
  ts.isTypeReferenceNode(identifier.parent);

/**
 * O identificador usa o que o nome designa, e não apenas o nomeia. Chamar um método de `console`
 * ou escrever `new Date()` usa o nome; já `x.console`, `{ console: 1 }`, `const date = 1` e o tipo
 * `Date` apenas o nomeiam.
 */
export const isReference = (identifier: ts.Identifier): boolean =>
  !isNameOfParent(identifier) && !isTypePosition(identifier);
