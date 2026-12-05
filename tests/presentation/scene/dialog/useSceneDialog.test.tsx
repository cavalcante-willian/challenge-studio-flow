import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { type CreateSceneError } from '@/application/scene/createScene/CreateSceneError';
import { type Board } from '@/domain/board/Board';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { type Scene } from '@/domain/scene/Scene';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { useSceneDialog } from '@/presentation/scene/dialog/useSceneDialog';

import { createSceneFake } from '@tests/fakes/createSceneFake';
import { moveSceneFake } from '@tests/fakes/moveSceneFake';
import { updateSceneFake } from '@tests/fakes/updateSceneFake';
import { deferred } from '@tests/support/async/deferred';
import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aSceneFormValues } from '@tests/support/factories/aSceneFormValues';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aSteps } from '@tests/support/factories/aSteps';
import { aUseCases } from '@tests/support/factories/aUseCases';

const board = aBoard([aColumnOf(1, [['a', 1024]])]);

const setup = (create = createSceneFake()) => {
  const saved: Scene[] = [];
  const view = renderHook(
    (props: { readonly board: Board }) =>
      useSceneDialog({
        board: props.board,
        saved: (scene) => saved.push(scene),
        productionId: aProductionId('1'),
        steps: aSteps(),
      }),
    {
      initialProps: { board },
      wrapper: ({ children }) => (
        <UseCasesProvider
          useCases={aUseCases({
            createScene: create,
            updateScene: updateSceneFake(),
            moveScene: moveSceneFake(),
          })}
        >
          {children}
        </UseCasesProvider>
      ),
    },
  );
  return { saved, create, ...view };
};

describe('presentation · scene · dialog · useSceneDialog', () => {
  it('começa fechado, sem erro e sem gravação em andamento', () => {
    const { result } = setup();
    expect([result.current.view.kind, result.current.feedback.saving]).toEqual(['closed', false]);
  });

  it('abrir uma cena do quadro mostra os detalhes dela', () => {
    const { result } = setup();
    act(() => result.current.open(aSceneId('a')));
    expect(result.current.view.kind).toBe('editing');
  });

  it('abrir uma cena que o quadro não tem deixa o diálogo fechado', () => {
    const { result } = setup();
    act(() => result.current.open(aSceneId('z')));
    expect(result.current.view.kind).toBe('closed');
  });

  it('criar abre o diálogo da cena nova, e fechar o fecha', () => {
    const { result } = setup();
    act(() => result.current.create());
    expect(result.current.view.kind).toBe('creating');
    act(() => result.current.close());
    expect(result.current.view.kind).toBe('closed');
  });

  it('a cena aberta é a que o quadro tem agora, e some do diálogo se o quadro a perde', () => {
    const { result, rerender } = setup();
    act(() => result.current.open(aSceneId('a')));
    rerender({ board: aBoard() });
    expect(result.current.view.kind).toBe('closed');
  });

  it('enviar uma cena nova grava, conta ao quadro e fecha o diálogo', async () => {
    const { result, saved } = setup();
    act(() => result.current.create());
    act(() => result.current.submit(aSceneFormValues({ title: 'Partida' })));
    await waitFor(() => expect(result.current.view.kind).toBe('closed'));
    expect(saved.map(({ title }) => title)).toEqual(['Partida']);
  });

  it('enquanto grava, o diálogo fica aberto dizendo "Salvando…" e não fecha', () => {
    const reply = deferred<Result<Scene, CreateSceneError>>();
    const { result } = setup(createSceneFake(() => reply.promise));
    act(() => result.current.create());
    act(() => result.current.submit(aSceneFormValues()));
    expect(result.current.feedback.saving).toBe(true);
    act(() => result.current.close());
    expect(result.current.view.kind).toBe('creating');
  });

  it('campos que o domínio recusa ficam no diálogo, aberto, como erros de campo', async () => {
    const { result, create } = setup();
    act(() => result.current.create());
    act(() => result.current.submit(aSceneFormValues({ title: '' })));
    await waitFor(() =>
      expect(Object.keys(result.current.feedback.fieldErrors)).toEqual(['title']),
    );
    expect([result.current.view.kind, create.commands]).toEqual(['creating', []]);
    expect(result.current.feedback.saving).toBe(false);
  });

  it('uma gravação que falha deixa a mensagem no diálogo aberto, para tentar de novo', async () => {
    const error = networkFailureError();
    const { result, saved } = setup(createSceneFake(() => Promise.resolve(failure(error))));
    act(() => result.current.create());
    act(() => result.current.submit(aSceneFormValues()));
    await waitFor(() => expect(result.current.feedback.messages).toEqual([error.message]));
    expect([result.current.view.kind, saved]).toEqual(['creating', []]);
  });

  it('abrir de novo começa sem o erro da vez anterior', async () => {
    const { result } = setup();
    act(() => result.current.create());
    act(() => result.current.submit(aSceneFormValues({ title: '' })));
    await waitFor(() => expect(result.current.feedback.fieldErrors).not.toEqual({}));
    act(() => result.current.close());
    act(() => result.current.create());
    expect(result.current.feedback.fieldErrors).toEqual({});
  });
});
