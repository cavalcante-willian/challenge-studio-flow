import { describe, expect, it } from 'vitest';

import { serialByKey } from '@/application/async/serialByKey';
import { serializedBySceneId } from '@/application/async/serializedBySceneId';
import { type Scene } from '@/domain/scene/Scene';

import { deferred } from '@tests/support/async/deferred';
import { flushMicrotasks } from '@tests/support/async/flushMicrotasks';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

interface Command {
  readonly scene: Scene;
  readonly label: string;
}

const commandOf = (id: string, label: string): Command => ({
  scene: aScene({ id: aSceneId(id) }),
  label,
});

describe('application · async · serializedBySceneId', () => {
  it('passa o pedido ao caso de uso e devolve o desfecho dele, sem mudar', async () => {
    const received: Command[] = [];
    const wrapped = serializedBySceneId(serialByKey(), (command: Command) => {
      received.push(command);
      return Promise.resolve(`feito ${command.label}`);
    });
    const command = commandOf('7', 'um');
    expect(await wrapped(command)).toBe('feito um');
    expect(received).toEqual([command]);
  });

  it('roda uma escrita por vez para a mesma cena', async () => {
    const events: string[] = [];
    const slow = deferred<void>();
    const wrapped = serializedBySceneId(serialByKey(), (command: Command) => {
      events.push(`começa ${command.label}`);
      return command.label === 'lenta' ? slow.promise : Promise.resolve();
    });
    const first = wrapped(commandOf('7', 'lenta'));
    const second = wrapped(commandOf('7', 'rápida'));
    await flushMicrotasks();
    expect(events).toEqual(['começa lenta']);
    slow.resolve();
    await Promise.all([first, second]);
    expect(events).toEqual(['começa lenta', 'começa rápida']);
  });

  it('não faz uma cena esperar pela escrita de outra', async () => {
    const slow = deferred<void>();
    const wrapped = serializedBySceneId(serialByKey(), (command: Command) =>
      command.label === 'lenta' ? slow.promise : Promise.resolve(),
    );
    const first = wrapped(commandOf('7', 'lenta'));
    await wrapped(commandOf('8', 'rápida'));
    slow.resolve();
    await first;
  });

  it('põe na mesma fila casos de uso diferentes que recebem a mesma fila', async () => {
    const events: string[] = [];
    const slow = deferred<void>();
    const serial = serialByKey();
    const moves = serializedBySceneId(serial, (command: Command) => {
      events.push(`mover ${command.label}`);
      return slow.promise;
    });
    const edits = serializedBySceneId(serial, (command: Command) => {
      events.push(`editar ${command.label}`);
      return Promise.resolve();
    });
    const first = moves(commandOf('7', 'um'));
    const second = edits(commandOf('7', 'dois'));
    await flushMicrotasks();
    expect(events).toEqual(['mover um']);
    slow.resolve();
    await Promise.all([first, second]);
    expect(events).toEqual(['mover um', 'editar dois']);
  });
});
