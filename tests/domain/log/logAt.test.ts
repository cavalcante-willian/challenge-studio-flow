import { describe, expect, it } from 'vitest';

import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';

import { logRecorderFake } from '@tests/fakes/logRecorderFake';

describe('domain · log · logAt', () => {
  it('registra o evento no nível dado, com os campos na ordem em que chegaram', () => {
    const recorder = logRecorderFake();
    logAt(recorder, 'warn', 'scene.moved', logFieldOf('a', 1), logFieldOf('b', 2));
    expect(recorder.events).toEqual([
      { level: 'warn', event: 'scene.moved', fields: { a: 1, b: 2 } },
    ]);
  });

  it('registra um evento sem campos', () => {
    const recorder = logRecorderFake();
    logAt(recorder, 'info', 'app.started');
    expect(recorder.events).toEqual([{ level: 'info', event: 'app.started', fields: {} }]);
  });

  it('registra um evento por chamada', () => {
    const recorder = logRecorderFake();
    logAt(recorder, 'info', 'a.b');
    logAt(recorder, 'error', 'c.d');
    expect(recorder.events.map(({ event }) => event)).toEqual(['a.b', 'c.d']);
  });
});
