// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { type LogField } from '@/domain/log/LogField';
import { type LogLevel } from '@/domain/log/LogLevel';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { formatLogLine } from '@/infrastructure/log/line/formatLogLine';

import { anInstant } from '@tests/support/factories/anInstant';

const AT = anInstant('2026-11-27T15:25:46.276Z');

const lineOf = (event: string, fields: readonly LogField[], level: LogLevel = 'info'): string =>
  formatLogLine({ at: AT, level, event, fields, sessionId: 'session-1' });

describe('infrastructure · log · line · formatLogLine', () => {
  it('monta instante, nível, actionId, evento e campos, e fecha com o sessionId', () => {
    const fields = [
      logFieldOf('actionId', '20355dae'),
      logFieldOf('sceneId', '2'),
      logFieldOf('to', 3),
    ];
    expect(lineOf('scene.moved', fields)).toBe(
      '2026-11-27T15:25:46.276Z INFO     [20355dae] scene.moved sceneId=2 to=3 sessionId=session-1',
    );
  });

  it('não repete o actionId como campo', () => {
    expect(lineOf('scene.moved', [logFieldOf('actionId', 'a-1')])).not.toContain('actionId=');
  });

  it('escreve - no lugar do actionId quando o evento não tem um', () => {
    expect(lineOf('app.started', [logFieldOf('version', '0.0.0')])).toBe(
      '2026-11-27T15:25:46.276Z INFO     [-] app.started version=0.0.0 sessionId=session-1',
    );
  });

  it('escreve só o sessionId quando o evento não tem campos', () => {
    expect(lineOf('app.started', [])).toBe(
      '2026-11-27T15:25:46.276Z INFO     [-] app.started sessionId=session-1',
    );
  });

  it('alinha o que vem depois do nível, qualquer que seja o nível', () => {
    expect(lineOf('http.request_failed', [], 'error')).toContain('ERROR    [-]');
    expect(lineOf('scene.move_rejected', [], 'warn')).toContain('WARN     [-]');
  });

  it('mascara o campo de nome sensível e o segredo que aparece no texto', () => {
    const line = lineOf('http.request_failed', [
      logFieldOf('Authorization', 'Bearer aaa.bbb.ccc'),
      logFieldOf('message', 'falhou em /scenes?token=abc123&step=1'),
    ]);
    expect(line).toContain('Authorization=***');
    expect(line).toContain('message=falhou em /scenes?token=***&step=1');
    expect(line).not.toContain('abc123');
  });

  it('põe tudo numa linha só: o valor com quebra de linha não forja uma linha nova', () => {
    const line = lineOf('scene.moved', [logFieldOf('message', 'ok\nERROR fake.event x=1')]);
    expect(line.split('\n')).toHaveLength(1);
    expect(line).toContain('message=ok_ERROR fake.event x=1');
  });

  it('não escreve um objeto: ele pode trazer o que ninguém previu', () => {
    const line = lineOf('scene.moved', [logFieldOf('scene', { id: '2', title: 'segredo' })]);
    expect(line).toContain('scene=[omitted]');
    expect(line).not.toContain('segredo');
  });
});
