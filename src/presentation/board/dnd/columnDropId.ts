import { type StepId } from '@/domain/step/StepId';

/**
 * O identificador de uma coluna como alvo de soltura. Uma cena é alvo pelo próprio id, e o prefixo
 * impede que um id de cena seja confundido com o de uma coluna.
 *
 * @param step - a etapa da coluna
 */
export const columnDropId = (step: StepId): string => `column-${step}`;
