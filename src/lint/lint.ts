#!/usr/bin/env node
import { resolveOptions } from '../build/options.js';
import { validateTokenFiles } from './validator.js';

const options = resolveOptions();
const { errors, filesChecked } = await validateTokenFiles(options.tokensDir);

if (errors.length > 0) {
  console.error(`\n[tokens lint] Found ${errors.length} error(s) across ${filesChecked} file(s):\n`);
  for (const err of errors) {
    console.error(`  [${err.rule}] ${err.file}`);
    console.error(`    ${err.message}\n`);
  }
  process.exit(1);
}

console.log(`[tokens lint] All ${filesChecked} token file(s) are valid.`);
