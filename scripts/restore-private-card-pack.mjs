/**
 * Restore the encrypted private card-art pack into this working tree.
 *
 * The RSA private key stays on the user's machine and is never copied to the repo.
 * The archive is extracted to a private temporary directory, SHA-256 checked,
 * then installed into Git-ignored assets/cards/{full,cropped,manifests}.
 *
 * Usage:
 *   node scripts/restore-private-card-pack.mjs \
 *     --pack-dir /path/to/extracted-artifact \
 *     --private-key /secure/path/offline-card-pack-private.pem
 *
 * Add --replace only when intentionally replacing existing local artwork folders.
 */
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import {
  chmod, lstat, mkdir, mkdtemp, readFile, readdir, rename, rm,
} from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const argv = process.argv.slice(2);
const option = (name) => {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : undefined;
};
const packDirArg = option('--pack-dir');
const privateKeyArg = option('--private-key');
const replaceExisting = argv.includes('--replace');

function fail(message) { throw new Error(message); }
function run(command, args, options = {}) {
  try {
    return execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 16 * 1024 * 1024, ...options });
  } catch (error) {
    const detail = error?.stderr?.toString?.().trim() || error?.message || String(error);
    fail(`${command} failed: ${detail}`);
  }
}
async function isDirectory(value) {
  try {
    const info = await lstat(value);
    if (info.isSymbolicLink()) fail(`Refusing symlink path: ${value}`);
    return info.isDirectory();
  } catch (error) {
    if (error?.code === 'ENOENT') return false;
    throw error;
  }
}
async function sha256File(file) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}
async function regularFilesIn(directory, extension) {
  if (!await isDirectory(directory)) fail(`Missing extracted directory: ${directory}`);
  const entries = await readdir(directory, { withFileTypes: true });
  const names = [];
  for (const entry of entries) {
    if (!entry.isFile() || entry.isSymbolicLink() || !entry.name.toLowerCase().endsWith(extension)) {
      fail(`Unexpected file type in ${directory}: ${entry.name}`);
    }
    names.push(entry.name);
  }
  return names;
}

async function main() {
  if (!packDirArg || !privateKeyArg) {
    fail('Required: --pack-dir <extracted GitHub artifact directory> and --private-key <local RSA private PEM>.');
  }
  const packDir = path.resolve(ROOT, packDirArg);
  const privateKey = path.resolve(ROOT, privateKeyArg);
  const privateKeyRelative = path.relative(ROOT, privateKey);
  if (privateKeyRelative && !privateKeyRelative.startsWith('..') && !path.isAbsolute(privateKeyRelative)) {
    fail('Keep the RSA private key outside the project/repository directory. Do not commit or upload it.');
  }
  for (const name of ['official-card-artwork.tar.enc', 'key-and-iv.enc', 'plaintext.sha256']) {
    const info = await lstat(path.join(packDir, name)).catch(() => null);
    if (!info?.isFile() || info.isSymbolicLink()) fail(`Missing regular artifact file: ${name}`);
  }
  const keyInfo = await lstat(privateKey).catch(() => null);
  if (!keyInfo?.isFile() || keyInfo.isSymbolicLink()) fail('The private-key path must be a regular local file.');

  // Full pixel verification is performed by the repository's pinned verifier.
  try { require.resolve('jpeg-js'); }
  catch {
    fail('The pinned JPEG decoder is not installed. While connected, run: npm install --no-save --ignore-scripts --package-lock=false jpeg-js@0.4.4 ; then restore offline.');
  }

  const cardsRoot = path.join(ROOT, 'assets', 'cards');
  const verifyScript = path.join(ROOT, 'scripts', 'verify-card-images.mjs');
  if (!await isDirectory(cardsRoot)) fail('Run this command from the project root; assets/cards is missing.');
  const verifyInfo = await lstat(verifyScript).catch(() => null);
  if (!verifyInfo?.isFile()) fail('scripts/verify-card-images.mjs is missing; use the matching project branch.');

  const tempRoot = await mkdtemp(path.join(ROOT, '.offline-card-pack-restore-'));
  await chmod(tempRoot, 0o700);
  const keyAndIvPath = path.join(tempRoot, 'key-and-iv.txt');
  const tarPath = path.join(tempRoot, 'official-card-artwork.tar');
  const extractedRoot = path.join(tempRoot, 'extracted');
  const targets = ['full', 'cropped', 'manifests'];
  const backups = new Map();
  const installed = [];

  try {
    // RSA-OAEP SHA-256 unwraps the AES-256 key and IV; private key remains in place.
    run('openssl', [
      'pkeyutl', '-decrypt', '-inkey', privateKey,
      '-in', path.join(packDir, 'key-and-iv.enc'),
      '-out', keyAndIvPath,
      '-pkeyopt', 'rsa_padding_mode:oaep',
      '-pkeyopt', 'rsa_oaep_md:sha256',
    ]);
    await chmod(keyAndIvPath, 0o600);
    const keyAndIv = (await readFile(keyAndIvPath, 'utf8')).trim().split(/\r?\n/);
    const [key, iv] = keyAndIv;
    if (keyAndIv.length !== 2 || !/^[a-f0-9]{64}$/i.test(key || '') || !/^[a-f0-9]{32}$/i.test(iv || '')) {
      fail('The decrypted envelope does not contain a valid AES-256 key and IV.');
    }

    run('openssl', [
      'enc', '-d', '-aes-256-cbc', '-K', key, '-iv', iv,
      '-in', path.join(packDir, 'official-card-artwork.tar.enc'),
      '-out', tarPath,
    ]);
    await chmod(tarPath, 0o600);

    const checksumText = await readFile(path.join(packDir, 'plaintext.sha256'), 'utf8');
    const expectedHash = checksumText.match(/^\s*([a-f0-9]{64})\b/im)?.[1]?.toLowerCase();
    if (!expectedHash) fail('plaintext.sha256 does not contain a SHA-256 digest.');
    const actualHash = await sha256File(tarPath);
    if (actualHash !== expectedHash) fail('Decrypted image archive SHA-256 mismatch; no project files were changed.');

    // Inspect archive paths and reject links before extraction.
    const entries = run('tar', ['-tf', tarPath]).split(/\r?\n/).filter(Boolean);
    const allowed = ['assets/cards/full', 'assets/cards/cropped', 'assets/cards/manifests', 'assets/cards/README.md'];
    if (!entries.length) fail('The decrypted archive is empty.');
    for (const entry of entries) {
      const normalized = entry.replace(/\\/g, '/').replace(/\/$/, '');
      if (normalized.startsWith('/') || normalized.split('/').includes('..')
        || !allowed.some(prefix => normalized === prefix || normalized.startsWith(prefix + '/'))) {
        fail(`Unexpected archive path: ${entry}`);
      }
    }
    const verbose = run('tar', ['-tvf', tarPath]).split(/\r?\n/).filter(Boolean);
    if (verbose.some(line => /^[lh]/.test(line))) fail('The archive contains a symbolic or hard link; refusing extraction.');

    await mkdir(extractedRoot, { recursive: true, mode: 0o700 });
    run('tar', ['-xf', tarPath, '-C', extractedRoot]);
    const stagedCards = path.join(extractedRoot, 'assets', 'cards');
    const full = await regularFilesIn(path.join(stagedCards, 'full'), '.jpg');
    const cropped = await regularFilesIn(path.join(stagedCards, 'cropped'), '.jpg');
    const manifestFiles = await regularFilesIn(path.join(stagedCards, 'manifests'), '.json');
    if (manifestFiles.length !== 2) fail(`Expected exactly 2 manifests, found ${manifestFiles.length}.`);
    if (full.length !== 3190 || cropped.length !== 36) {
      fail(`Unexpected pack size: full=${full.length}/3190, cropped=${cropped.length}/36.`);
    }
    for (const manifest of ['official-full-cards.json', 'field-mats-cropped.json']) {
      const info = await lstat(path.join(stagedCards, 'manifests', manifest)).catch(() => null);
      if (!info?.isFile() || info.isSymbolicLink()) fail(`Required manifest missing: ${manifest}`);
    }

    // Never overwrite a local image pack unless the user explicitly opts in.
    for (const name of targets) {
      const destination = path.join(cardsRoot, name);
      if (await isDirectory(destination)) {
        if (!replaceExisting) fail(`Local assets/cards/${name} already exists. Back it up or rerun with --replace.`);
        const backup = path.join(tempRoot, `backup-${name}`);
        await rename(destination, backup);
        backups.set(destination, backup);
      } else {
        try {
          const info = await lstat(destination);
          if (info.isSymbolicLink()) fail(`Refusing symlink destination: ${destination}`);
          fail(`Destination exists and is not a directory: ${destination}`);
        } catch (error) {
          if (error?.code !== 'ENOENT') throw error;
        }
      }
      const staged = path.join(stagedCards, name);
      await rename(staged, destination);
      installed.push(destination);
    }

    const verification = run(process.execPath, [verifyScript], {
      cwd: ROOT,
      env: { ...process.env, EXPECT_FULL_CARD_IMAGES: '3190', EXPECT_FIELD_MAT_IMAGES: '36' },
    });
    console.log(verification.trim());
    console.log('Private card artwork restored and fully verified. The encrypted artifact, key envelope and private RSA key were not copied into the project.');
  } catch (error) {
    for (const destination of installed.reverse()) await rm(destination, { recursive: true, force: true });
    for (const [destination, backup] of backups) {
      await rename(backup, destination).catch(() => undefined);
    }
    throw error;
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error));
  process.exitCode = 1;
});
