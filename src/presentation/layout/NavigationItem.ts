import { type LucideIcon } from 'lucide-react';

/** Um destino da navegação lateral. */
export interface NavigationItem {
  /** O texto do link, que também é o nome acessível dele. */
  readonly label: string;
  /** A rota do destino. */
  readonly to: string;
  /** O ícone, só decorativo: o texto diz o destino. */
  readonly icon: LucideIcon;
}
