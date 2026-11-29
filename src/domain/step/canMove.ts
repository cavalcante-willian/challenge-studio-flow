import { type StepId } from '@/domain/step/StepId';
import { nextStepsOf } from '@/domain/step/nextStepsOf';

/**
 * Diz se uma cena pode ir da etapa `from` para a etapa `to`. Devolve `false` para ficar na mesma
 * etapa, voltar, pular etapa e sair da última. Não conhece cena nenhuma: só o fluxo.
 */
export const canMove = (from: StepId, to: StepId): boolean => nextStepsOf[from].includes(to);
