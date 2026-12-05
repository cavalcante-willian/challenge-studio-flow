/**
 * TESTES DE CARACTERIZAÇÃO (baseline).
 * Documentam o comportamento do código ORIGINAL, incluindo os bugs.
 * Devem PASSAR no baseline. Quando um bug for corrigido, o teste correspondente
 * aqui passa a falhar de propósito e é substituído pelo teste de contrato.
 */
import { initialSceneState, sceneReducer } from '@legacy/reducers/scenes';
import { makeScene } from '@legacy/test/factories';
import { describe, expect, it } from 'vitest';

const stateWith = (...steps: number[]) => ({
  ...initialSceneState,
  scenes: steps.map((step, i) => makeScene({ id: String(i + 1), step })),
});

describe('baseline · sceneReducer', () => {
  it('B1: MOVE_SCENE aceita pular etapas (1 -> 5)', () => {
    const next = sceneReducer(stateWith(1), {
      type: 'MOVE_SCENE',
      payload: { id: '1', toStep: 5 },
    });
    expect(next.scenes[0].step).toBe(5);
  });

  it('B1: MOVE_SCENE aceita voltar etapas (3 -> 1)', () => {
    const next = sceneReducer(stateWith(3), {
      type: 'MOVE_SCENE',
      payload: { id: '1', toStep: 1 },
    });
    expect(next.scenes[0].step).toBe(1);
  });

  it('MOVE_SCENE avançando uma etapa funciona (caminho feliz)', () => {
    const next = sceneReducer(stateWith(2), {
      type: 'MOVE_SCENE',
      payload: { id: '1', toStep: 3 },
    });
    expect(next.scenes[0].step).toBe(3);
  });

  it('MOVE_SCENE não altera as outras cenas', () => {
    const state = stateWith(1, 2);
    const next = sceneReducer(state, { type: 'MOVE_SCENE', payload: { id: '1', toStep: 2 } });
    expect(next.scenes[1]).toBe(state.scenes[1]);
  });

  it('UPDATE_SCENE mescla os campos da cena', () => {
    const next = sceneReducer(stateWith(1), {
      type: 'UPDATE_SCENE',
      payload: makeScene({ title: 'Novo título' }),
    });
    expect(next.scenes[0].title).toBe('Novo título');
  });

  it('SET_SCENES substitui a lista e limpa o erro', () => {
    const next = sceneReducer(
      { ...initialSceneState, error: 'x' },
      { type: 'SET_SCENES', payload: [makeScene()] },
    );
    expect(next.scenes).toHaveLength(1);
    expect(next.error).toBeNull();
  });

  it('SET_ERROR não zera o loading (o finally do Studio é quem faz)', () => {
    const next = sceneReducer(
      { ...initialSceneState, loading: true },
      { type: 'SET_ERROR', payload: 'falhou' },
    );
    expect(next.loading).toBe(true);
    expect(next.error).toBe('falhou');
  });
});
