// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { sinkLogRecorder } from '@/infrastructure/log/recorder/sinkLogRecorder';

import { instantSourceFake } from '@tests/fakes/instantSourceFake';
import { logSinkFake } from '@tests/fakes/logSinkFake';
import { anInstant } from '@tests/support/factories/anInstant';

const FIRST = anInstant('2026-11-27T15:25:46.276Z');
const SECOND = anInstant('2026-11-27T15:25:46.299Z');

describe('infrastructure · log · recorder · sinkLogRecorder', () => {
  it('acrescenta o instante da fonte e o sessionId, e entrega a linha ao destino', () => {
    const sink = logSinkFake();
    const recorder = sinkLogRecorder({
      instants: instantSourceFake(FIRST),
      sessionId: 's-1',
      sinks: [sink],
    });
    logAt(recorder, 'info', 'scene.moved', logFieldOf('actionId', 'a-1'), logFieldOf('to', 3));
    expect(sink.written).toEqual([
      {
        level: 'info',
        line: '2026-11-27T15:25:46.276Z INFO     [a-1] scene.moved to=3 sessionId=s-1',
      },
    ]);
  });

  it('entrega a mesma linha a todos os destinos', () => {
    const [first, second] = [logSinkFake(), logSinkFake()];
    const recorder = sinkLogRecorder({
      instants: instantSourceFake(FIRST),
      sessionId: 's-1',
      sinks: [first, second],
    });
    logAt(recorder, 'warn', 'scene.move_rejected');
    expect(second.written).toEqual(first.written);
    expect(first.written).toHaveLength(1);
  });

  it('lê a fonte a cada evento, e cada linha leva o seu instante', () => {
    const sink = logSinkFake();
    const recorder = sinkLogRecorder({
      instants: instantSourceFake(FIRST, SECOND),
      sessionId: 's-1',
      sinks: [sink],
    });
    logAt(recorder, 'info', 'scene.moved');
    logAt(recorder, 'info', 'scene.moved');
    expect(sink.written.map(({ line }) => line.slice(0, 24))).toEqual([FIRST, SECOND]);
  });

  it('mascara o que é sensível antes de entregar ao destino', () => {
    const sink = logSinkFake();
    const recorder = sinkLogRecorder({
      instants: instantSourceFake(FIRST),
      sessionId: 's-1',
      sinks: [sink],
    });
    logAt(
      recorder,
      'error',
      'http.request_failed',
      logFieldOf('token', 'abc123'),
      logFieldOf('message', 'falhou em /scenes?api_key=zzz&step=1'),
    );
    const lines = sink.written.map(({ line }) => line).join('\n');
    expect(lines).toContain('token=*** message=falhou em /scenes?api_key=***');
    expect(lines).not.toMatch(/abc123|zzz/);
  });

  it('um destino que falha não impede os outros de receber nem derruba quem registra', () => {
    const failing = {
      write: () => {
        throw new Error('o destino caiu');
      },
    };
    const working = logSinkFake();
    const recorder = sinkLogRecorder({
      instants: instantSourceFake(FIRST),
      sessionId: 's-1',
      sinks: [failing, working],
    });
    expect(() => logAt(recorder, 'info', 'scene.moved')).not.toThrow();
    expect(working.written).toHaveLength(1);
  });

  it('sem destinos, registrar não faz nada e não falha', () => {
    const recorder = sinkLogRecorder({
      instants: instantSourceFake(FIRST),
      sessionId: 's-1',
      sinks: [],
    });
    expect(() => logAt(recorder, 'info', 'scene.moved')).not.toThrow();
  });
});
