import { describe, expect, it } from 'vitest';

import { type Placement } from '@/domain/board/placement/Placement';
import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';
import { placeScene } from '@/domain/scene/placeScene';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { type StepId } from '@/domain/step/StepId';

import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSteps } from '@tests/support/factories/aSteps';
import { anInstant } from '@tests/support/factories/anInstant';
import { outcomeOf } from '@tests/support/outcomeOf';
import { plainScene } from '@tests/support/plainScene';

const AT = anInstant('2026-12-01T10:00:00.000Z');

const placement = (step: StepId, position: number): Placement => ({
  step,
  position: aPosition(position),
});

const placedAs = (scene: ReturnType<typeof aScene>, to: Placement): unknown => {
  const outcome = outcomeOf(placeScene(scene, to, AT, aSteps()));
  return 'value' in outcome ? plainScene(outcome.value) : outcome;
};

describe('domain · scene · placeScene', () => {
  it('avança para a etapa seguinte na posição dada, mantendo a identidade', () => {
    const scene = aScene({ step: 2, position: aPosition(1024) });
    expect(placedAs(scene, placement(3, 4096))).toEqual({
      ...plainScene(scene),
      step: 3,
      position: 4096,
      updatedAt: AT,
    });
  });

  it('reordena dentro da mesma etapa, só trocando a posição e o carimbo da atualização', () => {
    const scene = aScene({ step: 2, position: aPosition(1024) });
    expect(placedAs(scene, placement(2, 3072))).toEqual({
      ...plainScene(scene),
      position: 3072,
      updatedAt: AT,
    });
  });

  it('reordena também na última etapa', () => {
    const scene = aScene({ step: 5 });
    expect(placedAs(scene, placement(5, 512))).toEqual({
      ...plainScene(scene),
      position: 512,
      updatedAt: AT,
    });
  });

  it('carimba a atualização com o instante dado e deixa o carimbo de criação como estava', () => {
    const created = recordedStamp(anInstant('2026-01-02T03:04:05.006Z'));
    const scene = aScene({ step: 2, createdAt: created });
    expect(placedAs(scene, placement(3, 2048))).toMatchObject({
      createdAt: '2026-01-02T03:04:05.006Z',
      updatedAt: AT,
    });
  });

  it('troca o carimbo da atualização anterior pelo novo, e não guarda o velho', () => {
    const before = recordedStamp(anInstant('2026-01-02T03:04:05.006Z'));
    const scene = aScene({ step: 2, updatedAt: before });
    expect(placedAs(scene, placement(2, 2048))).toMatchObject({ updatedAt: AT });
  });

  it('não altera a cena recebida', () => {
    const scene = aScene({ step: 2, position: aPosition(1024) });
    placeScene(scene, placement(3, 2048), AT, aSteps());
    expect(scene).toEqual(aScene({ step: 2, position: aPosition(1024) }));
  });

  it('recusa pular etapa, sem mudar a posição', () => {
    expect(placedAs(aScene({ step: 1 }), placement(3, 1024))).toEqual({
      error: invalidTransitionError(1, 3),
    });
  });

  it('recusa voltar etapa', () => {
    expect(placedAs(aScene({ step: 3 }), placement(2, 1024))).toEqual({
      error: invalidTransitionError(3, 2),
    });
  });

  it('recusa sair da última etapa', () => {
    expect(placedAs(aScene({ step: 5 }), placement(4, 1024))).toEqual({
      error: invalidTransitionError(5, 4),
    });
  });
});
