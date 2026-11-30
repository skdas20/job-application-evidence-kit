import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mapEvidence, formatBrief} from '../site/model.js';

test('preserves input order, repeated evidence and honest gaps', () => {
  const rows = mapEvidence('Python testing\n\nKubernetes', '1 | Fixed a parser\n1 | Wrote a regression test');
  assert.deepEqual(rows[0].evidence, ['Fixed a parser','Wrote a regression test']);
  assert.deepEqual(rows[1].evidence, []);
  assert.match(formatBrief('Engineer',rows,false),/Gaps to address\n\n- Kubernetes/);
});
test('rejects a bad reference instead of assigning it to a different requirement', () => {
  assert.throws(() => mapEvidence('Python','2 | Wrote a test'), /Evidence line 1/);
  assert.throws(() => mapEvidence('Python','1 | '), /Evidence line 1/);
});
