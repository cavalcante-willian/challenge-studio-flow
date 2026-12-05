import { aSteps } from '@tests/support/factories/aSteps';

/** O nome que `aSteps` dá à etapa de um id, ou o texto vazio se a etapa não existe. */
export const stepLabelOf = (id: number): string =>
  aSteps()
    .filter((step) => step.id === id)
    .map(({ label }) => label)
    .join('');
