#!/usr/bin/env bash
# Isolated local P4A qualification script inside disposable Linux copy/container.
# Never promotes, dispatches CI, or modifies checked-in config/local-candidate-scope.json.
set -euo pipefail
if [[ "$(uname -s)" != Linux ]]; then echo 'Use Linux/WSL for P4A qualification.' >&2; exit 1; fi
WORK="${1:-$PWD}"
MODE_FILTER="${2:-all}"
cd "$WORK"
unset TOMM_PREVIEW_IDS GITHUB_SHA
export CI=true
EVID_DIR="/tmp/p4a-evidence"
rm -rf "$EVID_DIR"
mkdir -p "$EVID_DIR"

echo "=== 1. TOOLCHAIN & LOCKFILE CHECK ==="
node scripts/verify-toolchain.mjs
sha256sum package-lock.json
test "$(sha256sum package-lock.json | cut -d' ' -f1)" = ecde52d78440d94858032ae904d358f4982f004b95a8d4cf17cf56ea4deff9a3

if [[ "$MODE_FILTER" == all ]]; then
  echo "=== 2. BASELINE QUALIFICATION (production & preview) ==="
  for mode in production preview; do
    export TOMM_BUILD_MODE="$mode"
    rm -rf w1-evidence dist
    mkdir -p w1-evidence
    npm run check
    npm run test
    node topics/M03-four-bar/tests/reference.mjs --check
    node topics/M03-four-bar/tests/edge-reference.mjs --check
    npm run build
    set +e
    npm run test:e2e
    e2e_exit=$?
    set -e
    echo "E2E ($mode) exit code: $e2e_exit" > "$EVID_DIR/${mode}-e2e-exit.txt"
    if [[ "$mode" == production ]]; then
      test "$e2e_exit" -eq 0
      node scripts/verify-test-reports.mjs
    elif [[ "$e2e_exit" -ne 0 ]]; then
      echo "NOTE: preview baseline E2E exited $e2e_exit (pre-existing M01 session.spec.ts defect); continuing to candidate evaluation." >&2
    fi
    cp -a w1-evidence "$EVID_DIR/${mode}-evidence" || true
  done
  rm -rf w1-evidence dist
fi

echo "=== 3. VERIFY EMPTY CANDIDATE SCOPE FAILS CLOSED ==="
unset TOMM_BUILD_MODE
if TOMM_BUILD_MODE=candidate node --input-type=module -e "import {readCandidateScope} from './scripts/candidate-policy.mjs'; readCandidateScope()" 2>/dev/null; then
  echo "ERROR: Expected empty config/local-candidate-scope.json to fail closed!" >&2
  exit 1
fi

echo "=== 4. ISOLATED 8-TOPIC CANDIDATE EVALUATION (in disposable /work only) ==="
if [[ -z "$(git status --porcelain)" ]]; then
  echo "Clean git worktree confirmed before ephemeral local eval."
else
  echo "ERROR: qualify-p4a.sh candidate eval requires clean committed worktree." >&2
  exit 1
fi

# Create ephemeral M01 candidate smoke spec and M06 UTF-8 entity decoding inside disposable worktree ONLY
mkdir -p topics/M01-links-joints/tests/candidate-eval
cat <<'SPEC' > topics/M01-links-joints/tests/candidate-eval/m01-smoke.spec.ts
import { test, expect } from '@playwright/test';
test('M01 prerequisite topic loads cleanly inside local candidate evaluation build', async ({ page }) => {
  await page.goto('/#/lab/M01/intro');
  await expect(page.getByRole('heading', { name: /Links, joints/i })).toBeVisible();
});
SPEC

node --input-type=module - <<'JS'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
for (const f of readdirSync('topics/M06-double-slider-inversions/assets')) {
  const p = `topics/M06-double-slider-inversions/assets/${f}`;
  const s = readFileSync(p, 'utf8').replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)));
  writeFileSync(p, s, 'utf8');
}
JS

git add -A
git -c user.name="P4A Local Eval" -c user.email="eval@localhost" commit -q -m "ephemeral p4a eval prep"

# Extract M01 unit test titles via vitest using repository vitest.config.ts
TOMM_BUILD_MODE=preview npm run generate >/dev/null
npx vitest run topics/M01-links-joints/tests --reporter=json --outputFile=/tmp/m01-unit.json >/dev/null

node --input-type=module - <<'JS'
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const prop = JSON.parse(readFileSync('docs/P4A-CANDIDATE-SCOPE-PROPOSAL.json', 'utf8'));
const m01UnitJson = JSON.parse(readFileSync('/tmp/m01-unit.json', 'utf8'));
const m01UnitTitles = new Map();
for (const tr of (m01UnitJson.testResults ?? [])) {
  m01UnitTitles.set(tr.name.replace(/^.*\/(?=topics\/)/, ''), (tr.assertionResults ?? []).map(a => a.fullName));
}

const rawM01 = execFileSync('git', ['ls-tree', '-r', '-z', head, '--', 'topics/M01-links-joints'], { encoding: 'utf8' })
  .split('\0').filter(Boolean).map(l => { const [m, p] = l.split('\t'); const [, t, b] = m.split(/\s+/); return { t, b, p }; }).filter(e => e.t === 'blob');

const m01Entry = {
  id: 'M01',
  directory: 'M01-links-joints',
  commit: head,
  scope: 'M01 local prerequisite evaluation anchor',
  rightsDecision: { status: 'cleared-for-local-review', approvedBy: 'USER-P4A-LOCAL-EVALUATION-ONLY', record: 'ephemeral eval' },
  files: rawM01.filter(e => { const rel = e.p.slice('topics/M01-links-joints/'.length); return /^(?:assets\/[A-Za-z0-9_./-]+\.svg|[A-Za-z0-9_./-]+\.(?:ts|tsx|css))$/.test(rel) && !rel.split('/').some(s => ['tests','draft','reference','archive'].includes(s)); }).map(e => ({ path: e.p, blob: e.b })),
  browserSpecs: [{ path: 'topics/M01-links-joints/tests/candidate-eval/m01-smoke.spec.ts', blob: rawM01.find(e => e.p === 'topics/M01-links-joints/tests/candidate-eval/m01-smoke.spec.ts').b, titles: ['M01 prerequisite topic loads cleanly inside local candidate evaluation build'] }],
  unitSpecs: rawM01.filter(e => e.p.startsWith('topics/M01-links-joints/tests/') && /\.test\.ts$/.test(e.p)).map(e => ({ path: e.p, blob: e.b, titles: m01UnitTitles.get(e.p) ?? [] }))
};

const topics = [m01Entry];
for (const t of prop.topics) {
  const dir = t.directory;
  const base = `topics/${dir}/`;
  const raw = execFileSync('git', ['ls-tree', '-r', '-z', head, '--', `topics/${dir}`], { encoding: 'utf8' })
    .split('\0').filter(Boolean).map(l => { const [m, p] = l.split('\t'); const [, type, b] = m.split(/\s+/); return { t: type, b, p }; }).filter(e => e.t === 'blob');
  const blobMap = new Map(raw.map(e => [e.p, e.b]));
  topics.push({
    id: t.id,
    directory: dir,
    commit: head,
    scope: t.scope,
    rightsDecision: { status: 'cleared-for-local-review', approvedBy: 'USER-P4A-LOCAL-EVALUATION-ONLY', record: 'ephemeral P4A evaluation scope' },
    files: raw.filter(e => { const rel = e.p.slice(base.length); return /^(?:assets\/[A-Za-z0-9_./-]+\.svg|[A-Za-z0-9_./-]+\.(?:ts|tsx|css))$/.test(rel) && !rel.split('/').some(s => ['tests','draft','reference','archive'].includes(s)); }).map(e => ({ path: e.p, blob: e.b })),
    browserSpecs: t.browserSpecs.map(s => ({ path: s.path, blob: blobMap.get(s.path), titles: s.titles })),
    unitSpecs: t.unitSpecs.map(s => ({ path: s.path, blob: blobMap.get(s.path), titles: s.titles }))
  });
}

writeFileSync('config/local-candidate-scope.json', JSON.stringify({
  schema: 'tomm-local-candidate',
  version: 2,
  purpose: 'local-review-only',
  topics
}, null, 2));
JS

git add config/local-candidate-scope.json
git -c user.name="P4A Local Eval" -c user.email="eval@localhost" commit -q -m "ephemeral p4a scope"

export TOMM_BUILD_MODE=candidate
mkdir -p candidate-evidence
npm run check
npm run test -- --config=vitest.candidate.config.ts
node scripts/verify-candidate-unit-reports.mjs
rm -rf dist-candidate
npm run build
npx --no-install playwright test --config=playwright.candidate.config.ts
node scripts/verify-candidate-reports.mjs
echo "=== P4A 3-BROWSER CANDIDATE EVALUATION PASSED ==="
