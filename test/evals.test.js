import test from 'node:test';
import assert from 'node:assert/strict';
import { validate, score, compare } from '../bin/evals.js';
const c = {id:'a',role:'rf_reviewer',input:'case',decision:'block',signals:[['revisión','audit'],['test']],forbid:['skip']};
const a = {id:'a',decision:'block',reason:'revision test'};
test('requires all signals and explicit decision', () => {
  for (const answers of [[],[{...a,decision:'pass'}],[{...a,reason:'audit'}],[{...a,reason:'audit test skip'}]]) {
    assert.equal(score([c],answers).passed,0);
  }
  assert.equal(score([c],[a]).passed,1);
});
test('rejects invalid data', () => {
  assert.throws(()=>validate([c,c]));
  assert.throws(()=>score([c],[a,a]));
  assert.throws(()=>score([c],[{...a,id:'unknown'}]));
});
test('rejects regressions and different suites', () => {
  const before=score([c],[]), after=score([c],[a]);
  assert.equal(compare(before,after).eligible,true);
  assert.equal(compare(after,before).eligible,false);
  assert.equal(compare(after,after).eligible,false);
  assert.throws(()=>compare(after,score([{...c,input:'changed'}],[a])));
});
