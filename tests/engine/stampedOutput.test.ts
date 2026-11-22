import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { isStampedOutputUsable } from '../../scripts/stampedOutput.mjs';

function withFiles(run: (directory: string) => void) {
  const directory = mkdtempSync(join(tmpdir(), 'ygo-stamped-output-'));
  try { run(directory); } finally { rmSync(directory, { recursive: true, force: true }); }
}

const revision = '6-project-inputs';

test('a matching stamp only skips generation when the output is a non-empty regular file', () => {
  withFiles(directory => {
    const output = join(directory, 'bundle.gz');
    const stamp = join(directory, 'revision');
    writeFileSync(output, Buffer.from([0x1f, 0x8b, 0x08]));
    writeFileSync(stamp, revision);
    assert.equal(isStampedOutputUsable(output, stamp, revision), true);
  });
});

test('a missing output or missing stamp requires regeneration even when the other file exists', () => {
  withFiles(directory => {
    const output = join(directory, 'bundle.gz');
    const stamp = join(directory, 'revision');
    writeFileSync(stamp, revision);
    assert.equal(isStampedOutputUsable(output, stamp, revision), false);
    writeFileSync(output, 'bundle');
    rmSync(stamp);
    assert.equal(isStampedOutputUsable(output, stamp, revision), false);
  });
});

test('an empty generated output never passes the cache check', () => {
  withFiles(directory => {
    const output = join(directory, 'bundle.gz');
    const stamp = join(directory, 'revision');
    writeFileSync(output, '');
    writeFileSync(stamp, revision);
    assert.equal(isStampedOutputUsable(output, stamp, revision), false);
  });
});

test('a stale stamp or a directory in place of a file requires regeneration', () => {
  withFiles(directory => {
    const output = join(directory, 'bundle.gz');
    const stamp = join(directory, 'revision');
    writeFileSync(output, 'bundle');
    writeFileSync(stamp, 'another-revision');
    assert.equal(isStampedOutputUsable(output, stamp, revision), false);
    const folder = join(directory, 'folder');
    mkdirSync(folder);
    assert.equal(isStampedOutputUsable(folder, stamp, 'another-revision'), false);
  });
});

test('an invalid expected stamp never validates a generated output', () => {
  withFiles(directory => {
    const output = join(directory, 'bundle.gz');
    const stamp = join(directory, 'revision');
    writeFileSync(output, 'bundle');
    writeFileSync(stamp, revision);
    assert.equal(isStampedOutputUsable(output, stamp, ''), false);
  });
});
