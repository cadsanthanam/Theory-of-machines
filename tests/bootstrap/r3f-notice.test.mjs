import { it as test, expect } from 'vitest';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { candidateRecord as record, verifyNoticeCandidate, readApprovedUpstreamNotice } from '../../scripts/r3f-upstream-notice.mjs';
import { writeThirdPartyNotices } from '../../scripts/third-party-notices.mjs';
const bytes = readFileSync(new URL('../../scripts/notices/r3f-9.8.1.LICENSE.txt', import.meta.url));
const bundled = readFileSync(new URL('../../scripts/notices/react-reconciler-0.34.0.LICENSE.txt', import.meta.url));
const path = record.path;
const meta = { name: record.name, version: record.version, license: record.license };
const entry = { version: record.version, license: record.license, integrity: record.integrity, resolved: record.resolved };
const verify = (p=path,e=entry,m=meta,r=record,b=bytes,c=bundled) => verifyNoticeCandidate(p,e,m,r,b,c);
test('exact admitted notice includes both original MIT texts', () => expect(verify()).toBe(bytes.toString('utf8')+'\nBundled react-reconciler 0.34.0 (MIT)\n'+bundled.toString('utf8')));
test('wrong installed and locked versions rejected', () => {
  expect(() => verify(path,entry,{...meta,version:'9.8.2'})).toThrow(/identity/);
  expect(() => verify(path,{...entry,version:'9.8.2'})).toThrow(/identity/);
});
test('altered notice rejected', () => expect(() => verify(path,entry,meta,record,Buffer.concat([bytes,Buffer.from(' ')]))).toThrow(/content mismatch/));
test('wrong tarball and notice hashes rejected', () => {
  expect(() => verify(path,{...entry,integrity:'sha512-wrong'})).toThrow(/identity/);
  expect(() => verify(path,entry,meta,{...record,licenseSha256:'wrong'})).toThrow(/provenance/);
  expect(() => verify(path,{...entry,resolved:'https://example.org/fiber.tgz'})).toThrow(/identity/);
});
test('missing or changed source provenance rejected', () => {
  for (const key of ['upstreamCommit','upstreamLicenseBlob','registryGitHead','limitation','artifactSha256','upstreamManifestVersion','bundledReconcilerIntegrity','bundledNoticeSha256','review','reviewEvidence']) {
    const altered={...record}; delete altered[key];
    expect(() => verify(path,entry,meta,altered)).toThrow(/provenance/);
  }
});
test('unknown package and nested path rejected', () => {
  expect(() => verify('node_modules/other')).toThrow(/identity/);
  expect(() => verify(path,entry,{...meta,name:'other'})).toThrow(/identity/);
  expect(() => verify('node_modules/other/'+path)).toThrow(/identity/);
});
test('admitted fallback exact only; forged review and bundled bytes rejected', () => {
  expect(readApprovedUpstreamNotice(path,entry,meta)).toBe(verify());
  expect(() => verify(path,entry,meta,{...record,review:'PENDING'})).toThrow(/provenance/);
  expect(() => verify(path,entry,meta,record,bytes,Buffer.from('altered'))).toThrow(/content mismatch/);
  expect(() => { record.review='APPROVED'; }).toThrow(TypeError);
});
test('distribution verifier retains packaged notices and fails closed for missing notices', () => {
  const old=process.cwd(), root=mkdtempSync(join(tmpdir(),'m01-notices-'));
  try {
    process.chdir(root);
    mkdirSync(path,{recursive:true});
    writeFileSync(join(path,'package.json'),JSON.stringify(meta));
    writeFileSync('package-lock.json',JSON.stringify({packages:{[path]:entry}}));
    writeThirdPartyNotices('out.txt');
    expect(readFileSync('out.txt','utf8').includes(bundled.toString('utf8').trim())).toBe(true);
    writeFileSync(join(path,'LICENSE'),bytes);
    writeThirdPartyNotices('out.txt');
    expect(readFileSync('out.txt','utf8').includes(bytes.toString('utf8').trim())).toBe(true);
    mkdirSync('node_modules/other',{recursive:true});
    writeFileSync('node_modules/other/package.json',JSON.stringify({name:'other',version:'1.0.0',license:'MIT'}));
    writeFileSync('package-lock.json',JSON.stringify({packages:{'node_modules/other':{version:'1.0.0',license:'MIT'}}}));
    expect(() => writeThirdPartyNotices('other.txt')).toThrow(/License text unavailable/);
    expect(existsSync('other.txt')).toBe(false);
  } finally { process.chdir(old); rmSync(root,{recursive:true,force:true}); }
});
