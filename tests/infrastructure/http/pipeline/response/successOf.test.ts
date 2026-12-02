// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { successOf } from '@/infrastructure/http/pipeline/response/successOf';

import { jsonResponse, jsonResponseWithHeaders } from '@tests/support/http/responses';

describe('infrastructure · http · pipeline · response · successOf', () => {
  it('guarda o corpo já lido', () => {
    const body = [{ id: '1' }];
    expect(successOf(jsonResponse(body), body).body).toBe(body);
  });

  it('lê um cabeçalho da resposta, sem diferenciar a caixa', () => {
    const response = jsonResponseWithHeaders([], { 'X-Total-Count': '47' });
    expect(successOf(response, []).header('x-total-count')).toBe('47');
  });

  it('devolve null para um cabeçalho que não veio', () => {
    expect(successOf(jsonResponse([]), []).header('X-Total-Count')).toBeNull();
  });
});
