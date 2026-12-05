import { useState } from 'react';

import { type SceneId } from '@/domain/scene/id/SceneId';
import { useUseCases } from '@/presentation/context/useUseCases';
import { type DialogFeedback } from '@/presentation/scene/dialog/DialogFeedback';
import { type SceneSelection } from '@/presentation/scene/dialog/SceneSelection';
import { type UseSceneDialogProps } from '@/presentation/scene/dialog/UseSceneDialogProps';
import { type UseSceneDialogResult } from '@/presentation/scene/dialog/UseSceneDialogResult';
import { closedSelection } from '@/presentation/scene/dialog/closedSelection';
import { feedbackOf } from '@/presentation/scene/dialog/feedbackOf';
import { idleFeedback } from '@/presentation/scene/dialog/idleFeedback';
import { sceneDialogViewOf } from '@/presentation/scene/dialog/sceneDialogViewOf';
import { submitOf } from '@/presentation/scene/dialog/submitOf';
import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';

/**
 * Liga o diálogo da cena aos casos de uso. A seleção é o que a pessoa pediu para abrir, e o diálogo
 * é derivado dela e do quadro de agora. Enviar grava e só depois mostra: o diálogo fica aberto
 * dizendo "Salvando…", não fecha enquanto grava, e fecha quando o servidor confirma. Os erros de
 * campo e a mensagem de uma gravação que falhou ficam no diálogo, para a pessoa corrigir ou tentar
 * de novo.
 *
 * @param props - o quadro e onde contar o que o servidor confirmou
 * @returns o que o diálogo mostra e os pedidos da pessoa
 */
export const useSceneDialog = ({
  board,
  saved,
  productionId,
  steps,
}: UseSceneDialogProps): UseSceneDialogResult => {
  const { createScene, updateScene, moveScene } = useUseCases();
  const [selection, setSelection] = useState<SceneSelection>(closedSelection);
  const [feedback, setFeedback] = useState<DialogFeedback>(idleFeedback);
  const view = sceneDialogViewOf(selection, board);

  const show = (next: SceneSelection): void => {
    setFeedback(idleFeedback);
    setSelection(next);
  };

  const submit = (values: SceneFormValues): void => {
    setFeedback({ ...idleFeedback, saving: true });
    const deps = { createScene, updateScene, moveScene, saved, productionId, steps };
    void submitOf(view, deps, board, values).then((outcome) => {
      const next = feedbackOf(outcome);
      setFeedback(next);
      if (outcome.kind === 'saved') setSelection(closedSelection);
    });
  };

  return {
    view,
    feedback,
    open: (sceneId: SceneId) => show({ kind: 'existing', sceneId }),
    create: () => show({ kind: 'creating' }),
    close: () => {
      if (!feedback.saving) show(closedSelection);
    },
    submit,
  };
};
