/**
 * O identificador de uma etapa, único dentro da produção a que ela pertence: é o que a cena
 * guarda em `step` para dizer em que etapa está. Não é a posição da etapa no fluxo (essa é a
 * ordem da lista de etapas da produção) nem a posição da cena na coluna (`Position`). Quais ids
 * existem é o que a lista de etapas da produção diz, e por isso a validade se confere contra
 * ela, com `parseStepId`: o tipo, sozinho, não sabe quais são.
 */
export type StepId = number;
