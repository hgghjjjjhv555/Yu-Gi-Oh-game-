import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> };

test('npm test runs the pure unit suite without an OCGCore preparation lifecycle', () => {
  assert.equal(pkg.scripts.pretest, undefined);
  assert.equal(pkg.scripts.test, 'npm run test:unit');
  assert.match(pkg.scripts['test:unit'], /tests\/engine\/\*\*\/\*\.test\.ts/);
  assert.doesNotMatch(pkg.scripts['test:unit'], /tests\/integration/);
  assert.doesNotMatch(pkg.scripts['test:unit'], /prepare:ocgcore/);
});

test('generated OCGCore bundle tests are isolated in the integration tier', () => {
  const files = readdirSync('tests/integration').filter(name => name.endsWith('.test.ts'));
  assert.ok(files.length > 0);
  for (const file of files) {
    const source = readFileSync(`tests/integration/${file}`, 'utf8');
    assert.match(source, /duel\.json\.gz/, `${file} must declare its generated bundle dependency`);
  }
  assert.match(pkg.scripts['test:integration'], /prepare:ocgcore/);
  assert.match(pkg.scripts['test:integration'], /tests\/integration/);
  assert.match(pkg.scripts['test:all'], /test:unit.*test:integration/);
});
