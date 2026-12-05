import { type Steps } from '@/domain/step/Steps';

/**
 * As cinco etapas de sempre, na ordem do fluxo, com os ids 1 a 5: Roteirizado, Em pré-produção, Em
 * gravação, Em pós-produção e Finalizado. É o fluxo da produção `aProduction` e o que quase todo
 * teste de quadro usa.
 */
export const aSteps = (): Steps => [
  { id: 1, label: 'Roteirizado', description: 'Cenas roteirizadas' },
  { id: 2, label: 'Em pré-produção', description: 'Cenas em pré-produção' },
  { id: 3, label: 'Em gravação', description: 'Cenas em gravação' },
  { id: 4, label: 'Em pós-produção', description: 'Cenas em pós-produção' },
  { id: 5, label: 'Finalizado', description: 'Cenas finalizadas' },
];
