import { type ReactElement } from 'react';

import { matchKind } from '@/domain/match/matchKind';
import { type SceneDialogProps } from '@/presentation/scene/dialog/SceneDialogProps';
import { type SceneDialogView } from '@/presentation/scene/dialog/SceneDialogView';
import { sceneDialogCopy } from '@/presentation/scene/dialog/sceneDialogCopy';
import { SceneForm } from '@/presentation/scene/form/SceneForm';
import { emptySceneFormValues } from '@/presentation/scene/form/emptySceneFormValues';
import { sceneFormCopy } from '@/presentation/scene/form/sceneFormCopy';
import { sceneFormValuesOf } from '@/presentation/scene/form/sceneFormValuesOf';
import { stepOptionsOf } from '@/presentation/scene/form/stepOptionsOf';
import { Dialog } from '@/presentation/ui/dialog/Dialog';

/**
 * O diálogo da cena, um por tela, derivado do que a pessoa escolheu abrir: os detalhes de uma cena
 * que existe, com a etapa atual e a seguinte, ou uma cena nova. O formulário é descartado ao fechar
 * e começa de novo na próxima abertura, e fechar só pede para fechar, porque quem decide é o que
 * está em andamento.
 *
 * @param props - o que mostrar, o que a última tentativa disse e os pedidos da pessoa
 * @returns o diálogo, que fechado não deixa nada na página
 */
export const SceneDialog = ({
  steps,
  view,
  feedback,
  onClose,
  onSubmit,
}: SceneDialogProps): ReactElement => (
  <Dialog
    open={view.kind !== 'closed'}
    title={matchKind<SceneDialogView, string>(view, {
      closed: () => '',
      editing: () => sceneDialogCopy.detail,
      creating: () => sceneDialogCopy.create,
    })}
    onClose={onClose}
  >
    {matchKind<SceneDialogView, ReactElement>(view, {
      closed: () => <></>,
      editing: ({ scene }) => (
        <SceneForm
          key={scene.id}
          initial={sceneFormValuesOf(scene)}
          submitLabel={sceneFormCopy.save}
          stepOptions={stepOptionsOf(steps, scene.step)}
          fieldErrors={feedback.fieldErrors}
          messages={feedback.messages}
          saving={feedback.saving}
          onSubmit={onSubmit}
        />
      ),
      creating: () => (
        <SceneForm
          key='creating'
          initial={emptySceneFormValues}
          submitLabel={sceneFormCopy.create}
          stepOptions={[]}
          fieldErrors={feedback.fieldErrors}
          messages={feedback.messages}
          saving={feedback.saving}
          onSubmit={onSubmit}
        />
      ),
    })}
  </Dialog>
);
