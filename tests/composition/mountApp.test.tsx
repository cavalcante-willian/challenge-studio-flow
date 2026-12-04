import { act } from 'react';

import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { mountApp } from '@/composition/mountApp';
import { appCopy } from '@/presentation/app/appCopy';
import { layoutCopy } from '@/presentation/layout/layoutCopy';

import { globalErrorTargetFake } from '@tests/fakes/globalErrorTargetFake';

const mounted = (source: Record<string, unknown>) => {
  const target = globalErrorTargetFake();
  const container = document.body.appendChild(document.createElement('div'));
  act(() => mountApp(target, container, source));
  return target;
};

describe('composition · mountApp', () => {
  it('com um ambiente válido, mostra a aplicação e instala a captura global', () => {
    const target = mounted({ MODE: 'test', VITE_API_URL: 'http://api.test' });
    expect(screen.getByRole('banner')).toHaveTextContent(layoutCopy.brand);
    expect(target.listened).toEqual(['error', 'unhandledrejection']);
  });

  it('com um ambiente inválido, mostra que a aplicação não pôde subir e não instala nada', () => {
    const target = mounted({ MODE: 'test' });
    expect(
      screen.getByRole('heading', { level: 1, name: appCopy.startupFailureTitle }),
    ).toBeVisible();
    expect(target.listened).toEqual([]);
  });
});
