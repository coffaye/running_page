import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
function read(path) {
  const bytes = process.argv.includes('--staged')
    ? execFileSync('git', ['show', ':' + path], { maxBuffer: 32 * 1024 * 1024 })
    : readFileSync(path);
  return JSON.parse(bytes.toString('utf8'));
}
const text = (s) => typeof s === 'string' && s.trim().length > 0;
const record = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
const imported = read('imported.json');
assert.ok(
  Array.isArray(imported) && imported.every(text),
  'Invalid imported file list'
);
const gear = read('src/static/gear.json');
assert.ok(
  record(gear.names) && Object.values(gear.names).every(text),
  'Invalid aliases'
);
assert.ok(
  Array.isArray(gear.retired) && gear.retired.every(text),
  'Invalid retired shoes'
);
assert.ok(record(gear.activities), 'Invalid activity map');
for (const [id, row] of Object.entries(gear.activities)) {
  assert.ok(
    /^\d{13}$/.test(id) && record(row),
    'Expected millisecond activity key'
  );
  assert.ok(
    Object.keys(row).every((k) => ['shoe', 'watch', 'sensors'].includes(k)),
    'Unexpected gear field'
  );
  for (const k of ['shoe', 'watch'])
    if (k in row) assert.ok(text(row[k]), 'Invalid ' + k);
  if ('sensors' in row) {
    assert.ok(
      Array.isArray(row.sensors) && row.sensors.every(text),
      'Invalid sensors'
    );
    assert.equal(
      new Set(row.sensors).size,
      row.sensors.length,
      'Duplicate sensor'
    );
  }
}
