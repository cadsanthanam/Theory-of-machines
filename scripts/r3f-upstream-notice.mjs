import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const identity = Object.freeze({
  path: 'node_modules/@react-three/fiber',
  name: '@react-three/fiber', version: '9.8.2', license: 'MIT',
  integrity: 'sha512-6s0ejw0bT1myQ/aLLugcil8/zBmNnnHw/AISWF1yfDLOxfX3yYaTS+0IkpJITEnm/SSMLtxje6CJDt0i5Wu1Sw==',
  resolved: 'https://registry.npmjs.org/@react-three/fiber/-/fiber-9.8.2.tgz',
  upstreamCommit: 'd74622ea8ed717f7212d7e19d65ff3e325508389',
  upstreamLicenseBlob: '493cfb3c8335c31bea327e0e27a8cb22004111d7',
  upstreamLicenseUrl: 'https://github.com/pmndrs/react-three-fiber/blob/d74622ea8ed717f7212d7e19d65ff3e325508389/LICENSE',
  licenseSha256: '9c35b5de7b7493a707fffe4eb23bd2f7f449153c1911f7c6eefb4e591fd5349a',
  registryGitHead: 'e6ec3506ebf7879c26bd5ac27986b5d4421f3254',
  upstreamManifestVersion: '9.8.1',
  artifactSha256: '7d899146e890675409b1a50274c223beb4e4589a426f3edf0d907b4293c5152e',
  limitation: 'Registry gitHead is unresolved (GitHub HTTP 422); v9.8.2 tag manifest reports 9.8.1; exact source-to-package mapping is unverified.',
});
export const candidateRecord = Object.freeze({ ...identity, review: 'PENDING', reviewEvidence: null });
// A separately reviewed commit must pin the exact approved record. No environment override.
const approvedRecordSha256 = null;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
export function verifyNoticeCandidate(path, entry, meta, record, bytes) {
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
  return bytes.toString('utf8');
}
export function readApprovedUpstreamNotice(path, entry, meta) {
  const bytes = readFileSync(new URL('./notices/r3f-9.8.2.LICENSE.txt', import.meta.url));
  const notice = verifyNoticeCandidate(path, entry, meta, candidateRecord, bytes);
  if (candidateRecord.review !== 'APPROVED' || !candidateRecord.reviewEvidence ||
      approvedRecordSha256 === null || sha256(JSON.stringify(candidateRecord)) !== approvedRecordSha256) {
    throw new Error('Upstream notice review not admitted: '+path);
  }
  return notice;
}
