import type { Config } from 'style-dictionary/types';
import type { BuildOptions, ColorScheme } from '../types/config.types.js';

export function createCssConfig(
  themeName: string,
  isDefault: boolean,
  colorScheme: ColorScheme,
  options: BuildOptions
): Config {
  const { tokensDir, outputDir, prefix } = options;
  const themeDir = `${tokensDir}/themes/${themeName}`;

  // Use `include` for primitives/semantic so SD can resolve references like
  // {color.gray.50} → var(--ds-color-gray-50) without re-emitting those tokens.
  // `source` selects only the matching scheme file (color.light.json or color.dark.json).
  return {
    include: [
      `${tokensDir}/primitive/**/*.json`,
      `${tokensDir}/semantic/**/*.json`,
    ],
    source: [
      `${themeDir}/**/*.${colorScheme}.json`,
    ],
    platforms: {
      css: {
        transformGroup: 'css',
        prefix,
        buildPath: `${outputDir}/css/`,
        files: [
          {
            destination: `themes/.tmp/${themeName}.${colorScheme}.css`,
            format: 'custom/css-root-host',
            options: {
              outputReferences: true,
              themeName,
              isDefault,
              colorScheme,
            },
          },
        ],
      },
    },
  };
}
