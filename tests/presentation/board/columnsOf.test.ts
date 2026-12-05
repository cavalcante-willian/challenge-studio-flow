import { describe, expect, it } from 'vitest';

import { columnLoaded } from '@/domain/board/state/columnLoaded';
import { columnsOf } from '@/presentation/board/columnsOf';

import { emptyBoardState } from '@tests/support/emptyBoardState';
import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPendingMove } from '@tests/support/factories/aPendingMove';
import { aSteps } from '@tests/support/factories/aSteps';

const steps = aSteps();
const initial = aBoardViewState();

describe('presentation · board · columnsOf', () => {
  it('é uma coluna por etapa, na ordem do fluxo', () => {
    expect(columnsOf(initial, steps).map(({ step }) => step)).toEqual([1, 2, 3, 4, 5]);
  });

  it('cada coluna traz o nome da sua etapa', () => {
    expect(columnsOf(initial, steps).map(({ label }) => label)).toEqual([
      'Roteirizado',
      'Em pré-produção',
      'Em gravação',
      'Em pós-produção',
      'Finalizado',
    ]);
  });

  it('cada coluna traz o carregamento da sua etapa', () => {
    const state = aBoardViewState({
      loads: { ...initial.loads, 3: { kind: 'loading' } },
    });
    expect(columnsOf(state, steps).map(({ load }) => load.kind)).toEqual([
      'idle',
      'idle',
      'loading',
      'idle',
      'idle',
    ]);
  });

  it('as cenas são as do confirmado, na ordem da coluna', () => {
    const board = columnLoaded(
      emptyBoardState,
      aColumnOf(2, [
        ['a', 1024],
        ['b', 2048],
      ]),
    );
    const columns = columnsOf(aBoardViewState({ board }), steps);
    expect(columns[1]?.scenes.map(({ id }) => id)).toEqual(['a', 'b']);
  });

  it('as cenas com movimento pendente vêm em cada coluna, e sem movimento a lista é vazia', () => {
    const board = {
      ...columnLoaded(emptyBoardState, aColumnOf(1, [['a', 1024]])),
      pending: [aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 })],
    };
    expect([
      columnsOf(aBoardViewState({ board }), steps).map(({ pendingSceneIds }) => pendingSceneIds),
      columnsOf(initial, steps).map(({ pendingSceneIds }) => pendingSceneIds),
    ]).toEqual([
      [['a'], ['a'], ['a'], ['a'], ['a']],
      [[], [], [], [], []],
    ]);
  });

  it('um movimento pendente aparece na coluna de destino, por cima do confirmado', () => {
    const board = {
      ...columnLoaded(emptyBoardState, aColumnOf(1, [['a', 1024]])),
      pending: [aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 })],
    };
    const columns = columnsOf(aBoardViewState({ board }), steps);
    expect(columns.map(({ scenes }) => scenes.length)).toEqual([0, 1, 0, 0, 0]);
  });

  it('a ordem das colunas é a das etapas da produção, e não a dos ids', () => {
    const reversed = [...steps].reverse();
    expect(columnsOf(initial, reversed).map(({ step }) => step)).toEqual([5, 4, 3, 2, 1]);
  });

  it('uma produção com duas etapas tem duas colunas', () => {
    expect(columnsOf(initial, steps.slice(0, 2)).map(({ label }) => label)).toEqual([
      'Roteirizado',
      'Em pré-produção',
    ]);
  });

  it('uma etapa que o estado não conhece vira uma coluna vazia e parada, sem quebrar', () => {
    const extra = [{ id: 9, label: 'Nova', description: '' }];
    expect(columnsOf(initial, extra)).toEqual([
      { step: 9, label: 'Nova', scenes: [], load: { kind: 'idle' }, pendingSceneIds: [] },
    ]);
  });
});
