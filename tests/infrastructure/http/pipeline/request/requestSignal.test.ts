// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { requestSignal } from '@/infrastructure/http/pipeline/request/requestSignal';

import { anHttpRequest } from '@tests/support/factories/anHttpRequest';

describe('infrastructure · http · pipeline · request · requestSignal', () => {
  it('sem sinal de quem pediu, devolve só o prazo: ainda não disparou', () => {
    const signal = requestSignal(anHttpRequest(), 5000);
    expect(signal.aborted).toBe(false);
  });

  it('sem sinal de quem pediu, dispara quando o prazo passa: TimeoutError', async () => {
    const signal = requestSignal(anHttpRequest(), 1);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(signal).toMatchObject({
      aborted: true,
      reason: expect.objectContaining({ name: 'TimeoutError' }) as unknown,
    });
  });

  it('com o sinal de quem pediu, aborta quando ele aborta, com o motivo AbortError', () => {
    const controller = new AbortController();
    const signal = requestSignal(anHttpRequest({ signal: controller.signal }), 5000);
    expect(signal.aborted).toBe(false);
    controller.abort();
    expect(signal).toMatchObject({
      aborted: true,
      reason: expect.objectContaining({ name: 'AbortError' }) as unknown,
    });
  });

  it('com o sinal de quem pediu, o prazo continua valendo', async () => {
    const controller = new AbortController();
    const signal = requestSignal(anHttpRequest({ signal: controller.signal }), 1);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(signal).toMatchObject({
      aborted: true,
      reason: expect.objectContaining({ name: 'TimeoutError' }) as unknown,
    });
  });

  it('já nasce abortado quando o sinal de quem pediu já estava abortado', () => {
    const signal = requestSignal(anHttpRequest({ signal: AbortSignal.abort() }), 5000);
    expect(signal.aborted).toBe(true);
  });
});
