// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { maskSecretPatterns } from '@/infrastructure/log/mask/maskSecretPatterns';

// um JWT de mentira, montado de partes para o texto não parecer um segredo de verdade
const JWT = ['eyJcabecalho', 'carga', 'assinatura'].join('.');

describe('infrastructure · log · mask · maskSecretPatterns', () => {
  it.each([
    [
      'falhou ao chamar https://api.x/scenes?token=abc123&step=1',
      'falhou ao chamar https://api.x/scenes?token=***&step=1',
    ],
    ['https://api.x/scenes?step=1&api_key=zzz', 'https://api.x/scenes?step=1&api_key=***'],
    ['https://api.x/login?password=hunter2', 'https://api.x/login?password=***'],
  ])('mascara a credencial na consulta de uma URL: %s', (text, masked) => {
    expect(maskSecretPatterns(text)).toBe(masked);
  });

  it('mascara um cabeçalho Bearer, qualquer que seja a capitalização', () => {
    expect(maskSecretPatterns('Authorization: Bearer aaa.bbb.ccc')).toBe('Authorization: ***');
    expect(maskSecretPatterns('authorization: bearer aaa.bbb.ccc')).toBe('authorization: ***');
  });

  it('mascara um JWT solto no texto', () => {
    expect(maskSecretPatterns(`sessão ${JWT} expirada`)).toBe('sessão *** expirada');
  });

  it('mascara todas as ocorrências, e não só a primeira', () => {
    expect(maskSecretPatterns('a?token=1 b?token=2')).toBe('a?token=*** b?token=***');
  });

  it('deixa passar o texto inocente', () => {
    const text = 'cena movida da etapa 2 para a 3, com step=2 e token de volta';
    expect(maskSecretPatterns(text)).toBe(text);
  });

  it('não pega password=hunter2 solto no texto: é uma rede, e não uma garantia', () => {
    expect(maskSecretPatterns('falhou com password=hunter2 no corpo')).toBe(
      'falhou com password=hunter2 no corpo',
    );
  });

  it.each([
    ['Bearer', `Bearer ${' '.repeat(400_000)}`],
    ['JWT', `eyJ${'a.'.repeat(200_000)}`],
    ['consulta', `?token=${'&'.repeat(400_000)}`],
    ['texto longo', 'a'.repeat(400_000)],
  ])('termina rápido com um texto hostil de 400 mil caracteres (%s)', (_name, text) => {
    const startedAt = performance.now();
    maskSecretPatterns(text);
    expect(performance.now() - startedAt).toBeLessThan(500);
  });
});
