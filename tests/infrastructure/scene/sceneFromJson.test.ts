import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { sceneFromJson } from '@/infrastructure/scene/sceneFromJson';

import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { outcomeOf } from '@tests/support/outcomeOf';
import { plainScene } from '@tests/support/plainScene';

const read = (body: unknown): unknown => {
  const outcome = outcomeOf(sceneFromJson(body));
  return 'value' in outcome ? { value: plainScene(outcome.value) } : outcome;
};

const EXPECTED = {
  id: '7',
  title: 'A Chegada',
  description: 'João chega à cidade',
  step: 3,
  position: 2048,
  episode: 1,
  recordDate: '2025-07-20',
  recordLocation: 'Estúdio Central',
  createdAt: '',
  updatedAt: '',
};

describe('infrastructure · scene · sceneFromJson', () => {
  it('lê o corpo válido como uma cena, com o episódio já como número', () => {
    expect(read(aSceneJson())).toEqual({ value: EXPECTED });
  });

  it('ignora os campos que o domínio não conhece, como columnId e version', () => {
    expect(read(aSceneJson({ columnId: 'column-1', version: 0.98, extra: 'x' }))).toEqual({
      value: EXPECTED,
    });
  });

  it('lê os dois carimbos de tempo quando o servidor os guarda', () => {
    const body = aSceneJson({
      createdAt: '2026-01-02T03:04:05.006Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    });
    expect(read(body)).toEqual({
      value: {
        ...EXPECTED,
        createdAt: '2026-01-02T03:04:05.006Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
      },
    });
  });

  it.each([
    ['sem os carimbos, como as cenas dos dados de partida', {}],
    ['com os carimbos nulos', { createdAt: null, updatedAt: null }],
    ['com os carimbos vazios', { createdAt: '', updatedAt: '' }],
  ])('lê o corpo %s como cena nunca carimbada, sem inventar uma data', (_what, change) => {
    expect(read(aSceneJson(change))).toEqual({ value: EXPECTED });
  });

  it.each([
    ['com o carimbo de criação que não é um instante', { createdAt: 'ontem' }],
    ['com o carimbo de atualização numérico', { updatedAt: 1764583200000 }],
    ['com o carimbo sem os milissegundos', { updatedAt: '2026-12-01T10:00:00Z' }],
  ])('devolve MalformedResponse quando o corpo vem %s', (_what, change) => {
    expect(read(aSceneJson(change))).toEqual({ error: malformedResponseError() });
  });

  it.each([
    ['sem a descrição', { description: undefined }],
    ['com a descrição nula', { description: null }],
  ])('aceita o corpo %s como descrição vazia', (_what, change) => {
    expect(read(aSceneJson(change))).toEqual({ value: { ...EXPECTED, description: '' } });
  });

  it.each([
    ['sem a data', { recordDate: undefined }],
    ['com a data nula', { recordDate: null }],
    ['com a data vazia', { recordDate: '' }],
  ])('aceita o corpo %s como cena sem data', (_what, change) => {
    expect(read(aSceneJson(change))).toEqual({ value: { ...EXPECTED, recordDate: '' } });
  });

  it('aceita o corpo sem o local como local vazio', () => {
    expect(read(aSceneJson({ recordLocation: undefined }))).toEqual({
      value: { ...EXPECTED, recordLocation: '' },
    });
  });

  it('tira os espaços das pontas do título', () => {
    expect(read(aSceneJson({ title: '  A Chegada  ' }))).toEqual({ value: EXPECTED });
  });

  it.each([
    ['sem o id', { id: undefined }],
    ['sem a etapa', { step: undefined }],
    ['sem a posição', { position: undefined }],
    ['sem o título', { title: undefined }],
    ['sem o episódio', { episode: undefined }],
    ['com o id vazio', { id: '' }],
    ['com o id numérico', { id: 7 }],
    ['com a etapa fora do fluxo', { step: 6 }],
    ['com a etapa em texto', { step: '3' }],
    ['com a posição negativa', { position: -1 }],
    ['com a posição fracionária', { position: 1.5 }],
    ['com a posição nula', { position: null }],
    ['com o título vazio', { title: '   ' }],
    ['com o título nulo', { title: null }],
    ['com o título longo demais', { title: 'a'.repeat(81) }],
    ['com tabulação no título', { title: 'A\tChegada' }],
    ['com o episódio numérico', { episode: 1 }],
    ['com o episódio zero', { episode: '0' }],
    ['com o episódio fracionário', { episode: '1.5' }],
    ['com a data inexistente', { recordDate: '2025-02-30' }],
    ['com a data em outro formato', { recordDate: '15/03/2000' }],
    ['com a data numérica', { recordDate: 20250720 }],
    ['com a descrição numérica', { description: 5 }],
    ['com a descrição longa demais', { description: 'a'.repeat(501) }],
    ['com o local numérico', { recordLocation: 5 }],
    ['com o local longo demais', { recordLocation: 'a'.repeat(81) }],
  ])('devolve MalformedResponse quando o corpo vem %s', (_what, change) => {
    expect(read(aSceneJson(change))).toEqual({ error: malformedResponseError() });
  });

  it.each([null, undefined, [], [aSceneJson()], 'texto', 3])(
    'devolve MalformedResponse quando o corpo não é um objeto (%j)',
    (body) => {
      expect(read(body)).toEqual({ error: malformedResponseError() });
    },
  );

  it('não repete o corpo recebido no erro', () => {
    const result = JSON.stringify(read(aSceneJson({ id: '', segredo: 'abc123' })));
    expect(result).not.toContain('abc123');
  });
});
