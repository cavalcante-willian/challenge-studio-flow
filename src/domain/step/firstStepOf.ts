import { type StepId } from '@/domain/step/StepId';
import { type Steps } from '@/domain/step/Steps';

/**
 * A etapa onde uma cena nasce: a primeira do fluxo da produção.
 *
 * @param steps - as etapas da produção, na ordem do fluxo
 * @returns o id da primeira etapa
 */
export const firstStepOf = (steps: Steps): StepId => steps[0].id;
