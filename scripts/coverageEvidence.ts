import fs from 'node:fs';

/** A quoted card-name match is source reference only, never proof of test execution or success. */
export function hasQuotedTestName(name: string, testSource: string): boolean {
  return testSource.includes(`'${name}'`) || testSource.includes(`"${name}"`);
}

/** The online card catalog is an authoritative coverage input; never substitute an empty or fabricated catalog. */
export function readRequiredOnlineCatalog(filePath: string): unknown[] {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Coverage blocked: required source file is missing: ${filePath}. No substitute catalog was generated.`);
  }
  const catalog: unknown = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  if (!Array.isArray(catalog)) throw new Error(`Coverage blocked: expected an array in ${filePath}.`);
  return catalog;
}
