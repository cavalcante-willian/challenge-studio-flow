import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';

/**
 * Os valores de um formulário de cena nova: tudo vazio. A etapa também: a cena nasce na primeira
 * etapa do fluxo da produção, que o formulário de criação não pergunta.
 */
export const emptySceneFormValues: SceneFormValues = {
  title: '',
  description: '',
  episode: '',
  recordLocation: '',
  step: '',
};
