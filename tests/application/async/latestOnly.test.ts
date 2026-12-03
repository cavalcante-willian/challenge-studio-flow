import { describe, expect, it } from 'vitest';

import { latestOnly } from '@/application/async/latestOnly';

import { deferred } from '@tests/support/async/deferred';
import { inOrder } from '@tests/support/async/inOrder';

/** Um `latestOnly` em que o argumento é a coluna, e a chave é a própria coluna. */
const latestByColumn = <T>(run: (signal: AbortSignal) => Promise<T>) =>
  latestOnly<[string], T>(run, (column) => column);

describe('application · async · latestOnly', () => {
  describe('o último pedido da mesma chave', () => {
    it('vence quando a resposta velha chega depois: a velha cai e a nova vale', async () => {
      const old = deferred<string>();
      const fresh = deferred<string>();
      const next = inOrder(old, fresh);
      const load = latestByColumn(() => next());
      const first = load('a');
      const second = load('a');
      fresh.resolve('nova');
      old.resolve('antiga');
      expect(await second).toEqual({ kind: 'completed', value: 'nova' });
      expect(await first).toEqual({ kind: 'superseded' });
    });

    it('vence também quando a resposta velha chega antes de a nova', async () => {
      const old = deferred<string>();
      const fresh = deferred<string>();
      const next = inOrder(old, fresh);
      const load = latestByColumn(() => next());
      const first = load('a');
      const second = load('a');
      old.resolve('antiga');
      fresh.resolve('nova');
      expect(await first).toEqual({ kind: 'superseded' });
      expect(await second).toEqual({ kind: 'completed', value: 'nova' });
    });

    it('aborta o sinal do pedido anterior ao começar o novo, e não o do novo', async () => {
      const signals: AbortSignal[] = [];
      const gate = deferred<void>();
      const load = latestByColumn((signal) => {
        signals.push(signal);
        return gate.promise;
      });
      const first = load('a');
      const second = load('a');
      expect(signals.map(({ aborted }) => aborted)).toEqual([true, false]);
      gate.resolve();
      await Promise.all([first, second]);
    });

    it('não supera um pedido que já terminou: ele continua completo', async () => {
      const load = latestByColumn(() => Promise.resolve('ok'));
      const first = await load('a');
      const second = await load('a');
      expect([first, second]).toEqual([
        { kind: 'completed', value: 'ok' },
        { kind: 'completed', value: 'ok' },
      ]);
    });

    it('um pedido só termina completo e com o sinal intacto', async () => {
      const signals: AbortSignal[] = [];
      const load = latestByColumn((signal) => {
        signals.push(signal);
        return Promise.resolve('ok');
      });
      expect(await load('a')).toEqual({ kind: 'completed', value: 'ok' });
      expect(signals.map(({ aborted }) => aborted)).toEqual([false]);
    });

    it('supera uma cadeia: só o último de três pedidos vale', async () => {
      const one = deferred<string>();
      const two = deferred<string>();
      const three = deferred<string>();
      const next = inOrder(one, two, three);
      const load = latestByColumn(() => next());
      const calls = [load('a'), load('a'), load('a')];
      two.resolve('segunda');
      three.resolve('terceira');
      one.resolve('primeira');
      expect(await Promise.all(calls)).toEqual([
        { kind: 'superseded' },
        { kind: 'superseded' },
        { kind: 'completed', value: 'terceira' },
      ]);
    });
  });

  describe('chaves diferentes', () => {
    it('não se superam: cada coluna termina completa', async () => {
      const slow = deferred<string>();
      const fast = deferred<string>();
      const next = inOrder(slow, fast);
      const load = latestByColumn(() => next());
      const first = load('a');
      const second = load('b');
      fast.resolve('b');
      slow.resolve('a');
      expect(await first).toEqual({ kind: 'completed', value: 'a' });
      expect(await second).toEqual({ kind: 'completed', value: 'b' });
    });

    it('não abortam o sinal umas das outras', async () => {
      const signals: AbortSignal[] = [];
      const gate = deferred<void>();
      const load = latestByColumn((signal) => {
        signals.push(signal);
        return gate.promise;
      });
      const first = load('a');
      const second = load('b');
      expect(signals.map(({ aborted }) => aborted)).toEqual([false, false]);
      gate.resolve();
      await Promise.all([first, second]);
    });
  });

  describe('os argumentos e as instâncias', () => {
    it('entrega os argumentos do pedido a `run`, depois do sinal', async () => {
      const received: unknown[][] = [];
      const load = latestOnly<[string, number], number>(
        (_signal, column, page) => {
          received.push([column, page]);
          return Promise.resolve(page);
        },
        (column) => column,
      );
      expect(await load('a', 3)).toEqual({ kind: 'completed', value: 3 });
      expect(received).toEqual([['a', 3]]);
    });

    it('usa a chave que `keyOf` tira dos argumentos', async () => {
      const old = deferred<string>();
      const fresh = deferred<string>();
      const next = inOrder(old, fresh);
      const load = latestOnly<[{ readonly step: number }], string>(
        () => next(),
        (query) => String(query.step),
      );
      const first = load({ step: 1 });
      const second = load({ step: 1 });
      old.resolve('antiga');
      fresh.resolve('nova');
      expect(await first).toEqual({ kind: 'superseded' });
      expect(await second).toEqual({ kind: 'completed', value: 'nova' });
    });

    it('duas instâncias não dividem estado: a mesma chave em duas não se supera', async () => {
      const gate = deferred<string>();
      const one = latestByColumn(() => gate.promise);
      const other = latestByColumn(() => gate.promise);
      const first = one('a');
      const second = other('a');
      gate.resolve('x');
      expect(await first).toEqual({ kind: 'completed', value: 'x' });
      expect(await second).toEqual({ kind: 'completed', value: 'x' });
    });
  });
});
