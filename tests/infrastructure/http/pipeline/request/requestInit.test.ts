// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { requestHeaders } from '@/infrastructure/http/pipeline/request/requestHeaders';
import { requestInit } from '@/infrastructure/http/pipeline/request/requestInit';

import { anHttpRequest } from '@tests/support/factories/anHttpRequest';

describe('infrastructure · http · pipeline · request · requestInit', () => {
  it('leva o verbo, os cabeçalhos e o corpo serializado como JSON', () => {
    const request = anHttpRequest({ body: { step: 3, position: 2048 } });
    const init = requestInit(request, 5000);
    expect(init.method).toBe('PATCH');
    expect(init.headers).toEqual(requestHeaders(request));
    expect(init.body).toBe('{"step":3,"position":2048}');
  });

  it('numa leitura, leva o verbo e nenhum corpo', () => {
    const init = requestInit(anHttpRequest({ method: 'GET', body: undefined }), 5000);
    expect(init).toMatchObject({ method: 'GET', body: undefined });
  });

  it('não envia credencial', () => {
    expect(requestInit(anHttpRequest(), 5000).credentials).toBe('omit');
  });

  it('põe um prazo na requisição: o sinal ainda não disparou', () => {
    const { signal } = requestInit(anHttpRequest(), 5000);
    expect(signal).toBeInstanceOf(AbortSignal);
    expect(signal?.aborted).toBe(false);
  });

  it('aborta o sinal da requisição quando quem pediu cancela', () => {
    const controller = new AbortController();
    const init = requestInit(anHttpRequest({ signal: controller.signal }), 5000);
    controller.abort();
    expect(init.signal?.aborted).toBe(true);
  });

  it('dispara o sinal quando o prazo passa, com o motivo TimeoutError', async () => {
    const init = requestInit(anHttpRequest(), 1);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(init.signal).toMatchObject({
      aborted: true,
      reason: expect.objectContaining({ name: 'TimeoutError' }) as unknown,
    });
  });
});
