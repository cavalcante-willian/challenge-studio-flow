import { type StepId } from '@/domain/step/StepId';

/**
 * O corpo do `PATCH` que grava o lugar de uma cena: só a etapa e a posição, que são o que a
 * operação muda. Nunca o objeto inteiro: reenviar um campo velho do estado local sobrescreveria
 * o que outra pessoa alterou.
 */
export interface ScenePlacementPayload {
  readonly step: StepId;
  readonly position: number;
}
