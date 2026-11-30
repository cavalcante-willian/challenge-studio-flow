/** As cinco camadas de `src/`, da mais interna para a mais externa. */
export const LAYERS = [
  'domain',
  'application',
  'infrastructure',
  'presentation',
  'composition',
] as const;

export type Layer = (typeof LAYERS)[number];

/** Camadas que cada camada pode importar: as dependências só fluem para dentro. */
export const ALLOWED_LAYERS: Record<Layer, readonly Layer[]> = {
  domain: [],
  application: ['domain'],
  infrastructure: ['domain', 'application'],
  presentation: ['domain', 'application'],
  composition: ['domain', 'application', 'infrastructure', 'presentation'],
};

type PackageRule = (name: string) => boolean;

const none: PackageRule = () => false;
const any: PackageRule = () => true;
const oneOf =
  (prefixes: readonly string[]): PackageRule =>
  (name) =>
    prefixes.some((prefix) => name === prefix || name.startsWith(`${prefix}/`));

const INTERFACE_PACKAGES = [
  'react',
  'react-dom',
  'react-router-dom',
  '@dnd-kit',
  '@headlessui/react',
  'lucide-react',
  'clsx',
  'class-variance-authority',
  'tailwind-merge',
];

/**
 * Pacotes que cada camada pode importar. Domínio, aplicação e infraestrutura não importam
 * nenhum: só o que a linguagem e o navegador oferecem.
 */
export const ALLOWED_PACKAGES: Record<Layer, PackageRule> = {
  domain: none,
  application: none,
  infrastructure: none,
  presentation: oneOf(INTERFACE_PACKAGES),
  composition: any,
};
