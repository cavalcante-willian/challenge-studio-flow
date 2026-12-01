import { describe, expect, it } from 'vitest';

import { SCENE_TITLE_MAX_LENGTH } from '@/domain/scene/title/SCENE_TITLE_MAX_LENGTH';

describe('domain · scene · title · SCENE_TITLE_MAX_LENGTH', () => {
  it('é de 80 caracteres', () => {
    expect(SCENE_TITLE_MAX_LENGTH).toBe(80);
  });
});
