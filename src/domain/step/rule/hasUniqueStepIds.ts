import { type Rule } from '@/domain/rule/Rule';
import { type Step } from '@/domain/step/Step';

/** As etapas têm ids diferentes entre si: duas etapas com o mesmo id não se distinguem. */
export const hasUniqueStepIds: Rule<readonly Step[]> = (steps) =>
  new Set(steps.map((step) => step.id)).size === steps.length;
