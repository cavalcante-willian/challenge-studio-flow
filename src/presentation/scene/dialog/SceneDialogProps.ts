import { type Step } from '@/domain/step/Step';
import { type DialogFeedback } from '@/presentation/scene/dialog/DialogFeedback';
import { type SceneDialogView } from '@/presentation/scene/dialog/SceneDialogView';
import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';

/** As props de um `SceneDialog`. */
export interface SceneDialogProps {
  /** As etapas da produção do quadro, na ordem do fluxo: delas saem as opções de etapa. */
  readonly steps: readonly Step[];
  /** O que o diálogo mostra: fechado, editando uma cena ou criando uma. */
  readonly view: SceneDialogView;
  /** O que o diálogo diz da última tentativa de enviar. */
  readonly feedback: DialogFeedback;
  /** Chamado quando a pessoa pede para fechar: Esc, clique fora ou o botão "Fechar". */
  readonly onClose: () => void;
  /** Chamado com o que a pessoa digitou quando ela envia o formulário. */
  readonly onSubmit: (values: SceneFormValues) => void;
}
