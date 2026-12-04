import { describe, expect, it } from 'vitest';

import { studioHeadingOf } from '@/presentation/app/studioHeadingOf';
import { layoutCopy } from '@/presentation/layout/layoutCopy';

import { aProduction } from '@tests/support/factories/aProduction';

describe('presentation · app · studioHeadingOf', () => {
  it('com uma produção, o título é o nome dela', () => {
    expect(studioHeadingOf([aProduction({ name: 'Pantanal' })])).toBe('Pantanal');
  });

  it('sem produção, o título é o nome da página', () => {
    expect(studioHeadingOf([])).toBe(layoutCopy.studio);
  });
});
