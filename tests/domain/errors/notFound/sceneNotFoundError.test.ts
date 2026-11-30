import { describe, expect, expectTypeOf, it } from 'vitest';

import { type DomainError } from '@/domain/errors/DomainError';
import { type SceneNotFound } from '@/domain/errors/notFound/SceneNotFound';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';

import { aSceneId } from '@tests/support/factories/aSceneId';

describe('domain · errors · notFound · sceneNotFoundError', () => {
  it('é um erro de recurso que não existe mais, com código e mensagem estáveis', () => {
    expect(sceneNotFoundError(aSceneId('7'))).toEqual({
      category: 'not-found',
      kind: 'scene-not-found',
      code: 'SFL-NEN-SCN-001',
      message: 'Esta cena não existe mais. O quadro será atualizado.',
      fieldErrors: {},
      sceneId: '7',
    });
  });

  it('guarda o id da cena e não o repete na mensagem', () => {
    const error = sceneNotFoundError(aSceneId('7'));
    expect(error.sceneId).toBe('7');
    expect(error.message).not.toContain('7');
  });

  it('é um erro de domínio', () => {
    expectTypeOf(sceneNotFoundError(aSceneId('7'))).toEqualTypeOf<SceneNotFound>();
    expectTypeOf<SceneNotFound>().toExtend<DomainError>();
  });
});
