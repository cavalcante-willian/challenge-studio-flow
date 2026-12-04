import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';

/**
 * O que a pessoa digitou no formulário da cena, para os testes: um título, o episódio 1, sem
 * descrição nem local e na etapa 1; cada campo se troca por `overrides`.
 */
export const aSceneFormValues = (overrides: Partial<SceneFormValues> = {}): SceneFormValues => ({
  title: 'Chegada',
  description: '',
  episode: '1',
  recordLocation: '',
  step: '1',
  ...overrides,
});
