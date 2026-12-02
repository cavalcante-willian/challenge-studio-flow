import { type StepId } from '@/domain/step/StepId';

/**
 * O corpo do `PATCH` que grava o lugar de uma cena: a etapa e a posição, que são o que a operação
 * muda, e o carimbo da atualização, porque mover também é atualizar. Nunca o objeto inteiro, e
 * nunca o carimbo de criação: reenviar um campo velho do estado local sobrescreveria o que outra
 * pessoa alterou.
 */
export interface ScenePlacementPayload {
  readonly step: StepId;
  readonly position: number;
  /** O instante da atualização, em texto ISO-8601 UTC. */
  readonly updatedAt: string;
}
