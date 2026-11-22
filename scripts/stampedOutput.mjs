import { readFileSync, statSync } from 'node:fs';

/** A generated asset is reusable only when its stamp matches and its output is a non-empty regular file. */
export function isStampedOutputUsable(outputPath, stampPath, expectedStamp) {
  if (typeof expectedStamp !== 'string' || expectedStamp.length === 0) return false;
  try {
    const output = statSync(outputPath);
    return output.isFile() && output.size > 0 && readFileSync(stampPath, 'utf8') === expectedStamp;
  } catch {
    return false;
  }
}
