import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { type UseCases } from '@/application/UseCases';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { stepLabels } from '@/domain/step/stepLabels';
import { makeBrand } from '@/domain/value/makeBrand';
import { BoardScreen } from '@/presentation/board/BoardScreen';
import { boardCopy } from '@/presentation/board/boardCopy';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { sceneDialogCopy } from '@/presentation/scene/dialog/sceneDialogCopy';
import { sceneFormCopy } from '@/presentation/scene/form/sceneFormCopy';
import { dialogCopy } from '@/presentation/ui/dialog/dialogCopy';

import { createSceneFake } from '@tests/fakes/createSceneFake';
import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { moveSceneFake } from '@tests/fakes/moveSceneFake';
import { updateSceneFake } from '@tests/fakes/updateSceneFake';
import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aScenePage } from '@tests/support/factories/aScenePage';
import { aTotalCount } from '@tests/support/factories/aTotalCount';
import { aUseCases } from '@tests/support/factories/aUseCases';

const titled = (id: string, title: string, step: 1 | 2 = 1) =>
  aScene({ id: aSceneId(id), step, title: makeBrand<string, 'SceneTitle'>(title) });

const renderScreen = (loadScenes = loadScenesFake()) =>
  render(
    <UseCasesProvider useCases={aUseCases({ loadScenes })}>
      <BoardScreen productionId={aProductionId('1')} />
    </UseCasesProvider>,
  );

const repliesByStep: Record<number, Result<ScenePage, SceneGatewayError>[]> = {
  3: [
    failure(networkFailureError()),
    success(aScenePage({ scenes: [titled('c', 'Gravação', 2)], total: aTotalCount(1) })),
  ],
};

const nextReply = (step: number) => (repliesByStep[step] ?? []).shift();

const column = (step: 1 | 2 | 3 | 4 | 5) => screen.getByRole('region', { name: stepLabels[step] });

const sceneA = titled('a', 'Chegada');
const loadsSceneA = () =>
  loadScenesFake(({ step }) => ({
    kind: 'completed',
    value: success(
      step === 1 ? aScenePage({ scenes: [sceneA], total: aTotalCount(1) }) : aScenePage(),
    ),
  }));

const renderWith = (useCases: Partial<UseCases>) =>
  render(
    <UseCasesProvider useCases={aUseCases(useCases)}>
      <BoardScreen productionId={aProductionId('1')} />
    </UseCasesProvider>,
  );

const openChegada = async () => {
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Chegada' }));
  return { user, dialog: await screen.findByRole('dialog', { name: sceneDialogCopy.detail }) };
};

describe('presentation · board · BoardScreen · o diálogo da cena', () => {
  it('abrir a cena pelo título mostra os detalhes, e Fechar o fecha', async () => {
    renderWith({ loadScenes: loadsSceneA() });
    const { user, dialog } = await openChegada();
    expect(within(dialog).getByLabelText(sceneFormCopy.title)).toHaveValue('Chegada');
    await user.click(within(dialog).getByRole('button', { name: dialogCopy.close }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('editar o título grava só o que mudou, fecha o diálogo e mostra o título novo', async () => {
    const updateScene = updateSceneFake();
    renderWith({ loadScenes: loadsSceneA(), updateScene });
    const { user, dialog } = await openChegada();
    const title = within(dialog).getByLabelText(sceneFormCopy.title);
    await user.clear(title);
    await user.type(title, 'Partida');
    await user.click(within(dialog).getByRole('button', { name: sceneFormCopy.save }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(updateScene.commands.map(({ changes }) => changes)).toEqual([{ title: 'Partida' }]);
    expect(within(column(1)).getByRole('button', { name: 'Partida' })).toBeInTheDocument();
  });

  it('escolher a etapa seguinte move a cena para a outra coluna, sem editar nada', async () => {
    const moveScene = moveSceneFake(({ scene }) =>
      Promise.resolve(success({ ...scene, step: 2 as const })),
    );
    const updateScene = updateSceneFake();
    renderWith({ loadScenes: loadsSceneA(), updateScene, moveScene });
    const { user, dialog } = await openChegada();
    await user.selectOptions(within(dialog).getByLabelText(sceneFormCopy.step), '2');
    await user.click(within(dialog).getByRole('button', { name: sceneFormCopy.save }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(updateScene.commands).toEqual([]);
    expect(within(column(2)).getByRole('button', { name: 'Chegada' })).toBeInTheDocument();
    expect(within(column(1)).queryByRole('button', { name: 'Chegada' })).not.toBeInTheDocument();
  });

  it('um campo recusado fica no diálogo, com o erro ligado a ele e o foco nele', async () => {
    const updateScene = updateSceneFake();
    renderWith({ loadScenes: loadsSceneA(), updateScene });
    const { user, dialog } = await openChegada();
    await user.clear(within(dialog).getByLabelText(sceneFormCopy.title));
    await user.click(within(dialog).getByRole('button', { name: sceneFormCopy.save }));
    const title = within(dialog).getByLabelText(sceneFormCopy.title);
    await waitFor(() => expect(title).toBeInvalid());
    expect(title).toHaveFocus();
    expect(within(dialog).getByRole('alert')).toBeInTheDocument();
    expect(updateScene.commands).toEqual([]);
  });

  it('uma gravação que falha deixa a mensagem no diálogo, e o cartão como estava', async () => {
    const error = networkFailureError();
    renderWith({
      loadScenes: loadsSceneA(),
      updateScene: updateSceneFake(() => Promise.resolve(failure(error))),
    });
    const { user, dialog } = await openChegada();
    const title = within(dialog).getByLabelText(sceneFormCopy.title);
    await user.clear(title);
    await user.type(title, 'Partida');
    await user.click(within(dialog).getByRole('button', { name: sceneFormCopy.save }));
    await waitFor(() => expect(within(dialog).getByRole('alert')).toHaveTextContent(error.message));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Chegada', { selector: 'h3 button' })).toBeInTheDocument();
  });

  it('Criar cena abre o diálogo, e criar mostra a cena ao fim da primeira coluna', async () => {
    const createScene = createSceneFake();
    renderWith({ loadScenes: loadsSceneA(), createScene });
    const user = userEvent.setup();
    await screen.findByRole('button', { name: 'Chegada' });
    await user.click(screen.getByRole('button', { name: boardCopy.create }));
    const dialog = await screen.findByRole('dialog', { name: sceneDialogCopy.create });
    await user.type(within(dialog).getByLabelText(sceneFormCopy.title), 'Partida');
    await user.type(within(dialog).getByLabelText(sceneFormCopy.episode), '2');
    await user.click(within(dialog).getByRole('button', { name: sceneFormCopy.create }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(createScene.commands).toHaveLength(1);
    expect(
      within(column(1))
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['Chegada', 'Partida']);
  });

  it('não tem violação de acessibilidade com o diálogo aberto', async () => {
    renderWith({ loadScenes: loadsSceneA() });
    const { dialog } = await openChegada();
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await expectNoViolations(document.body);
  });
});

describe('presentation · board · BoardScreen', () => {
  it('mostra o esqueleto das cinco colunas até as cenas chegarem', () => {
    renderScreen(loadScenesFake(() => ({ kind: 'superseded' })));
    expect(screen.getAllByText(boardCopy.loadingColumn)).toHaveLength(5);
  });

  it('mostra as cenas de cada etapa na coluna dela, com o total', async () => {
    const pages: Record<number, ScenePage> = {
      1: aScenePage({ scenes: [titled('a', 'Chegada')], total: aTotalCount(1) }),
      2: aScenePage({ scenes: [titled('b', 'Ensaio', 2)], total: aTotalCount(1) }),
    };
    renderScreen(
      loadScenesFake(({ step }) => ({
        kind: 'completed',
        value: success(pages[step] ?? aScenePage()),
      })),
    );
    await waitFor(() =>
      expect(within(column(1)).getByRole('heading', { level: 3, name: 'Chegada' })).toBeVisible(),
    );
    expect(within(column(2)).getByRole('heading', { level: 3, name: 'Ensaio' })).toBeVisible();
    expect(within(column(3)).getByText(boardCopy.emptyColumn)).toBeVisible();
  });

  it('uma coluna que falha mostra a mensagem, e as outras seguem mostradas', async () => {
    renderScreen(
      loadScenesFake(({ step }) => ({
        kind: 'completed',
        value: step === 3 ? failure(networkFailureError()) : success(aScenePage()),
      })),
    );
    await waitFor(() => expect(within(column(3)).getByRole('alert')).toBeVisible());
    expect(within(column(2)).getByText(boardCopy.emptyColumn)).toBeVisible();
  });

  it('"Tentar de novo" recarrega só a coluna que falhou e passa a mostrar as cenas', async () => {
    const loadScenes = loadScenesFake(({ step }) => ({
      kind: 'completed',
      value: nextReply(step) ?? success(aScenePage()),
    }));
    renderScreen(loadScenes);
    await waitFor(() => expect(within(column(3)).getByRole('alert')).toBeVisible());
    await userEvent.setup().click(within(column(3)).getByRole('button', { name: boardCopy.retry }));
    await waitFor(() => expect(within(column(3)).getByText('Gravação')).toBeVisible());
    expect(loadScenes.queries.filter(({ step }) => step === 3)).toHaveLength(2);
  });

  it('"Carregar mais" junta a página seguinte às cenas e some com o total coberto', async () => {
    const pages: Record<string, ScenePage> = {
      '1-1': aScenePage({ scenes: [titled('a', 'Primeira')], total: aTotalCount(21) }),
      '1-2': aScenePage({ scenes: [titled('b', 'Segunda')], total: aTotalCount(21) }),
    };
    renderScreen(
      loadScenesFake(({ step, page }) => ({
        kind: 'completed',
        value: success(pages[`${step}-${page}`] ?? aScenePage()),
      })),
    );
    const more = await within(column(1)).findByRole('button', { name: boardCopy.loadMore });
    await userEvent.setup().click(more);
    await waitFor(() => expect(within(column(1)).getByText('Segunda')).toBeVisible());
    expect(within(column(1)).getAllByRole('listitem')).toHaveLength(2);
    expect(within(column(1)).queryByRole('button', { name: boardCopy.loadMore })).toBeNull();
  });

  it('não tem violação de acessibilidade com as cenas carregadas', async () => {
    const { container } = renderScreen(
      loadScenesFake(() => ({
        kind: 'completed',
        value: success(aScenePage({ scenes: [titled('a', 'Chegada')], total: aTotalCount(1) })),
      })),
    );
    await waitFor(() => expect(screen.getAllByRole('heading', { level: 3 })).not.toHaveLength(0));
    await expectNoViolations(container);
  });
});
