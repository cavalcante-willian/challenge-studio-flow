// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { buildUrl } from '@/infrastructure/http/pipeline/request/buildUrl';

describe('infrastructure · http · pipeline · request · buildUrl', () => {
  it('junta a base sem caminho e a rota', () => {
    expect(buildUrl('http://localhost:3001', '/scenes/7')).toBe('http://localhost:3001/scenes/7');
  });

  it('preserva o caminho da base, como a versão da API', () => {
    expect(buildUrl('https://api.exemplo.com/v1', '/scenes/7')).toBe(
      'https://api.exemplo.com/v1/scenes/7',
    );
  });

  it('dá o mesmo resultado com ou sem a barra final na base', () => {
    expect(buildUrl('https://api.exemplo.com/v1/', '/scenes/7')).toBe(
      buildUrl('https://api.exemplo.com/v1', '/scenes/7'),
    );
  });

  it('dá o mesmo resultado com ou sem a barra inicial na rota', () => {
    expect(buildUrl('http://localhost:3001', 'scenes/7')).toBe(
      buildUrl('http://localhost:3001', '/scenes/7'),
    );
  });

  it('mantém um segmento já codificado, sem codificar de novo', () => {
    expect(buildUrl('http://localhost:3001', '/scenes/a%2Fb')).toBe(
      'http://localhost:3001/scenes/a%2Fb',
    );
  });
});
