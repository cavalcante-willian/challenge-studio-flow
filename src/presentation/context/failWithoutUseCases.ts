/**
 * Recusa o uso dos casos de uso fora de um `UseCasesProvider`. É um erro de quem montou a árvore, e
 * não um estado da tela: falha na hora, com a causa dita.
 *
 * @throws sempre, com a mensagem que diz o que falta
 */
export const failWithoutUseCases = (): never => {
  throw new Error('useUseCases precisa de um UseCasesProvider acima na árvore.');
};
