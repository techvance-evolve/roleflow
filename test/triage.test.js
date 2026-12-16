import test from 'node:test';
import assert from 'node:assert/strict';
import {triage} from '../bin/triage.js';
test('portable triage schema is strict and traceable', () => {
  const {schema,instructions} = triage();
  const item = schema.properties.findings.items;
  assert.equal(item.additionalProperties,false);
  assert.deepEqual(item.required,Object.keys(item.properties));
  for (const k of ['key','evidence','duplicate','origin','impact','size','scope','reason']) assert.ok(item.required.includes(k));
  assert.match(instructions,/P0/);
  assert.match(instructions,/P3/);
});
