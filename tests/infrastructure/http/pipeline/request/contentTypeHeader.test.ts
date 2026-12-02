// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { contentTypeHeader } from '@/infrastructure/http/pipeline/request/contentTypeHeader';

import { anHttpRequest } from '@tests/support/factories/anHttpRequest';

describe('infrastructure · http · pipeline · request · contentTypeHeader', () => {
  it('declara JSON quando há corpo', () => {
    expect(contentTypeHeader(anHttpRequest({ body: { step: 3 } }))).toEqual({
      'Content-Type': 'application/json',
    });
  });

  it('não declara nada quando não há corpo', () => {
    expect(contentTypeHeader(anHttpRequest({ method: 'GET', body: undefined }))).toEqual({});
  });

  it.each([null, 0, '', false])(
    'declara JSON para o corpo %j: só `undefined` é sem corpo',
    (body) => {
      expect(contentTypeHeader(anHttpRequest({ body }))).toEqual({
        'Content-Type': 'application/json',
      });
    },
  );
});
