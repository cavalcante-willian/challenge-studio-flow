import { initialSceneState, sceneReducer } from '@legacy/reducers/scenes';
import { makeScene } from '@legacy/test/factories';
import { getStatusSelect, jsonResponse, mockFetch, renderModal } from '@legacy/test/helpers';
import { renderStudio } from '@legacy/test/studio';
import { screen } from '@testing-library/react';

import { type Studio, type Target, type World } from './Target';
import { alertsOnScreen, saveFromScreen, violationsOnScreen } from './studioDom';

const COLUMN_NAMES = [
  'Roteirizado',
  'Em pré-produção',
  'Em gravação',
  'Em pós-produção',
  'Finalizado',
];

const production = { id: '1', name: 'Renascer', description: 'desc' };
const noop = () => undefined;

/** O servidor de mentira do código original: lista tudo em `/scenes` e grava em `/scenes/:id`. */
const stubServer = (world: World) => {
  const writes: string[] = [];
  const answer = (url: string, init?: RequestInit): Promise<Response> => {
    const { pathname } = new URL(url);
    const method = init?.method ?? 'GET';
    if (method !== 'GET') {
      writes.push(method);
      return world.save === 'network-down'
        ? Promise.reject(new TypeError('Failed to fetch'))
        : Promise.resolve(jsonResponse({}, world.save === 'not-found' ? 404 : 200));
    }
    if (pathname === '/productions') return Promise.resolve(jsonResponse([production]));
    if (pathname === '/scenes') {
      return Promise.resolve(
        world.loadFails
          ? jsonResponse({}, 500)
          : jsonResponse(
              world.scenes.map(({ title, step }, index) =>
                makeScene({ id: String(index + 1), title, step }),
              ),
            ),
      );
    }
    return Promise.resolve(jsonResponse({}, 404));
  };
  mockFetch(answer);
  return writes;
};

/** Uma rejeição sem tratamento do código original não derruba a suíte: é o defeito D3. */
const swallowRejections = (): (() => void) => {
  process.on('unhandledRejection', noop);
  return () => process.off('unhandledRejection', noop);
};

let restore = noop;

/** O código original, extraído do histórico do git. Ainda tem os defeitos que a bateria descreve. */
export const legacyTarget: Target = {
  name: 'código original',
  knownDefects: [
    'B1-pula',
    'B1-volta',
    'B1-alem',
    'B2-oferta',
    'B2-ultima',
    'D1-verbo',
    'B5-erro-da-api',
    'D3-rede-caiu',
    'D10-erro-ao-carregar',
    'D16-acessibilidade',
  ],
  stepAfterMove: (from, to) =>
    sceneReducer(
      { ...initialSceneState, scenes: [makeScene({ id: '1', step: from })] },
      { type: 'MOVE_SCENE', payload: { id: '1', toStep: to } },
    ).scenes[0].step,
  stepOptions: (step) => {
    renderModal(makeScene({ step }));
    return Array.from(getStatusSelect().options).map((option) => option.textContent ?? '');
  },
  openStudio: async (world) => {
    const writes = stubServer(world);
    restore = swallowRejections();
    await renderStudio();
    const first = world.scenes[0]?.title ?? '';
    const studio: Studio = {
      // No original os títulos de coluna não são títulos de verdade: acha-se pelo texto
      columnLabels: () => COLUMN_NAMES.filter((name) => screen.queryByText(name) !== null),
      sceneTitles: () =>
        world.scenes.filter(({ title }) => screen.queryByText(title)).map(({ title }) => title),
      alerts: alertsOnScreen,
      violations: violationsOnScreen,
      saveFirstScene: () => saveFromScreen(first, () => writes.at(-1)),
    };
    return studio;
  },
  cleanup: () => {
    restore();
    restore = noop;
  },
};
