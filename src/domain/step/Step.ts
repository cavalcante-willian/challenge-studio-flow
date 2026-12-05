import { type StepId } from '@/domain/step/StepId';

/**
 * Uma etapa do fluxo de uma produção: o identificador que as cenas citam, o nome que a coluna
 * mostra e uma descrição. Cada produção tem as suas etapas.
 */
export interface Step {
  readonly id: StepId;
  readonly label: string;
  readonly description: string;
}
