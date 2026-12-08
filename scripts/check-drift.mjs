/**
 * Regenerates the whole Brand Kit from tokens.json and fails when a
 * platform-independent output (SVG, JSON, index.html) differs from the
 * committed tree, so stale vectors and portal data cannot reach Pages.
 *
 * Raster outputs (PNG, ICO, ICNS) are skipped on purpose: they are drawn
 * with system fonts and differ between Windows and Linux runners.
 */

import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '..');
const PATHSPECS = ['*.svg', '*.json', 'index.html'];
const IN_CI = process.env.GITHUB_ACTIONS === 'true';

/** Lists modified, deleted, or untracked files under the checked pathspecs. */
function changedOutputs() {
  const res = spawnSync('git', ['status', '--porcelain', '--untracked-files=all', '--', ...PATHSPECS], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (res.error) throw res.error;
  if (res.status !== 0) throw new Error(`git status failed: ${res.stderr.trim()}`);
  return res.stdout.split('\n').filter(Boolean);
}

function main() {
  const dirty = changedOutputs();
  if (dirty.length > 0) {
    console.error('Drift check needs committed SVG/JSON/index.html; commit or stash these first:');
    for (const line of dirty) console.error(`  ${line}`);
    process.exit(1);
  }

  const gen = spawnSync(process.execPath, ['run', join('scripts', 'generate.mjs')], {
    cwd: ROOT,
    stdio: 'inherit',
  });
  if (gen.error) throw gen.error;
  if (gen.status !== 0) process.exit(gen.status ?? 1);

  const drift = changedOutputs();
  if (drift.length > 0) {
    const msg = `${drift.length} generated file(s) are stale; run \`bun run generate\` on Windows and commit the result.`;
    console.error(IN_CI ? `::error title=Stale generated assets::${msg}` : msg);
    for (const line of drift) console.error(`  ${line}`);
    process.exit(1);
  }

  console.log(`Drift check OK: regenerated ${PATHSPECS.join(', ')} match the committed tree.`);
}

main();
