import { type StepId } from '@/domain/step/StepId';
import { stepIds } from '@/domain/step/stepIds';

/** Cada etapa pelo seu número: a consulta que diz se um número de fora é uma etapa do fluxo. */
export const stepById: ReadonlyMap<number, StepId> = new Map(stepIds.map((step) => [step, step]));
