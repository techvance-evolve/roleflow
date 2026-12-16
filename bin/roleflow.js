#!/usr/bin/env node
import { lab } from "./lab.js";
import { triage } from './triage.js';
import { evaluate } from './evals.js';
import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const { version } = JSON.parse(read('package.json'));
const agents = ['explorer', 'planner', 'implementer', 'reviewer', 'architect', 'qa-explorer', 'investigator'];
const skills = ['roleflow', 'create-task', 'pr-review', 'resolve-conflicts', 'triage-findings'];
const assets = [
  ...agents.map(role => ['.codex', 'agents/rf-' + role + '.toml']),
  ...skills.map(name => ['.agents', 'skills/' + name + '/SKILL.md'])
];
const hash = text => createHash('sha256').update(text).digest('hex');
const manifest = '.codex/roleflow.json';

// Never follow a project symlink when installing or removing templates.
function existing(file) {
  let current = process.cwd();
  for (const part of file.split('/')) {
    current = join(current, part);
    const stat = lstatSync(current, { throwIfNoEntry: false });
    if (!stat) return null;
    if (stat.isSymbolicLink()) throw Error('Enlace simbólico: ' + file);
    if (current === join(process.cwd(), file) && (!stat.isFile() || stat.nlink !== 1)) {
      throw Error('Destino no válido: ' + file);
    }
  }
  return readFileSync(file, 'utf8');
}

function main([command, flag, ...extra]) {
  if (command === "lab" && !extra.length) return console.log(JSON.stringify(lab(flag)));
  if (command === 'triage' && !flag) return console.log(JSON.stringify(triage()));
  if (command === 'eval') return console.log(JSON.stringify(evaluate([flag, ...extra])));
  if (!command || command === '--help') {
    console.log('roleflow triage');
    console.log('roleflow eval cases suite.json | score suite.json answers.json | compare before.json after.json');
    console.log('roleflow install|check|remove [--dry-run]  (desde la raíz del proyecto)');
    return;
  }
  if (command === '--version') return console.log(version);
  if (!['install', 'check', 'remove'].includes(command) ||
      (flag !== undefined && flag !== '--dry-run') || extra.length) {
    throw Error('Uso incorrecto. Consulta roleflow --help');
  }

  const raw = existing(manifest);
  const previous = raw === null ? null : JSON.parse(raw);
  if (raw !== null && (previous?.name !== 'roleflow' || !previous.files)) {
    throw Error('Manifiesto desconocido: ' + manifest);
  }
  const next = { name: 'roleflow', version, files: {} };
  const changes = [];
  const conflicts = [];

  // Preflight the entire set before changing anything. Never take paths from the manifest.
  for (const [base, source] of assets) {
    const path = base + '/' + source;
    const content = read(source);
    const current = existing(path);
    const priorHash = previous?.files[path];
    next.files[path] = hash(content);
    if (current !== null && (!priorHash || hash(current) !== priorHash)) {
      conflicts.push(path);
    } else if (command === 'remove') {
      if (current !== null) changes.push({ path, content: null });
    } else if (current !== content) {
      changes.push({ path, content, create: current === null });
    }
  }

  if (conflicts.length) throw Error('Archivos locales protegidos: ' + conflicts.join(', '));
  const serialized = JSON.stringify(next, null, 2) + '\n';
  const desired = command === 'remove' ? null : serialized;
  if (desired !== raw) changes.push({ path: manifest, content: desired, create: raw === null });
  for (const { path, content, create } of changes) {
    console.log(content === null ? '-' : '+', path);
    if (flag || command === 'check') continue;
    if (content === null) unlinkSync(path);
    else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, content, { flag: create ? 'wx' : 'w' });
    }
  }
  if (command === 'check' && changes.length) throw Error('Instalación incompleta o desactualizada');
  console.log('Roleflow ' + version + ' · ' + changes.length + ' cambios' +
    (flag ? ' previstos' : ''));
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error('roleflow:', error.message);
  process.exitCode = 1;
}
