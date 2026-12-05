import { type Step } from '@/domain/step/Step';
import { type StepId } from '@/domain/step/StepId';

/**
 * A etapa seguinte a uma etapa no fluxo da produção, que é a única para onde uma cena pode ir.
 * É uma lista de zero ou uma etapa, e por isso quem a usa não decide nada: a última etapa, e um
 * id que a produção não tem, não têm seguinte.
 *
 * @param steps - as etapas da produção, na ordem do fluxo
 * @param id - a etapa de onde se parte
 * @returns zero ou um id
 */
export const nextStepsOf = (steps: readonly Step[], id: StepId): readonly StepId[] => {
  const ids = steps.map((step) => step.id);
  const at = ids.indexOf(id);
  return ids.includes(id) ? ids.slice(at + 1, at + 2) : [];
};
