import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import StyleDictionary from 'style-dictionary';
import { cssRootHostFormat }   from '../formats/format.css-root-host.js';
import { sassVarsFormat }       from '../formats/format.sass-vars.js';
import { typescriptFormat }     from '../formats/format.typescript.js';
import { tailwindConfigFormat } from '../formats/format.tailwind-config.js';
import { resolveOptions }       from './options.js';
import { createCssBaseConfig }  from '../config/sd.css-base.config.js';
import { createCssConfig }      from '../config/sd.css.config.js';
import { createSassConfig }     from '../config/sd.sass.config.js';
import { createTypescriptConfig }     from '../config/sd.typescript.config.js';
import { createTailwindConfigConfig } from '../config/sd.tailwind-config.config.js';
import type { BuildOptions } from '../types/config.types.js';

StyleDictionary.registerFormat(cssRootHostFormat);
StyleDictionary.registerFormat(sassVarsFormat);
StyleDictionary.registerFormat(typescriptFormat);
StyleDictionary.registerFormat(tailwindConfigFormat);

async function buildThemeCss(
  themeName: string,
  isDefault: boolean,
  options: BuildOptions
): Promise<void> {
  const { outputDir } = options;
  const tmpDir = join(outputDir, 'css', 'themes', '.tmp');
  mkdirSync(tmpDir, { recursive: true });

  await Promise.all([
    (async () => {
      const sd = new StyleDictionary(createCssConfig(themeName, isDefault, 'light', options));
      await sd.buildAllPlatforms();
    })(),
    (async () => {
      const sd = new StyleDictionary(createCssConfig(themeName, isDefault, 'dark', options));
      await sd.buildAllPlatforms();
    })(),
  ]);

  const lightContent = readFileSync(join(tmpDir, `${themeName}.light.css`), 'utf-8');
  const darkContent  = readFileSync(join(tmpDir, `${themeName}.dark.css`),  'utf-8');

  const finalDir = join(outputDir, 'css', 'themes');
  mkdirSync(finalDir, { recursive: true });
  writeFileSync(join(finalDir, `${themeName}.css`), `${lightContent}\n${darkContent}`, 'utf-8');

  rmSync(join(tmpDir, `${themeName}.light.css`));
  rmSync(join(tmpDir, `${themeName}.dark.css`));
}

async function build(): Promise<void> {
  const options = resolveOptions();
  const { tokensDir, outputDir, themes } = options;

  console.log(`[tokens build] Starting...`);
  console.log(`  tokensDir: ${tokensDir}`);
  console.log(`  outputDir: ${outputDir}`);
  console.log(`  themes:    ${themes.map(t => t.name).join(', ')}`);
  console.log('');

  const staticBuilds = [
    { label: 'CSS base',        config: createCssBaseConfig(options) },
    { label: 'Sass',            config: createSassConfig(options) },
    { label: 'TypeScript',      config: createTypescriptConfig(options) },
    { label: 'Tailwind config', config: createTailwindConfigConfig(options) },
  ];

  const staticResults = await Promise.allSettled(
    staticBuilds.map(async ({ label, config }) => {
      const sd = new StyleDictionary(config);
      await sd.buildAllPlatforms();
      console.log(`  ✓ ${label}`);
    })
  );

  const themeResults = await Promise.allSettled(
    themes.map(async ({ name, isDefault = false }) => {
      await buildThemeCss(name, isDefault, options);
      console.log(`  ✓ CSS theme: ${name} (light + dark)`);
    })
  );

  const failures = [
    ...staticResults.map((r, i) => ({ r, label: staticBuilds[i]?.label ?? '' })),
    ...themeResults.map((r, i) => ({ r, label: `theme: ${themes[i]?.name ?? ''}` })),
  ].filter(({ r }) => r.status === 'rejected');

  if (failures.length > 0) {
    console.error('\n[tokens build] Errors:');
    for (const { label, r } of failures) {
      console.error(`  ✗ ${label}: ${String(r.status === 'rejected' ? r.reason : '')}`);
    }
    process.exit(1);
  }

  const total = staticBuilds.length + themes.length;
  console.log(`\n[tokens build] Done. ${total} outputs generated.`);
}

build().catch((err: unknown) => {
  console.error('[tokens build] Fatal:', err);
  process.exit(1);
});
