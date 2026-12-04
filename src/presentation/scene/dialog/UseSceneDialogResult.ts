import { type SceneId } from '@/domain/scene/id/SceneId';
import { type DialogFeedback } from '@/presentation/scene/dialog/DialogFeedback';
import { type SceneDialogView } from '@/presentation/scene/dialog/SceneDialogView';
import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';

/** O que `useSceneDialog` entrega à tela: o que o diálogo mostra e o que a pessoa pode pedir. */
export interface UseSceneDialogResult {
  /** O que o diálogo mostra agora. */
  readonly view: SceneDialogView;
  /** O que o diálogo diz da última tentativa de enviar. */
  readonly feedback: DialogFeedback;
  /** Abre o diálogo com uma cena que já existe. */
  readonly open: (sceneId: SceneId) => void;
  /** Abre o diálogo para criar uma cena nova. */
  readonly create: () => void;
  /** Fecha o diálogo, a menos que haja uma gravação em andamento. */
  readonly close: () => void;
  /** Envia o formulário. */
  readonly submit: (values: SceneFormValues) => void;
}
