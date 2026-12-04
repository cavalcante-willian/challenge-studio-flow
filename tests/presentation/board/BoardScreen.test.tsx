import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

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

import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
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
      <BoardScreen />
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
