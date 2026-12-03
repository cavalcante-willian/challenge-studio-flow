import { describe, expect, it } from 'vitest';

import { serialByKey } from '@/application/async/serialByKey';

import { deferred } from '@tests/support/async/deferred';
import { flushMicrotasks } from '@tests/support/async/flushMicrotasks';

describe('application · async · serialByKey', () => {
  describe('a mesma chave', () => {
    it('só começa a segunda tarefa depois de a primeira terminar, mesmo lenta', async () => {
      const events: string[] = [];
      const slow = deferred<string>();
      const run = serialByKey();
      const first = run('a', () => {
        events.push('começa 1');
        return slow.promise;
      });
      const second = run('a', () => {
        events.push('começa 2');
        return Promise.resolve('segunda');
      });
      await flushMicrotasks();
      expect(events).toEqual(['começa 1']);
      slow.resolve('primeira');
      expect(await Promise.all([first, second])).toEqual(['primeira', 'segunda']);
      expect(events).toEqual(['começa 1', 'começa 2']);
    });

    it('roda três tarefas na ordem em que chegaram, seja qual for a duração', async () => {
      const finished: string[] = [];
      const slow = deferred<void>();
      const run = serialByKey();
      const tasks = [
        run('a', () => slow.promise.then(() => finished.push('1'))),
        run('a', () => Promise.resolve(finished.push('2'))),
        run('a', () => Promise.resolve(finished.push('3'))),
      ];
      await flushMicrotasks();
      expect(finished).toEqual([]);
      slow.resolve();
      await Promise.all(tasks);
      expect(finished).toEqual(['1', '2', '3']);
    });

    it('devolve o que a tarefa devolveu, sem mudar', async () => {
      const value = { id: 'a' };
      expect(await serialByKey()('a', () => Promise.resolve(value))).toBe(value);
    });

    it('não trava a fila quando uma tarefa falha: a seguinte começa mesmo assim', async () => {
      const failing = deferred<string>();
      const run = serialByKey();
      const first = run('a', () => failing.promise).catch((error: unknown) => String(error));
      const second = run('a', () => Promise.resolve('segunda'));
      failing.reject(new Error('caiu'));
      expect(await first).toBe('Error: caiu');
      expect(await second).toBe('segunda');
    });

    it('entrega a falha a quem chamou, e só a ele', async () => {
      const run = serialByKey();
      const first = run('a', () => Promise.reject(new Error('caiu')));
      const second = run('a', () => Promise.resolve('segunda'));
      await expect(first).rejects.toThrow('caiu');
      await expect(second).resolves.toBe('segunda');
    });

    it('volta a rodar logo quando a fila esvaziou', async () => {
      const run = serialByKey();
      await run('a', () => Promise.resolve(1));
      const started: string[] = [];
      const pending = deferred<void>();
      const next = run('a', () => {
        started.push('começou');
        return pending.promise;
      });
      await flushMicrotasks();
      expect(started).toEqual(['começou']);
      pending.resolve();
      await next;
    });
  });

  describe('chaves diferentes', () => {
    it('não esperam umas pelas outras: a rápida termina com a lenta pendente', async () => {
      const events: string[] = [];
      const slow = deferred<string>();
      const run = serialByKey();
      const first = run('a', () => {
        events.push('começa a');
        return slow.promise;
      });
      const second = run('b', () => {
        events.push('começa b');
        return Promise.resolve('b');
      });
      expect(await second).toBe('b');
      expect(events).toEqual(['começa a', 'começa b']);
      slow.resolve('a');
      expect(await first).toBe('a');
    });

    it('uma tarefa que falha numa chave não atrasa a outra', async () => {
      const run = serialByKey();
      const failing = run('a', () => Promise.reject(new Error('caiu')));
      const other = run('b', () => Promise.resolve('b'));
      await expect(failing).rejects.toThrow('caiu');
      await expect(other).resolves.toBe('b');
    });
  });

  describe('as instâncias', () => {
    it('não dividem estado: a mesma chave em duas filas não espera', async () => {
      const slow = deferred<string>();
      const events: string[] = [];
      const one = serialByKey();
      const other = serialByKey();
      const first = one('a', () => slow.promise);
      const second = other('a', () => {
        events.push('começa na outra fila');
        return Promise.resolve('b');
      });
      expect(await second).toBe('b');
      expect(events).toEqual(['começa na outra fila']);
      slow.resolve('a');
      await first;
    });
  });
});
