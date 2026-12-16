import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = fileURLToPath(new URL('../bin/roleflow.js', import.meta.url));
const reviewer = '.codex/agents/rf-reviewer.toml';
const manifest = '.codex/roleflow.json';
function project(t) {
  const root = mkdtempSync(join(tmpdir(), 'rf-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function run(args, status = 0) {
    const result = spawnSync(process.execPath, [cli, ...args.split(' ')], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, status, result.stderr + result.stdout);
    return result.stdout;
  }
  return { root, run, path: file => join(root, file) };
}

test('previews, bad flags and checks never write', t => {
  const { root, run } = project(t);
  run('install --dry-run');
  run('install --force', 1);
  run('check', 1);
  assert.deepEqual(readdirSync(root), []);
});

test('installs seven agents and five skills, repeats, removes only its own files', t => {
  const { path, run } = project(t);
  mkdirSync(path('.codex'));
  writeFileSync(path('.codex/config.toml'), '# personal');
  run('install');
  run('check');
  assert.match(run('install'), /0 cambios/);
  assert.equal(readdirSync(path('.codex/agents')).length, 7);
  assert.match(readFileSync(path('.codex/agents/rf-investigator.toml'), 'utf8'), /name = "rf_investigator"/);
  assert.match(readFileSync(path('.codex/agents/rf-qa-explorer.toml'), 'utf8'), /name = "rf_qa_explorer"/);
  assert.equal(readdirSync(path('.agents/skills')).length, 5);
  assert.match(readFileSync(path(reviewer), 'utf8'), /name = "rf_reviewer"/);
  run('remove --dry-run');
  run('check');
  run('remove');
  run('remove');
  assert.equal(existsSync(path(reviewer)), false);
  assert.equal(existsSync(path(manifest)), false);
  assert.equal(readFileSync(path('.codex/config.toml'), 'utf8'), '# personal');
});

test('refuses edits before making partial changes', t => {
  const { path, run } = project(t);
  run('install');
  rmSync(path(reviewer));
  writeFileSync(path('.agents/skills/resolve-conflicts/SKILL.md'), 'personal');
  for (const op of ['check', 'install', 'remove']) run(op, 1);
  assert.equal(existsSync(path(reviewer)), false);
  assert.equal(readdirSync(path('.codex/agents')).length, 6);
});

test('repairs missing files and upgrades an older manifest', t => {
  const { path, run } = project(t);
  run('install');
  rmSync(path(reviewer));
  const info = JSON.parse(readFileSync(path(manifest)));
  info.version = '1.9.9';
  writeFileSync(path(manifest), JSON.stringify(info));
  run('check', 1);
  run('install');
  run('check');
  assert.equal(JSON.parse(readFileSync(path(manifest))).version, run('--version').trim());
});

test('does not adopt existing files or a foreign manifest', t => {
  const { path, run } = project(t);
  mkdirSync(path('.codex/agents'), { recursive: true });
  writeFileSync(path(reviewer), 'personal');
  run('install', 1);
  assert.equal(readFileSync(path(reviewer), 'utf8'), 'personal');
  writeFileSync(path(manifest), '{}');
  run('remove', 1);
});

test('rejects symlink destinations', t => {
  const { path, run } = project(t);
  mkdirSync(path('other'));
  symlinkSync(path('other'), path('.agents'), 'dir');
  run('install', 1);
  assert.deepEqual(readdirSync(path('other')), []);
  assert.equal(existsSync(path('.codex')), false);
});
