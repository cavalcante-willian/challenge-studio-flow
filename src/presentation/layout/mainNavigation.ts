import { ClapperboardIcon } from 'lucide-react';

import { type NavigationItem } from '@/presentation/layout/NavigationItem';
import { layoutCopy } from '@/presentation/layout/layoutCopy';

/** Os destinos da navegação lateral, na ordem em que aparecem. */
export const mainNavigation: readonly NavigationItem[] = [
  { label: layoutCopy.productions, to: '/', icon: ClapperboardIcon },
];
