import type ts from 'typescript';

/** O nó e todos os que estão abaixo dele, em profundidade. */
export const nodesOf = (node: ts.Node): ts.Node[] => [node, ...node.getChildren().flatMap(nodesOf)];
