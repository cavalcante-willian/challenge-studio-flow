// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { logFieldOf } from '@/domain/log/logFieldOf';
import { maskedValueOf } from '@/infrastructure/log/line/maskedValueOf';

describe('infrastructure · log · line · maskedValueOf', () => {
  it('escreve o valor de um campo comum como texto', () => {
    expect(maskedValueOf(logFieldOf('sceneId', '2'))).toBe('2');
    expect(maskedValueOf(logFieldOf('step', 3))).toBe('3');
  });

  it.each<[string, unknown]>([
    ['token', 'abc123'],
    ['Authorization', 'Bearer aaa.bbb.ccc'],
    ['password', 12_345],
    ['email', null],
    ['cookie', { a: 1 }],
  ])('mascara o campo %s, qualquer que seja o tipo do valor', (name, value) => {
    expect(maskedValueOf(logFieldOf(name, value))).toBe('***');
  });

  it('passa o texto pela varredura de segredos', () => {
    expect(maskedValueOf(logFieldOf('message', 'chamou /scenes?token=abc&step=1'))).toBe(
      'chamou /scenes?token=***&step=1',
    );
  });

  it('põe o texto numa linha só', () => {
    expect(maskedValueOf(logFieldOf('message', 'ok\nERROR fake.event'))).toBe(
      'ok_ERROR fake.event',
    );
  });

  it('retém um objeto, e não o escreve', () => {
    expect(maskedValueOf(logFieldOf('scene', { id: '2' }))).toBe('[omitted]');
  });
});
