import { type StepId } from '@/domain/step/StepId';
import { allStepIds } from '@/domain/step/allStepIds';

/** Cada etapa pelo seu número: a consulta que diz se um número de fora é uma etapa do fluxo. */
export const stepById: ReadonlyMap<number, StepId> = new Map(
  allStepIds.map((step) => [step, step]),
);
