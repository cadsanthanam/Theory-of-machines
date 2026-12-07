#!/usr/bin/env bash
# P4 local entry point. No pushes, dispatches, deploys or scope waivers.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
test "$(uname -s)" = Linux
test -z "$(git status --porcelain)"
if [[ "${GITHUB_ACTIONS:-}" == true ]]; then echo 'Local only.' >&2; exit 1; fi
unset TOMM_BUILD_MODE TOMM_PREVIEW_IDS GITHUB_SHA
mkdir -p local-evidence
out="$(mktemp -d "$PWD/local-evidence/p3b-$(git rev-parse --short HEAD)-XXXXXXXX")"
finish(){ code=$?; printf '%s\n' "$code" > "$out/exit-code.txt"; echo "P3B evidence: $out (exit $code)"; }
trap finish EXIT
exec > >(tee "$out/qualification.log") 2>&1
node scripts/verify-p3b-source.mjs | tee "$out/source.json"
if node --input-type=module -e "import {readFileSync} from 'node:fs'; process.exit(JSON.parse(readFileSync('config/local-candidate-scope.json','utf8')).topics.length===0?0:1)"; then
  bash scripts/qualify-local.sh
  echo 'BLOCKED: candidate scope empty. Baselines only; no candidate qualification claimed.' >&2
  exit 2
else
  bash scripts/qualify-candidate.sh
fi
