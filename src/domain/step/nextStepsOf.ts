import { type StepId } from '@/domain/step/StepId';

/**
 * As etapas para onde uma cena pode ir a partir de cada etapa. Uma cena só avança, e só para a
 * etapa imediatamente seguinte; a última etapa não tem destino. É a regra do fluxo escrita como
 * dado: mudar o fluxo é mudar esta tabela, e o compilador exige uma entrada por etapa.
 */
export const nextStepsOf: Record<StepId, readonly StepId[]> = {
  1: [2],
  2: [3],
  3: [4],
  4: [5],
  5: [],
};
