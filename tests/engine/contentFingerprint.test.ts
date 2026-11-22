import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { contentFingerprint } from '../../scripts/contentFingerprint.mjs';

test('content fingerprint is stable when inputs are unchanged', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ygo-fingerprint-'));
  try {
    const file = join(dir, 'catalog.ts');
    writeFileSync(file, 'export const cards = [1, 2];');
    assert.equal(contentFingerprint([file], 'schema=1'), contentFingerprint([file], 'schema=1'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('content fingerprint changes when file content changes even if size and mtime stay the same', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ygo-fingerprint-'));
  try {
    const file = join(dir, 'catalog.ts');
    writeFileSync(file, 'export const cards = [1, 2];');
    const before = contentFingerprint([file], 'schema=1');
    const timestamp = new Date('2020-01-01T00:00:00Z');
    utimesSync(file, timestamp, timestamp);
    writeFileSync(file, 'export const cards = [2, 1];');
    utimesSync(file, timestamp, timestamp);
    assert.equal(readFileSync(file, 'utf8').length, 'export const cards = [1, 2];'.length);
    assert.notEqual(contentFingerprint([file], 'schema=1'), before);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('content fingerprint includes build context and every input file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ygo-fingerprint-'));
  try {
    const a = join(dir, 'a.ts'), b = join(dir, 'b.ts');
    writeFileSync(a, 'a'); writeFileSync(b, 'b');
    const base = contentFingerprint([a], 'node=24');
    assert.notEqual(contentFingerprint([a], 'node=25'), base);
    assert.notEqual(contentFingerprint([a, b], 'node=24'), base);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
