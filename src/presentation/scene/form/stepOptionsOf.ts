import { type Step } from '@/domain/step/Step';
import { type StepId } from '@/domain/step/StepId';
import { nextStepsOf } from '@/domain/step/nextStepsOf';
import { type StepOption } from '@/presentation/scene/form/StepOption';

/**
 * As etapas que o formulário de uma cena oferece: a atual e a seguinte no fluxo da produção, que
 * é tudo o que a regra permite. A lista vem do domínio e dos nomes que a produção deu às etapas,
 * e não de uma tabela repetida na tela, e sai na ordem do fluxo. Uma cena na última etapa só tem
 * a atual.
 *
 * @param steps - as etapas da produção, na ordem do fluxo
 * @param current - a etapa em que a cena está
 */
export const stepOptionsOf = (steps: readonly Step[], current: StepId): readonly StepOption[] =>
  steps
    .filter(({ id }) => [current, ...nextStepsOf(steps, current)].includes(id))
    .map(({ id, label }) => ({ value: String(id), label }));
