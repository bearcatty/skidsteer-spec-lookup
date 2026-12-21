import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listLoaders, findLoader, compareLoaders } from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.resolve(__dirname, '../bin/skidsteer.mjs');

test('dataset contains 116 loaders with valid operating weights, ROC, and hydraulic flow', () => {
  const all = listLoaders();
  assert.equal(all.length, 116);
  for (const m of all) {
    assert.ok(m.brand && m.model && m.trackOrTire);
    assert.ok(m.weightLbs >= 2000 && m.weightLbs <= 20000, `Out-of-bounds weight on ${m.slug}`);
    assert.ok(m.rocLbs >= 500 && m.rocLbs <= 7000, `Out-of-bounds ROC on ${m.slug}`);
    assert.ok(m.stdFlowGpm >= 8 && m.stdFlowGpm <= 40, `Out-of-bounds flow on ${m.slug}`);
  }
});

test('Bobcat S70 lookup and filter constraints work', () => {
  const s70 = findLoader('Bobcat S70');
  assert.ok(s70);
  assert.equal(s70.weightLbs, 2892);
  assert.equal(s70.rocLbs, 700);
  assert.equal(s70.trackOrTire, '23x8.50-12');

  const heavy = listLoaders({ minRoc: 3000, maxWeight: 13000 });
  assert.ok(heavy.length > 0);
  for (const m of heavy) {
    assert.ok(m.rocLbs >= 3000 && m.weightLbs <= 13000);
  }
});

test('compareLoaders and CLI --json return valid data', () => {
  const cmp = compareLoaders('S70', 'T770');
  assert.ok(cmp && cmp.a.model === 'S70' && cmp.b.model === 'T770');
  assert.ok(cmp.diff.weightLbs < 0);

  const out = execFileSync(process.execPath, [BIN, 'spec', 'S70', '--json'], { encoding: 'utf8' });
  const parsed = JSON.parse(out);
  assert.equal(parsed.model, 'S70');
  assert.equal(parsed.weightLbs, 2892);
});
