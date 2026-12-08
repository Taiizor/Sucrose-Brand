/**
 * Regenerates the whole Brand Kit from tokens.json and fails when any output
 * (SVG, PNG, ICO, ICNS, JSON, index.html) differs from the committed tree, so
 * stale assets cannot reach Pages or a release. Rendering only uses the fonts
 * in `fonts/`, which makes the output identical on Windows, macOS, and Linux.
 */

import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '..');
const IN_CI = process.env.GITHUB_ACTIONS === 'true';

/** Lists modified, deleted, or untracked files anywhere in the working tree. */
function changedFiles() {
  const res = spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (res.error) throw res.error;
  if (res.status !== 0) throw new Error(`git status failed: ${res.stderr.trim()}`);
  return res.stdout.split('\n').filter(Boolean);
}

function main() {
  const dirty = changedFiles();
  if (dirty.length > 0) {
    console.error('Drift check needs a clean working tree; commit or stash these first:');
    for (const line of dirty) console.error(`  ${line}`);
    process.exit(1);
  }

  const gen = spawnSync(process.execPath, ['run', join('scripts', 'generate.mjs')], {
    cwd: ROOT,
    stdio: 'inherit',
  });
  if (gen.error) throw gen.error;
  if (gen.status !== 0) process.exit(gen.status ?? 1);

  const drift = changedFiles();
  if (drift.length > 0) {
    const msg = `${drift.length} generated file(s) are stale; run \`bun run generate\` and commit the result.`;
    console.error(IN_CI ? `::error title=Stale generated assets::${msg}` : msg);
    for (const line of drift) console.error(`  ${line}`);
    process.exit(1);
  }

  console.log('Drift check OK: regenerated assets match the committed tree.');
}

main();
