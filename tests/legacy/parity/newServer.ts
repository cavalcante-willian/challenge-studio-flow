import { vi } from 'vitest';

import { type World } from './Target';

const STAMP = '2025-06-05T00:00:00.000Z';
const STEP_COUNT = 5;
const STEPS = [
  { id: 1, label: 'Roteirizado', description: '' },
  { id: 2, label: 'Em pré-produção', description: '' },
  { id: 3, label: 'Em gravação', description: '' },
  { id: 4, label: 'Em pós-produção', description: '' },
  { id: 5, label: 'Finalizado', description: '' },
];

/** A produção do mundo de mentira, e a do endereço em que a página abre. */
export const PRODUCTION_ID = '1';

const json = (body: unknown, status = 200, headers: Record<string, string> = {}): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

/** O servidor de mentira do código novo: lista por etapa, com páginas, e grava com `PATCH`. */
export const stubNewServer = (world: World): string[] => {
  const writes: string[] = [];
  const stored = world.scenes.map(({ title, step }, index) => ({
    id: String(index + 1),
    productionId: PRODUCTION_ID,
    title,
    description: 'Descrição',
    step,
    position: (index + 1) * 1024,
    episode: '1',
    recordLocation: 'Estúdio',
    createdAt: STAMP,
    updatedAt: STAMP,
  }));
  const answer = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = new URL(String(input));
    const method = init?.method ?? 'GET';
    if (method === 'PATCH' || method === 'POST') {
      writes.push(method);
      const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
      const id = url.pathname.split('/')[2];
      const scene = stored.find((item) => item.id === id);
      return world.save === 'network-down'
        ? Promise.reject(new TypeError('Failed to fetch'))
        : Promise.resolve(
            world.save === 'not-found' || scene === undefined
              ? json({}, 404)
              : json(Object.assign(scene, body)),
          );
    }
    if (url.pathname === '/productions') {
      return Promise.resolve(json([{ id: '1', name: 'Renascer', description: 'desc', steps: STEPS }]));
    }
    if (url.pathname === '/scenes') {
      const stepText = url.searchParams.get('step');
      const matching = stored.filter(
        (scene) =>
          scene.productionId === url.searchParams.get('productionId') &&
          (stepText === null || (scene.step === Number(stepText) && scene.step <= STEP_COUNT)),
      );
      return Promise.resolve(
        world.loadFails
          ? new Response('<html>erro</html>', { status: 500 })
          : json(matching, 200, { 'X-Total-Count': String(matching.length) }),
      );
    }
    return Promise.resolve(json({}, 404));
  };
  vi.stubGlobal('fetch', vi.fn(answer));
  return writes;
};
