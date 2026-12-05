import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { makeBrand } from '@/domain/value/makeBrand';
import { SceneDialog } from '@/presentation/scene/dialog/SceneDialog';
import { type SceneDialogView } from '@/presentation/scene/dialog/SceneDialogView';
import { idleFeedback } from '@/presentation/scene/dialog/idleFeedback';
import { sceneDialogCopy } from '@/presentation/scene/dialog/sceneDialogCopy';
import { sceneFormCopy } from '@/presentation/scene/form/sceneFormCopy';
import { dialogCopy } from '@/presentation/ui/dialog/dialogCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aScene } from '@tests/support/factories/aScene';
import { aSteps } from '@tests/support/factories/aSteps';

const scene = aScene({ title: makeBrand<string, 'SceneTitle'>('Chegada'), step: 2 });

const renderDialog = (view: SceneDialogView, handlers = { onClose: vi.fn(), onSubmit: vi.fn() }) =>
  render(<SceneDialog steps={aSteps()} view={view} feedback={idleFeedback} {...handlers} />);

describe('presentation · scene · dialog · SceneDialog', () => {
  it('fechado, não deixa nada na página', () => {
    renderDialog({ kind: 'closed' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('editando, é o diálogo dos detalhes, com a etapa atual e a seguinte', () => {
    renderDialog({ kind: 'editing', scene });
    expect(screen.getByRole('dialog', { name: sceneDialogCopy.detail })).toBeInTheDocument();
    expect(screen.getByLabelText(sceneFormCopy.title)).toHaveValue('Chegada');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Em pré-produção',
      'Em gravação',
    ]);
  });

  it('o botão de enviar de uma cena que existe diz Salvar', () => {
    renderDialog({ kind: 'editing', scene });
    expect(screen.getByRole('button', { name: sceneFormCopy.save })).toBeInTheDocument();
  });

  it('criando, é o diálogo da cena nova, com o formulário vazio e sem lista de etapas', () => {
    renderDialog({ kind: 'creating' });
    expect(screen.getByRole('dialog', { name: sceneDialogCopy.create })).toBeInTheDocument();
    expect(screen.getByLabelText(sceneFormCopy.title)).toHaveValue('');
    expect(screen.queryByLabelText(sceneFormCopy.step)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: sceneFormCopy.create })).toBeInTheDocument();
  });

  it('o botão Fechar e o Esc pedem para fechar', async () => {
    const onClose = vi.fn();
    renderDialog({ kind: 'creating' }, { onClose, onSubmit: vi.fn() });
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: dialogCopy.close }));
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('enviar entrega o que a pessoa digitou', async () => {
    const onSubmit = vi.fn();
    renderDialog({ kind: 'creating' }, { onClose: vi.fn(), onSubmit });
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(sceneFormCopy.title), 'Partida');
    await user.type(screen.getByLabelText(sceneFormCopy.episode), '2');
    await user.click(screen.getByRole('button', { name: sceneFormCopy.create }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Partida', episode: '2' }),
    );
  });

  it('mostra o que a última tentativa disse: erro de campo e mensagem de gravação', () => {
    render(
      <SceneDialog
        steps={aSteps()}
        view={{ kind: 'creating' }}
        feedback={{
          fieldErrors: { title: ['Informe o título.'] },
          messages: ['Sem conexão.'],
          saving: false,
        }}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.getAllByRole('alert').map((alert) => alert.textContent)).toEqual([
      'Informe o título.',
      'Sem conexão.',
    ]);
  });

  it('não tem violação de acessibilidade, editando e criando', async () => {
    const { baseElement, rerender } = renderDialog({ kind: 'editing', scene });
    await expectNoViolations(baseElement);
    rerender(
      <SceneDialog
        steps={aSteps()}
        view={{ kind: 'creating' }}
        feedback={idleFeedback}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    await expectNoViolations(baseElement);
  });
});
