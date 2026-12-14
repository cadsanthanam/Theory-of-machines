#!/usr/bin/env bash
# Local baseline qualification, not a publication or manual/scientific approval.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
if [[ "$(uname -s)" != Linux ]]; then echo 'Use Linux/WSL for CI-compatible qualification.' >&2; exit 1; fi
if [[ -n "$(git status --porcelain)" ]]; then echo 'A clean committed worktree is required.' >&2; exit 1; fi
unset TOMM_PREVIEW_IDS GITHUB_SHA
export CI=true
mkdir -p local-evidence
out="$(mktemp -d "$PWD/local-evidence/$(git rev-parse --short HEAD)-XXXXXXXX")"
if [[ -e w1-evidence ]]; then mv w1-evidence "$out/previous-evidence"; fi
mkdir -p w1-evidence
mode=setup
finish() {
  code=$?
  trap - EXIT
  if [[ -d w1-evidence ]]; then mv w1-evidence "$out/$mode-evidence"; fi
  if [[ ( "$mode" == production || "$mode" == preview ) && -d dist && ! -e "$out/$mode-dist" ]]; then cp -a dist "$out/$mode-dist"; fi
  printf '%s\n' "$code" > "$out/exit-code.txt"
  echo "Local evidence: $out (exit $code)"
  exit "$code"
}
trap finish EXIT
exec > >(tee "$out/qualification.log") 2>&1
git rev-parse HEAD > "$out/commit.txt"
git rev-parse HEAD^{tree} > "$out/tree.txt"
node scripts/verify-toolchain.mjs
node --test scripts/ordinary-report-inventory.test.mjs scripts/r3f-upstream-notice.test.mjs
sha256sum package.json package-lock.json > w1-evidence/lock.sha256
# Match the current qualified baseline pin in platform-ci.yml.
test "$(sha256sum package-lock.json | cut -d' ' -f1)" = 91ad1fa110af7e2bcc95efe3f4c4374105298a3d7932f24012953c2320bed68d
npm ci --no-audit --no-fund
sha256sum -c w1-evidence/lock.sha256
git diff --exit-code -- package.json package-lock.json
npm ls --all --json > w1-evidence/dependency-tree.json
npm audit --audit-level=low --json > w1-evidence/audit.json
if [[ ${TOMM_INSTALL_BROWSER_DEPS:-0} == 1 ]]; then
  npx --no-install playwright install --with-deps chromium firefox webkit
else
  npx --no-install playwright install chromium firefox webkit
fi
node scripts/verify-native-browsers.mjs > w1-evidence/native-browsers.json
mv w1-evidence "$out/setup-evidence"
case "${TOMM_QUALIFY_MODE:-both}" in
 both) modes=(production preview);;
 production|preview) modes=("$TOMM_QUALIFY_MODE");;
 *) echo 'Invalid qualification mode' >&2; exit 1;;
esac
for mode in "${modes[@]}"; do
  export TOMM_BUILD_MODE="$mode"
  mkdir -p w1-evidence
  npm run check
  npx --no-install vitest list --json > w1-evidence/unit-discovery.json
  npm run test
  node topics/M03-four-bar/tests/reference.mjs --check
  node topics/M03-four-bar/tests/edge-reference.mjs --check
  rm -rf dist
  npm run build
  npx --no-install playwright test --list --reporter=json > w1-evidence/browser-discovery.json
  node scripts/verify-ordinary-discovery.mjs w1-evidence/unit-discovery.json w1-evidence/browser-discovery.json > w1-evidence/discovery-verification.json
  npm run test:e2e -- --workers=1
  node scripts/verify-test-reports.mjs
  git diff --exit-code
  mv w1-evidence "$out/$mode-evidence"
  cp -a dist "$out/$mode-dist"
done
mode=complete
echo 'Requested local qualification modes passed. Manual/scientific/release gates are separate.'
