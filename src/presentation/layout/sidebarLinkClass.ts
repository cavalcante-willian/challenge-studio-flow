import { cn } from '@/presentation/ui/cn';

/**
 * As classes de um link da navegação lateral: o link da página atual ganha o destaque, e os outros,
 * a cor discreta. O foco é visível nos dois.
 *
 * @param state - se o link é o da página atual
 * @returns o texto da classe
 */
export const sidebarLinkClass = ({ isActive }: { readonly isActive: boolean }): string =>
  cn(
    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium',
    'transition-colors motion-reduce:transition-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
    { 'bg-primary text-primary-foreground': isActive },
    { 'text-muted-foreground hover:bg-accent hover:text-accent-foreground': !isActive },
  );
