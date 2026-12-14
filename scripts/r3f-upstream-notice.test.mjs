import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { candidateRecord as record, verifyNoticeCandidate, readApprovedUpstreamNotice } from './r3f-upstream-notice.mjs';
import { writeThirdPartyNotices } from './third-party-notices.mjs';
const bytes = readFileSync(new URL('./notices/r3f-9.8.2.LICENSE.txt', import.meta.url));
const path = record.path;
const meta = { name: record.name, version: record.version, license: record.license };
const entry = { version: record.version, license: record.license, integrity: record.integrity, resolved: record.resolved };
const verify = (p=path,e=entry,m=meta,r=record,b=bytes) => verifyNoticeCandidate(p,e,m,r,b);
test('exact candidate notice matches upstream bytes; not admission', () => assert.equal(verify(), bytes.toString('utf8')));
test('wrong installed and locked versions rejected', () => {
  assert.throws(() => verify(path,entry,{...meta,version:'9.8.1'}), /identity/);
  assert.throws(() => verify(path,{...entry,version:'9.8.1'}), /identity/);
});
test('altered notice rejected', () => assert.throws(() => verify(path,entry,meta,record,Buffer.concat([bytes,Buffer.from(' ')])), /content mismatch/));
test('wrong tarball and notice hashes rejected', () => {
  assert.throws(() => verify(path,{...entry,integrity:'sha512-wrong'}), /identity/);
  assert.throws(() => verify(path,entry,meta,{...record,licenseSha256:'wrong'}), /provenance/);
  assert.throws(() => verify(path,{...entry,resolved:'https://example.org/fiber.tgz'}), /identity/);
});
test('missing or changed source provenance rejected', () => {
  for (const key of ['upstreamCommit','upstreamLicenseBlob','registryGitHead','limitation','artifactSha256','upstreamManifestVersion']) {
    const altered={...record}; delete altered[key];
    assert.throws(() => verify(path,entry,meta,altered), /provenance/);
  }
});
test('unknown package and nested path rejected', () => {
  assert.throws(() => verify('node_modules/other'), /identity/);
  assert.throws(() => verify(path,entry,{...meta,name:'other'}), /identity/);
  assert.throws(() => verify('node_modules/other/'+path), /identity/);
});
test('unreviewed exact fallback is rejected by actual admission function', () => {
  assert.throws(() => readApprovedUpstreamNotice(path,entry,meta), /review not admitted/);
  assert.throws(() => { record.review='APPROVED'; }, TypeError);
});
test('distribution verifier retains packaged notices and fails closed for missing notices', () => {
  const old=process.cwd(), root=mkdtempSync(join(tmpdir(),'m01-notices-'));
  try {
    process.chdir(root);
    mkdirSync(path,{recursive:true});
    writeFileSync(join(path,'package.json'),JSON.stringify(meta));
    writeFileSync('package-lock.json',JSON.stringify({packages:{[path]:entry}}));
    assert.throws(() => writeThirdPartyNotices('out.txt'), /review not admitted/);
    assert.equal(existsSync('out.txt'),false);
    writeFileSync(join(path,'LICENSE'),bytes);
    writeThirdPartyNotices('out.txt');
    assert.ok(readFileSync('out.txt','utf8').includes(bytes.toString('utf8').trim()));
    mkdirSync('node_modules/other',{recursive:true});
    writeFileSync('node_modules/other/package.json',JSON.stringify({name:'other',version:'1.0.0',license:'MIT'}));
    writeFileSync('package-lock.json',JSON.stringify({packages:{'node_modules/other':{version:'1.0.0',license:'MIT'}}}));
    assert.throws(() => writeThirdPartyNotices('other.txt'), /License text unavailable/);
    assert.equal(existsSync('other.txt'),false);
  } finally { process.chdir(old); rmSync(root,{recursive:true,force:true}); }
});
