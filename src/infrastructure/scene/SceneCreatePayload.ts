import { type StepId } from '@/domain/step/StepId';

/**
 * O corpo do `POST` que cria uma cena: o conjunto completo dos campos, porque o servidor guarda o
 * que recebe e a cena nova ainda não tem nada gravado. É o contrato do servidor: o `episode` vai
 * como texto (`"3"`), e os dois carimbos como texto ISO-8601 em UTC. Nunca o `columnId` nem a
 * `version`, que o domínio não conhece.
 */
export interface SceneCreatePayload {
  readonly id: string;
  readonly productionId: string;
  readonly title: string;
  readonly description: string;
  readonly episode: string;
  readonly recordLocation: string;
  readonly step: StepId;
  readonly position: number;
  /** O instante da criação, em texto ISO-8601 UTC. */
  readonly createdAt: string;
  /** O instante da última atualização: na criação, o mesmo da criação. */
  readonly updatedAt: string;
}
