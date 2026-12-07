#!/usr/bin/env bash
# Local only. Baseline qualification must pass before the isolated candidate suite.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
test "$(uname -s)" = Linux
test -z "$(git status --porcelain)"
unset TOMM_PREVIEW_IDS GITHUB_SHA
if [[ "${GITHUB_ACTIONS:-}" == true ]]; then echo 'Candidate qualification is local only.' >&2; exit 1; fi
mkdir -p local-evidence
out="$(mktemp -d "$PWD/local-evidence/candidate-$(git rev-parse --short HEAD)-XXXXXXXX")"
if [[ -d candidate-evidence ]]; then mv candidate-evidence "$out/previous-evidence"; fi
mkdir -p candidate-evidence
built=0
finish(){ code=$?; trap - EXIT; printf '%s\n' "$code" > "$out/exit-code.txt"; if [[ -d candidate-evidence ]]; then mv candidate-evidence "$out/evidence"; fi; if [[ "$built" == 1 && -d dist-candidate ]]; then cp -a dist-candidate "$out/dist-candidate"; fi; echo "Local candidate evidence: $out (exit $code)"; exit "$code"; }
trap finish EXIT
exec > >(tee "$out/qualification.log") 2>&1
git rev-parse HEAD > "$out/commit.txt"
sha256sum package.json package-lock.json config/local-candidate-scope.json > candidate-evidence/input.sha256
export TOMM_BUILD_MODE=candidate
node --input-type=module -e "import {readCandidateScope} from './scripts/candidate-policy.mjs';readCandidateScope()"
unset TOMM_BUILD_MODE
bash scripts/qualify-local.sh
export TOMM_BUILD_MODE=candidate
export CI=true
npm run check
npm run test -- --config=vitest.candidate.config.ts
node scripts/verify-candidate-unit-reports.mjs
if [[ -d dist-candidate ]]; then mv dist-candidate "$out/previous-dist-candidate"; fi
built=1
npm run build
npx --no-install playwright test --config=playwright.candidate.config.ts
node scripts/verify-candidate-reports.mjs
sha256sum -c candidate-evidence/input.sha256
git diff --exit-code
echo 'Local baseline and candidate automated suites passed; scientific/manual/release gates remain separate.'
