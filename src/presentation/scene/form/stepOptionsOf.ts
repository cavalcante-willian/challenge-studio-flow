import { type StepId } from '@/domain/step/StepId';
import { nextStepsOf } from '@/domain/step/nextStepsOf';
import { stepLabels } from '@/domain/step/stepLabels';
import { type StepOption } from '@/presentation/scene/form/StepOption';

/**
 * As etapas que o formulário de uma cena oferece: a atual e a seguinte, que é tudo o que a regra do
 * fluxo permite. A lista vem do domínio, e não de uma tabela repetida na tela. Uma cena na última
 * etapa só tem a atual.
 *
 * @param current - a etapa em que a cena está
 */
export const stepOptionsOf = (current: StepId): readonly StepOption[] =>
  [current, ...nextStepsOf[current]].map((step) => ({
    value: String(step),
    label: stepLabels[step],
  }));
