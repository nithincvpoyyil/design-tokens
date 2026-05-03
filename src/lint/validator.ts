import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { checkNamingConvention } from './rules/rule.naming-convention.js';
import { checkNoDuplicates } from './rules/rule.no-duplicates.js';
import { checkValidReferences } from './rules/rule.valid-references.js';
import { tokenSchema } from './schema.js';
import type { ZodError } from 'zod';

export interface LintError {
  rule: string;
  file: string;
  message: string;
}

export interface ValidationResult {
  errors: LintError[];
  filesChecked: number;
}

function collectJsonFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...collectJsonFiles(fullPath));
    } else if (entry.endsWith('.json')) {
      files.push(fullPath);
    }
  }
  return files;
}

function validateTokenNodes(
  node: Record<string, unknown>,
  path: string[],
  file: string,
  errors: LintError[]
): void {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    const currentPath = [...path, key];

    if (
      typeof value === 'object' &&
      value !== null &&
      '$type' in value &&
      '$value' in value
    ) {
      const result = tokenSchema.safeParse(value);
      if (!result.success) {
        const zodErr = result.error as ZodError;
        for (const issue of zodErr.issues) {
          errors.push({
            rule: 'schema',
            file,
            message: `Token "${currentPath.join('.')}" — ${issue.path.join('.')}: ${issue.message}`,
          });
        }
      }
    } else if (typeof value === 'object' && value !== null) {
      validateTokenNodes(value as Record<string, unknown>, currentPath, file, errors);
    }
  }
}

export async function validateTokenFiles(tokensDir: string): Promise<ValidationResult> {
  const errors: LintError[] = [];
  const jsonFiles = collectJsonFiles(tokensDir);
  const fileTokens: Array<{ file: string; tokens: Record<string, unknown> }> = [];

  for (const filePath of jsonFiles) {
    const relPath = relative(process.cwd(), filePath);
    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(filePath, 'utf-8'));
    } catch (err) {
      errors.push({ rule: 'parse', file: relPath, message: `Invalid JSON: ${String(err)}` });
      continue;
    }

    if (typeof parsed !== 'object' || parsed === null) {
      errors.push({ rule: 'parse', file: relPath, message: 'Token file must be a JSON object at the root.' });
      continue;
    }

    const tokens = parsed as Record<string, unknown>;
    fileTokens.push({ file: relPath, tokens });

    // Rule: naming convention
    errors.push(...checkNamingConvention(tokens, relPath));

    // Rule: schema validation per token node
    validateTokenNodes(tokens, [], relPath, errors);
  }

  // Cross-file rules
  errors.push(...checkNoDuplicates(fileTokens));
  errors.push(...checkValidReferences(fileTokens));

  return { errors, filesChecked: jsonFiles.length };
}
