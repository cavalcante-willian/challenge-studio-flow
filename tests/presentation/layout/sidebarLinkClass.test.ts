import { describe, expect, it } from 'vitest';

import { sidebarLinkClass } from '@/presentation/layout/sidebarLinkClass';

describe('presentation · layout · sidebarLinkClass', () => {
  it('o link da página atual tem o destaque, e não a cor discreta', () => {
    const classes = sidebarLinkClass({ isActive: true });
    expect(classes).toContain('bg-primary text-primary-foreground');
    expect(classes).not.toContain('text-muted-foreground');
  });

  it('o outro link tem a cor discreta, e não o destaque', () => {
    const classes = sidebarLinkClass({ isActive: false });
    expect(classes).toContain('text-muted-foreground');
    expect(classes).not.toContain('bg-primary');
  });

  it.each([true, false])('com isActive=%s, o foco é visível e respeita o movimento', (isActive) => {
    const classes = sidebarLinkClass({ isActive });
    expect(classes).toContain('focus-visible:ring-2');
    expect(classes).toContain('motion-reduce:transition-none');
  });
});
