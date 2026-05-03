export interface ThemeConfig {
  name: string;
  isDefault?: boolean;
  label: string;
}

export interface TokensConfig {
  prefix: string;
  tokensDir: string;
  outputDir: string;
  themes?: ThemeConfig[];
}

export interface BuildOptions {
  prefix: string;
  tokensDir: string;
  outputDir: string;
  themes: ThemeConfig[];
}

export type ColorScheme = 'light' | 'dark';

/** @deprecated Use ColorScheme instead */
export type Theme = ColorScheme;
