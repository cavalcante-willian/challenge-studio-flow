import { describe, expect, it } from 'vitest';

import { sceneTotalLoadingView } from '@/presentation/production/sceneTotalLoadingView';

describe('presentation · production · sceneTotalLoadingView', () => {
  it('é o total enquanto a contagem não chegou', () => {
    expect(sceneTotalLoadingView).toEqual({ kind: 'loading' });
  });
});
