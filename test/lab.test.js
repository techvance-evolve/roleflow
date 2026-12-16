import test from 'node:test';
import assert from 'node:assert/strict';
import { lab } from '../bin/lab.js';
import { validate } from '../bin/evals.js';
test('disjoint portable probes and reviewed instructions', () => {
  const rows = [];
  for (const role of ['reviewer','implementer','investigator','planner','architect','qa_explorer']) {
    const data = lab('rf_' + role);
    assert.ok(data.instruction.length > 30);
    rows.push(data.regression, ...data.reserve);
  }
  assert.equal(validate(rows).length, 12);
});
test('no arbitrary role or prototype', () => {
  for (const role of ['constructor','../test','__proto__']) assert.throws(() => lab(role));
});
