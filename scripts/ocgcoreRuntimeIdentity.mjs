/** Return the exact locked OCGCore WASM package identity used by the browser build. */
export function ocgcoreWasmIdentity(lockfile) {
  if (!lockfile || typeof lockfile !== 'object' || Array.isArray(lockfile)) {
    throw new TypeError('package-lock.json must contain an object.');
  }
  const packages = lockfile.packages;
  if (!packages || typeof packages !== 'object' || Array.isArray(packages)) {
    throw new Error('package-lock.json has no package records.');
  }
  const entry = packages['node_modules/ocgcore-wasm'];
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)
    || typeof entry.version !== 'string' || !entry.version
    || typeof entry.integrity !== 'string' || !entry.integrity) {
    throw new Error('package-lock.json does not pin ocgcore-wasm version and integrity.');
  }
  return `${entry.version}:${entry.integrity}`;
}
