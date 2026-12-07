// P4A-R1 source integrity and ownership preflight; never uses self-referential HEAD commits.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const allowDirty = process.argv.includes('--allow-dirty');
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const fail = (m) => { throw Error(m); };
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const blobSha = (b) => createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex');
const parseTree = (ref, dir) => new Map(
  execFileSync('git', ['ls-tree', '-r', '-z', ref, ...(dir ? ['--', dir] : [])], { encoding: 'utf8' })
    .split('\0')
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf('\t');
      const [mode, type, sha] = line.slice(0, idx).split(' ');
      return [line.slice(idx + 1), { mode, type, sha }];
    })
);

const dirtyLines = git('status', '--porcelain').split(/\r?\n/).filter(Boolean);
if (!allowDirty && dirtyLines.length) {
  fail('Clean committed worktree required for P4A-R1 source verification; dirty paths: ' + dirtyLines.join(', '));
}

const inv = JSON.parse(readFileSync('docs/P4A-SOURCE-INVENTORY.json', 'utf8'));
if (inv.schema !== 'tomm-p4a-source-inventory' || inv.version !== 1) {
  fail('Invalid P4A-SOURCE-INVENTORY schema or version');
}

const head = git('rev-parse', 'HEAD');
const headTree = git('rev-parse', 'HEAD^{tree}');
if (git('rev-parse', 'HEAD:SSOT.md') !== inv.masterSsot) fail('Master SSOT.md blob changed');

const lockSha256 = sha256(readFileSync('package-lock.json'));
if (lockSha256 !== inv.packageLockSha256 || lockSha256 !== 'ecde52d78440d94858032ae904d358f4982f004b95a8d4cf17cf56ea4deff9a3') {
  fail('package-lock.json SHA-256 mismatch: ' + lockSha256);
}

// Verify frozen baseline paths vs P3B baseline
for (const frozenPath of inv.frozenPaths) {
  if (git('rev-parse', 'HEAD:' + frozenPath) !== git('rev-parse', inv.p3bBaseline + ':' + frozenPath)) {
    fail('Frozen baseline path modified: ' + frozenPath);
  }
}

// Verify empty checked-in candidate scope (fail-closed)
const scopeRaw = readFileSync('config/local-candidate-scope.json');
const scopeParsed = JSON.parse(scopeRaw.toString('utf8'));
if (!Array.isArray(scopeParsed.topics) || scopeParsed.topics.length !== 0) {
  fail('Checked-in config/local-candidate-scope.json must keep topics: []');
}
if (blobSha(scopeRaw) !== inv.emptyScopeBlob) {
  fail('config/local-candidate-scope.json blob changed unexpectedly');
}

// Verify M01 freeze except explicitly authorized Figures.tsx accessible-name exception
const p3bM01 = parseTree(inv.p3bBaseline, 'topics/M01-links-joints');
const headM01 = parseTree('HEAD', 'topics/M01-links-joints');
if (headM01.size !== p3bM01.size) fail('M01 file count changed');
for (const [p, entry] of p3bM01.entries()) {
  const actual = headM01.get(p);
  if (!actual || actual.mode !== entry.mode) fail('Missing or mode-changed M01 file: ' + p);
  if (p === inv.m01Exception.path) {
    if (entry.sha !== inv.m01Exception.p3bBlob) fail('Unexpected P3B baseline blob on M01 exception file');
    if (actual.sha !== inv.m01Exception.newBlob) fail('Unexpected blob on M01 exception file: ' + actual.sha);
  } else if (actual.sha !== entry.sha) {
    fail('Unauthorized modification in frozen M01 baseline: ' + p);
  }
}

// Verify all 188 original SVG assets unchanged vs P3B baseline & exact SHA-256
if (!Array.isArray(inv.svgAssets) || inv.svgAssets.length !== 188) {
  fail('Expected exactly 188 SVG assets in inventory');
}
for (const svg of inv.svgAssets) {
  const diskBytes = readFileSync(svg.path);
  if (blobSha(diskBytes) !== svg.blobSha1 || sha256(diskBytes) !== svg.sha256) {
    fail('SVG asset mutated on disk: ' + svg.path);
  }
  const p3bEntry = parseTree(inv.p3bBaseline, svg.path).get(svg.path);
  if (!p3bEntry || p3bEntry.sha !== svg.blobSha1) {
    fail('SVG asset differs from P3B original baseline: ' + svg.path);
  }
}

// Verify pinnedSourceCommit is an ancestor of HEAD and owns identical topics/src/scripts/tests trees
execFileSync('git', ['merge-base', '--is-ancestor', inv.pinnedSourceCommit, 'HEAD']);
for (const dir of ['topics', 'src', 'scripts', 'tests']) {
  if (git('rev-parse', 'HEAD:' + dir) !== git('rev-parse', inv.pinnedSourceCommit + ':' + dir)) {
    fail('Tree mismatch between HEAD:' + dir + ' and pinnedSourceCommit:' + dir);
  }
}

// Verify complete tracked inventory under topics/, src/, scripts/, tests/
const actualOwned = new Map();
for (const dir of ['topics', 'src', 'scripts', 'tests']) {
  for (const [p, entry] of parseTree('HEAD', dir).entries()) actualOwned.set(p, entry);
}
if (actualOwned.size !== inv.ownedTreeFiles.length) {
  fail(`Owned tree file count mismatch: HEAD=${actualOwned.size}, inventory=${inv.ownedTreeFiles.length}`);
}
for (const item of inv.ownedTreeFiles) {
  const actual = actualOwned.get(item.path);
  if (!actual || actual.sha !== item.blobSha1 || actual.mode !== item.mode) {
    fail('Owned file mismatch or missing: ' + item.path);
  }
}

console.log(JSON.stringify({
  status: 'p4a-source-integrity-pass',
  cleanWorktree: dirtyLines.length === 0,
  dirtyPathsCount: dirtyLines.length,
  commit: head,
  tree: headTree,
  pinnedSourceCommit: inv.pinnedSourceCommit,
  p3bBaseline: inv.p3bBaseline,
  p4aBaseline: inv.p4aBaseline,
  masterSsot: inv.masterSsot,
  packageLockSha256: lockSha256,
  m01Exception: inv.m01Exception,
  svgCount: inv.svgAssets.length,
  ownedTreeFilesCount: inv.ownedTreeFiles.length,
  changedVsP3bCount: inv.changedVsP3b.length,
  candidateScopeTopics: scopeParsed.topics
}, null, 2));
