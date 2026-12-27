import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(join(root, file), 'utf8');

test('the charter copies in README.md and AGENTS.md match CHARTER.md', () => {
  const result = spawnSync(process.execPath, ['scripts/sync-charter.mjs', '--check'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);

  // Checked separately from the script, so a bug in it cannot hide a difference.
  const plain = (text) => text.replace(/^#+ /gm, '').trim();
  const charter = plain(read('CHARTER.md'));
  for (const file of ['README.md', 'AGENTS.md']) {
    assert.ok(plain(read(file)).includes(charter), `${file} holds the whole charter`);
  }
});

test('the npm package ships the charter and not the maintainer notes', () => {
  const output = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
    cwd: root,
    encoding: 'utf8',
  });
  const files = JSON.parse(output)[0].files.map((file) => file.path);
  for (const file of ['CHARTER.md', 'CHANGELOG.md', 'bin/check.js', 'bin/setup.js', 'dist/styles.css']) {
    assert.ok(files.includes(file), `${file} is shipped`);
  }
  assert.ok(!files.includes('AGENTS.md'));
  assert.ok(!files.some((file) => file.includes('.env')));
});

test('the version is the same everywhere', () => {
  const { version } = JSON.parse(read('package.json'));
  const lock = JSON.parse(read('package-lock.json'));
  assert.equal(lock.version, version);
  assert.equal(lock.packages[''].version, version);
  assert.ok(read('src/version.ts').includes(`'${version}'`));
  assert.ok(read('CHANGELOG.md').includes(`## ${version}`));
});
