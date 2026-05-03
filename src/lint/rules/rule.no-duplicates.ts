import { basename } from 'node:path';
import type { LintError } from '../validator.js';

function flattenTokenPaths(
  node: Record<string, unknown>,
  prefix: string[] = []
): string[] {
  const paths: string[] = [];
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    const currentPath = [...prefix, key];
    if (
      typeof value === 'object' &&
      value !== null &&
      '$type' in value &&
      '$value' in value
    ) {
      paths.push(currentPath.join('.'));
    } else if (typeof value === 'object' && value !== null) {
      paths.push(...flattenTokenPaths(value as Record<string, unknown>, currentPath));
    }
  }
  return paths;
}

function isThemePair(fileA: string, fileB: string): boolean {
  // Files in different theme subdirectories — cross-theme duplicates are expected and allowed
  const themeRe = /[/\\]themes[/\\]([^/\\]+)[/\\]/;
  const mA = themeRe.exec(fileA);
  const mB = themeRe.exec(fileB);
  if (mA && mB && mA[1] !== mB[1]) return true;

  // Files in different directories that aren't both under themes/
  const dirA = fileA.includes('/') ? fileA.slice(0, fileA.lastIndexOf('/')) : '';
  const dirB = fileB.includes('/') ? fileB.slice(0, fileB.lastIndexOf('/')) : '';
  if (dirA !== dirB) return false;

  // Same directory: allow light/dark suffix pairs of the same base filename
  // Handles: color.json vs color.dark.json, color.light.json vs color.dark.json, etc.
  const stripSuffix = (f: string): string =>
    basename(f)
      .replace(/\.light\.json$/, '')
      .replace(/\.dark\.json$/, '')
      .replace(/\.json$/, '');

  return stripSuffix(fileA) === stripSuffix(fileB);
}

export function checkNoDuplicates(
  fileTokens: Array<{ file: string; tokens: Record<string, unknown> }>
): LintError[] {
  const errors: LintError[] = [];
  const seen = new Map<string, string>(); // path -> first file

  for (const { file, tokens } of fileTokens) {
    const paths = flattenTokenPaths(tokens);
    for (const path of paths) {
      const firstFile = seen.get(path);
      if (firstFile !== undefined) {
        // Skip duplicates that are intentional: light/dark pairs or cross-theme files
        if (!isThemePair(file, firstFile)) {
          errors.push({
            rule: 'no-duplicates',
            file,
            message: `Duplicate token path "${path}" also defined in "${firstFile}".`,
          });
        }
      } else {
        seen.set(path, file);
      }
    }
  }

  return errors;
}
