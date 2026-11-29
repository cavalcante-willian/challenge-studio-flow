import { type StepId } from '@/domain/step/StepId';

/**
 * O nome de cada etapa, como a pessoa a lê. É a única fonte desses textos: o quadro e o detalhe
 * da cena leem daqui, em vez de cada um guardar a sua cópia.
 */
export const stepLabels: Record<StepId, string> = {
  1: 'Roteirizado',
  2: 'Em pré-produção',
  3: 'Em gravação',
  4: 'Em pós-produção',
  5: 'Finalizado',
};
