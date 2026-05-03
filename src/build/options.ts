import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { BuildOptions, ThemeConfig, TokensConfig } from '../types/config.types.js';

const CONFIG_FILE = 'tokens.config.json';
const DEFAULTS: TokensConfig = {
  prefix: '',
  tokensDir: 'src/tokens',
  outputDir: 'tokens-dist',
};

const DEFAULT_THEMES: ThemeConfig[] = [
  { name: 'brand-default', isDefault: true, label: 'Brand Default' },
];

function readConfigFile(): Partial<TokensConfig> {
  const configPath = resolve(process.cwd(), CONFIG_FILE);
  if (!existsSync(configPath)) return {};
  try {
    const raw = readFileSync(configPath, 'utf-8');
    return JSON.parse(raw) as Partial<TokensConfig>;
  } catch {
    console.warn(`[tokens] Warning: Could not parse ${CONFIG_FILE}`);
    return {};
  }
}

function parseCliArgs(): Partial<Pick<BuildOptions, 'prefix'>> {
  const args = process.argv.slice(2);
  const result: Partial<Pick<BuildOptions, 'prefix'>> = {};
  for (const arg of args) {
    const match = arg.match(/^--prefix=(.+)$/);
    if (match?.[1] !== undefined) {
      result.prefix = match[1];
    }
  }
  return result;
}

export function resolveOptions(): BuildOptions {
  const fileConfig = readConfigFile();
  const envPrefix = process.env['TOKENS_PREFIX'];
  const cliArgs = parseCliArgs();

  const prefix =
    cliArgs.prefix ??
    envPrefix ??
    fileConfig.prefix ??
    DEFAULTS.prefix;

  return {
    prefix,
    tokensDir: fileConfig.tokensDir ?? DEFAULTS.tokensDir,
    outputDir: fileConfig.outputDir ?? DEFAULTS.outputDir,
    themes: fileConfig.themes ?? DEFAULT_THEMES,
  };
}
