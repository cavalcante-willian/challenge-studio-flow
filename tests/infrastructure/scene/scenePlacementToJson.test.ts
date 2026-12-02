import { describe, expect, it } from 'vitest';

import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { scenePlacementToJson } from '@/infrastructure/scene/scenePlacementToJson';

import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { anInstant } from '@tests/support/factories/anInstant';

const UPDATED = '2026-12-01T10:00:00.000Z';

const stamped = aScene({
  id: aSceneId('7'),
  step: 3,
  position: aPosition(2048),
  createdAt: recordedStamp(anInstant('2026-01-02T03:04:05.006Z')),
  updatedAt: recordedStamp(anInstant(UPDATED)),
});

describe('infrastructure · scene · scenePlacementToJson', () => {
  it('monta a etapa, a posição e o carimbo da atualização', () => {
    expect(scenePlacementToJson(stamped)).toEqual({
      step: 3,
      position: 2048,
      updatedAt: UPDATED,
    });
  });

  it('não leva o id: ele vai na rota, e não no corpo', () => {
    expect(Object.keys(scenePlacementToJson(stamped))).not.toContain('id');
  });

  it('não leva o carimbo de criação: o servidor o guarda, e ele nunca muda', () => {
    expect(Object.keys(scenePlacementToJson(stamped))).not.toContain('createdAt');
  });

  it('serializa sempre na mesma ordem, para duas requisições iguais terem o mesmo corpo', () => {
    expect(JSON.stringify(scenePlacementToJson(stamped))).toBe(
      `{"step":3,"position":2048,"updatedAt":"${UPDATED}"}`,
    );
  });
});
