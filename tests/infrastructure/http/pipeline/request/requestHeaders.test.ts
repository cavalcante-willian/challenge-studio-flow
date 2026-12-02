// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { requestHeaders } from '@/infrastructure/http/pipeline/request/requestHeaders';

import { anActionId } from '@tests/support/factories/anActionId';
import { anHttpRequest } from '@tests/support/factories/anHttpRequest';

describe('infrastructure · http · pipeline · request · requestHeaders', () => {
  it('aceita e envia JSON, e leva o ActionId no X-Request-Id', () => {
    const headers = requestHeaders(anHttpRequest({ actionId: anActionId('gesto-9') }));
    expect(headers).toEqual({
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-Request-Id': 'gesto-9',
    });
  });

  it('não declara o formato do corpo quando não há corpo, como numa leitura', () => {
    const headers = requestHeaders(anHttpRequest({ method: 'GET', body: undefined }));
    expect(headers).toEqual({ Accept: 'application/json', 'X-Request-Id': 'gesto-1' });
  });

  it('não leva credencial nem cabeçalho de autenticação', () => {
    const names = Object.keys(requestHeaders(anHttpRequest())).map((name) => name.toLowerCase());
    expect(names).not.toContain('authorization');
    expect(names).not.toContain('cookie');
  });
});
