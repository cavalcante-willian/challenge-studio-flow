import { describe, expect, it, vi } from 'vitest';

import { reloadPage } from '@/presentation/app/reloadPage';

describe('presentation · app · reloadPage', () => {
  it('pede ao navegador que recarregue a página', () => {
    const reload = vi.fn();
    vi.stubGlobal('location', { reload });
    reloadPage();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
