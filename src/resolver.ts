export interface FeiUIResolverOptions {
  importStyle?: boolean;
}

export interface ComponentResolveResult {
  name: string;
  from: string;
  sideEffects?: string | string[];
}

export function FeiUIResolver(options: FeiUIResolverOptions = {}) {
  const { importStyle = true } = options;

  return {
    type: 'component' as const,
    resolve(name: string): ComponentResolveResult | undefined {
      if (/^F[A-Z]/.test(name)) {
        return {
          name,
          from: 'fei-ui',
          sideEffects: importStyle ? 'fei-ui/style.css' : undefined,
        };
      }
      return undefined;
    },
  };
}

export default FeiUIResolver;
