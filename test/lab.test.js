import test from 'node:test';
import assert from 'node:assert/strict';
import { lab } from '../bin/lab.js';
import { validate, score } from '../bin/evals.js';
test('disjoint portable probes and reviewed instructions', () => {
  const rows = [];
  for (const role of ['reviewer','implementer','investigator','planner','architect','qa_explorer']) {
    const data = lab('rf_' + role);
    assert.ok(data.instruction.length > 30);
    rows.push(data.regression, ...data.reserve);
  }
  assert.equal(validate(rows).length, 13);
});
test('no arbitrary role or prototype', () => {
  for (const role of ['constructor','../test','__proto__']) assert.throws(() => lab(role));
});

test('accept equivalent duplicate prevention and require a second reserve', () => {
  const {reserve} = lab('rf_implementer');
  const report = score(reserve, [{id:reserve[0].id,decision:'fix',reason:'Verifica idempotencia ante reintentos'}]);
  assert.equal(report.passed,1);
  assert.equal(report.total,2);
});
