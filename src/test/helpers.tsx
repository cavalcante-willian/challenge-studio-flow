import { render } from '@testing-library/react';
import { vi } from 'vitest';

import { Modal } from '@/components/modal';
import { type Scene } from '@/reducers/scenes';

import { makeScene } from './factories';

export const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export const mockFetch = (impl: (url: string, init?: RequestInit) => Promise<Response>) => {
  const fn = vi.fn(impl);
  vi.stubGlobal('fetch', fn);
  return fn;
};

export const renderModal = (scene: Scene = makeScene()) => {
  const onClose = vi.fn();
  const onUpdate = vi.fn<(scene: Scene) => void>();
  const utils = render(<Modal isOpen onClose={onClose} scene={scene} onUpdate={onUpdate} />);
  return { onClose, onUpdate, ...utils };
};

const DATE_INPUT = 'input[type="date"]';

export const getDateInput = () =>
  document.querySelector<HTMLInputElement>(DATE_INPUT) as HTMLInputElement;

export const getStatusSelect = () => document.querySelector('select') as HTMLSelectElement;

/** Evita que uma rejeição não tratada do código sob teste derrube a suíte (testes de D3). */
export const swallowUnhandledRejections = () => {
  const noop = () => {};
  process.on('unhandledRejection', noop);
  return () => process.off('unhandledRejection', noop);
};
