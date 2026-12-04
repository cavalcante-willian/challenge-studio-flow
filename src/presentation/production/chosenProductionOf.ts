import { type Production } from '@/domain/production/Production';

/**
 * A produção que vale agora: a que a pessoa escolheu, e, enquanto ela não escolheu ou a escolhida
 * não está na lista, a primeira. É uma lista de zero ou uma produção, e por isso quem a usa não
 * decide nada: lista vazia é "ainda não há produção".
 *
 * @param productions - as produções oferecidas
 * @param chosenId - o id escolhido, ou o texto vazio enquanto não escolheu
 * @returns zero ou uma produção
 */
export const chosenProductionOf = (
  productions: readonly Production[],
  chosenId: string,
): readonly Production[] =>
  [...productions.filter(({ id }) => id === chosenId), ...productions].slice(0, 1);
