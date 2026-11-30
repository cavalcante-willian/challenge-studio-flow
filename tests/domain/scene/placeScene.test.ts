import { describe, expect, it } from 'vitest';

import { type Placement } from '@/domain/board/placement/Placement';
import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';
import { placeScene } from '@/domain/scene/placeScene';
import { type StepId } from '@/domain/step/StepId';

import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { outcomeOf } from '@tests/support/outcomeOf';

const placement = (step: StepId, position: number): Placement => ({
  step,
  position: aPosition(position),
});

describe('domain · scene · placeScene', () => {
  it('avança para a etapa seguinte na posição dada, mantendo a identidade', () => {
    const scene = aScene({ step: 2, position: aPosition(1024) });
    expect(outcomeOf(placeScene(scene, placement(3, 4096)))).toEqual({
      value: { ...scene, step: 3, position: 4096 },
    });
  });

  it('reordena dentro da mesma etapa, só trocando a posição', () => {
    const scene = aScene({ step: 2, position: aPosition(1024) });
    expect(outcomeOf(placeScene(scene, placement(2, 3072)))).toEqual({
      value: { ...scene, position: 3072 },
    });
  });

  it('reordena também na última etapa', () => {
    const scene = aScene({ step: 5 });
    expect(outcomeOf(placeScene(scene, placement(5, 512)))).toEqual({
      value: { ...scene, position: 512 },
    });
  });

  it('não altera a cena recebida', () => {
    const scene = aScene({ step: 2, position: aPosition(1024) });
    placeScene(scene, placement(3, 2048));
    expect(scene).toEqual(aScene({ step: 2, position: aPosition(1024) }));
  });

  it('recusa pular etapa, sem mudar a posição', () => {
    expect(outcomeOf(placeScene(aScene({ step: 1 }), placement(3, 1024)))).toEqual({
      error: invalidTransitionError(1, 3),
    });
  });

  it('recusa voltar etapa', () => {
    expect(outcomeOf(placeScene(aScene({ step: 3 }), placement(2, 1024)))).toEqual({
      error: invalidTransitionError(3, 2),
    });
  });

  it('recusa sair da última etapa', () => {
    expect(outcomeOf(placeScene(aScene({ step: 5 }), placement(4, 1024)))).toEqual({
      error: invalidTransitionError(5, 4),
    });
  });
});
