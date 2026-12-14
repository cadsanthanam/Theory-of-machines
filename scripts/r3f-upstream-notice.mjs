import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const identity = Object.freeze({
  path: 'node_modules/@react-three/fiber',
  name: '@react-three/fiber', version: '9.8.1', license: 'MIT',
  integrity: 'sha512-GbNP4r6F/gpclFKkLGHzXcuwFWAzLyKsmrQGcDuwK3wQnwLH6F1TfGtEYjHy8OQoGsajwT19B9jtVLLjjfH09w==',
  resolved: 'https://registry.npmjs.org/@react-three/fiber/-/fiber-9.8.1.tgz',
  upstreamCommit: '53ec672ac4a7189711766b87ece18889abbb32d4',
  upstreamLicenseBlob: '493cfb3c8335c31bea327e0e27a8cb22004111d7',
  upstreamLicenseUrl: 'https://github.com/pmndrs/react-three-fiber/blob/53ec672ac4a7189711766b87ece18889abbb32d4/LICENSE',
  licenseSha256: '9c35b5de7b7493a707fffe4eb23bd2f7f449153c1911f7c6eefb4e591fd5349a',
  registryGitHead: '53ec672ac4a7189711766b87ece18889abbb32d4',
  upstreamManifestVersion: '9.8.1',
  artifactSha256: 'b894e2f06ccfac1e9fed76e537c4725490d0bc0a0a7dc4671a9b24f6d68bcc7e',
  upstreamManifestBlob: '98861a99704cb0f18a6dfd0397da429a2a40ea68',
  upstreamYarnLockBlob: 'f2605ba2aadae4bc8b0584b9a499dab683dbab53',
  bundledReconciler: '0.34.0',
  bundledReconcilerIntegrity: 'sha512-eVibvB1fc9j5Qf1KRkiM3GzRPBdjg2P6G6QV2f3P6Eb3OGMxRBhdg2rrUwjbV5JrQaJj8nOa8uajmmJA5tJWjQ==',
  bundledNoticeSha256: 'da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93',
  limitation: 'Exact registry identity, source manifest and upstream dependency lock corroborated; not a bit-reproducible build attestation or legal clearance.',
  review: 'TECHNICAL_NOTICE_ADMISSION',
  reviewEvidence: 'GitHub Actions 49258174208; artifact 16736582357; exact package, source, bundled notices, installation and audit verified.',
});
export const candidateRecord = identity;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
export function verifyNoticeCandidate(path, entry, meta, record, bytes, bundledBytes) {
  if (path !== identity.path || meta?.name !== identity.name || meta?.version !== identity.version ||
      meta?.license !== identity.license || entry?.version !== identity.version ||
      entry?.license !== identity.license || entry?.integrity !== identity.integrity ||
      entry?.resolved !== identity.resolved) throw new Error('Unauthorized upstream notice package identity');
  if (!record || Object.entries(identity).some(([key, value]) => record[key] !== value)) {
    throw new Error('Missing or mismatched upstream notice provenance');
  }
  if (!Buffer.isBuffer(bytes) || sha256(bytes) !== identity.licenseSha256 ||
      createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex') !== identity.upstreamLicenseBlob) {
    throw new Error('Upstream notice content mismatch');
  }
  if (!Buffer.isBuffer(bundledBytes) || sha256(bundledBytes) !== identity.bundledNoticeSha256) throw new Error('Bundled notice content mismatch');
  return bytes.toString('utf8') + '\nBundled react-reconciler 0.34.0 (MIT)\n' + bundledBytes.toString('utf8');
}
export function readApprovedUpstreamNotice(path, entry, meta) {
  const bytes = readFileSync(new URL('./notices/r3f-9.8.1.LICENSE.txt', import.meta.url));
  const bundledBytes = readFileSync(new URL('./notices/react-reconciler-0.34.0.LICENSE.txt', import.meta.url));
  return verifyNoticeCandidate(path, entry, meta, candidateRecord, bytes, bundledBytes);
}
