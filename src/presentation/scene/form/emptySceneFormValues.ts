import { FIRST_STEP } from '@/domain/step/FIRST_STEP';
import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';

/** Os valores de um formulário de cena nova: tudo vazio, na primeira etapa, onde ela nasce. */
export const emptySceneFormValues: SceneFormValues = {
  title: '',
  description: '',
  episode: '',
  recordLocation: '',
  step: String(FIRST_STEP),
};
