import { readFileSync } from 'node:fs';

const fields = {
  key: 'string', title: 'string', evidence: {type:'array', items:{type:'string'}},
  scope: ['task','epic','other','shared'], origin: ['regression','existing','unknown'],
  impact: ['critical','major','moderate','minor'], size: ['xs','s','m','l'],
  kind: ['bug','enhancement'], outcome: ['fixed','open','discard','decision'],
  safe_local: 'boolean', unmet: 'boolean', parent: 'integer', duplicate: 'integer',
  reason: 'string', steps: 'string', expected: 'string', criteria: {type:'array', items:{type:'string'}}
};
function object(properties) {
  return {type:'object', properties, required:Object.keys(properties), additionalProperties:false};
}
export function triage() {
  const properties = Object.fromEntries(Object.entries(fields).map(([k,v]) =>
    [k, Array.isArray(v) ? {type:'string',enum:v} : typeof v === 'string' ? {type:v} : v]));
  return {
    instructions:readFileSync(new URL('../skills/triage-findings/SKILL.md', import.meta.url),'utf8'),
    schema:object({findings:{type:'array',items:object(properties)}})
  };
}
