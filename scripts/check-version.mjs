/**
 * Checks that the release version is consistent: package.json `version` must
 * equal tokens.json `meta.version`, and a release tag (`--tag=v1.2.3`, or the
 * tag a GitHub Actions run was started for) must be `v` plus that version.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '..');

/** Returns the version problems for an optional release tag; empty means consistent. */
export function versionErrors(tag = null) {
  const pkgVersion = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
  const tokensVersion = JSON.parse(readFileSync(join(ROOT, 'tokens.json'), 'utf8')).meta.version;
  const errors = [];
  if (pkgVersion !== tokensVersion) {
    errors.push(`package.json version "${pkgVersion}" differs from tokens.json meta.version "${tokensVersion}"`);
  }
  if (tag && tag !== `v${tokensVersion}`) {
    errors.push(`Tag "${tag}" does not match tokens.json meta.version (expected "v${tokensVersion}")`);
  }
  return errors;
}

function main() {
  const arg = process.argv.find((a) => a.startsWith('--tag='));
  const tag = arg ? arg.slice('--tag='.length) : process.env.GITHUB_REF_TYPE === 'tag' ? process.env.GITHUB_REF_NAME : null;
  const errors = versionErrors(tag);
  if (errors.length > 0) {
    for (const err of errors) console.error(process.env.GITHUB_ACTIONS === 'true' ? `::error::${err}` : err);
    process.exit(1);
  }
  const version = JSON.parse(readFileSync(join(ROOT, 'tokens.json'), 'utf8')).meta.version;
  console.log(`Version OK: ${version}${tag ? ` (tag ${tag})` : ''}`);
}

if (import.meta.main) main();
