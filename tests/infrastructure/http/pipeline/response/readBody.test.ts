// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { readBody } from '@/infrastructure/http/pipeline/response/readBody';

import { htmlResponse, jsonResponse } from '@tests/support/http/responses';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · http · pipeline · response · readBody', () => {
  it.each([
    ['um objeto', { id: '7', step: 3 }],
    ['uma lista', [1, 2]],
    ['null', null],
    ['um número', 3],
  ])('entrega %s como unknown, sem interpretar', async (_what, body) => {
    expect(outcomeOf(await readBody(jsonResponse(body)))).toEqual({ value: body });
  });

  it('devolve MalformedResponse quando o corpo não é JSON', async () => {
    expect(outcomeOf(await readBody(htmlResponse(200)))).toEqual({
      error: malformedResponseError(),
    });
  });

  it('devolve MalformedResponse quando o corpo está vazio', async () => {
    expect(outcomeOf(await readBody(new Response('', { status: 200 })))).toEqual({
      error: malformedResponseError(),
    });
  });

  it('não leva o texto do corpo para o erro', async () => {
    const result = outcomeOf(await readBody(htmlResponse(200)));
    expect(JSON.stringify(result)).not.toContain('/srv/api');
  });
});
