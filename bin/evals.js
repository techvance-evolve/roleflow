import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const valid = text => typeof text === 'string' && text.trim().length > 0;
const words = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

export function validate(cases) {
  if (!Array.isArray(cases) || !cases.length) throw Error('Empty suite');
  const ids = new Set();
  for (const c of cases) {
    if (!valid(c.id) || ids.has(c.id) || !/^rf_[a-z_]+$/.test(c.role) ||
        !valid(c.input) || !valid(c.decision) || !Array.isArray(c.signals) || !c.signals.length ||
        !c.signals.every(group => Array.isArray(group) && group.length && group.every(valid)) ||
        !Array.isArray(c.forbid ?? []) || !(c.forbid ?? []).every(valid)) throw Error('Invalid case ' + c.id);
    ids.add(c.id);
  }
  return cases;
}

export function score(cases, results) {
  validate(cases);
  if (!Array.isArray(results) || new Set(results.map(r => r.id)).size !== results.length ||
      results.some(r => !cases.some(c => c.id === r.id))) throw Error('Unknown or duplicated answer');
  const rows = cases.map(c => {
    const r = results.find(r => r.id === c.id);
    const answer = words(r?.reason ?? '');
    const missing = c.signals.filter(g => !g.some(s => answer.includes(words(s))));
    const forbidden = (c.forbid ?? []).filter(s => answer.includes(words(s)));
    const pass = r?.decision === c.decision && !missing.length && !forbidden.length;
    return { id: c.id, role: c.role, pass, decision: r?.decision ?? 'missing', missing, forbidden };
  });
  return { suite: digest(cases), total: rows.length, passed: rows.filter(r => r.pass).length, rows };
}

export function compare(base, candidate) {
  if (base.suite !== candidate.suite || !base.suite || !base.rows.length ||
      base.rows.length !== candidate.rows.length) throw Error('Different suites');
  const changes = base.rows.map((row, i) => {
    const next = candidate.rows[i];
    if (row.id !== next.id || row.role !== next.role) throw Error('Different cases');
    return { id: row.id, delta: Number(next.pass) - Number(row.pass) };
  });
  const improved = changes.filter(c => c.delta === 1).map(c => c.id);
  const regressions = changes.filter(c => c.delta === -1).map(c => c.id);
  return { improved, regressions, eligible: improved.length > 0 && !regressions.length };
}

export function evaluate([mode, file, answers, ...rest]) {
  const read = f => JSON.parse(readFileSync(f, 'utf8'));
  if (rest.length) throw Error('Extra arguments');
  const data = read(file);
  if (mode === 'compare') return compare(data, read(answers));
  if (mode === 'cases') return validate(data).map(({id, role, input}) => ({id, role, input}));
  if (mode === 'score') return score(data, read(answers));
  throw Error('Use eval cases|score|compare');
}
