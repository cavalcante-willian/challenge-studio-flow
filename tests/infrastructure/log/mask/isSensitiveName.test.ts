// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { isSensitiveName } from '@/infrastructure/log/mask/isSensitiveName';

describe('infrastructure · log · mask · isSensitiveName', () => {
  it.each(['token', 'password', 'senha', 'secret', 'authorization', 'cookie', 'email', 'apikey'])(
    'reconhece %s',
    (name) => {
      expect(isSensitiveName(name)).toBe(true);
    },
  );

  it.each(['Token', 'PASSWORD', 'Authorization', 'Cookie'])(
    'reconhece %s, qualquer que seja a capitalização',
    (name) => {
      expect(isSensitiveName(name)).toBe(true);
    },
  );

  it.each(['apiKey', 'api_key', 'api-key', 'API_KEY'])(
    'reconhece %s, com ou sem separador',
    (name) => {
      expect(isSensitiveName(name)).toBe(true);
    },
  );

  it.each(['actionId', 'sceneId', 'step', 'status', 't', 'tokenCount'])(
    'não reconhece %s',
    (name) => {
      expect(isSensitiveName(name)).toBe(false);
    },
  );
});
