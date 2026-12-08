#!/usr/bin/env bash
# P4B formal local qualification; no disposable credentials.
# Preserves all evidence on success, test failure, build failure, or interruption.
# Requires externally authorized nonempty scope; never edits scope or tests.
set -euo pipefail
[[ "${2:-all}" == all || "${2:-all}" == technical ]] || { echo 'Use all (formal) or technical (empty-scope tests only)' >&2; exit 1; }
[[ "${P4A_EVAL_PROPOSAL:-0}" != 1 ]] || exit 1
[[ "${TOMM_DISPOSABLE_EVALUATION:-0}" != 1 ]] || exit 1
[[ "${GITHUB_ACTIONS:-}" != true ]] || exit 1
if [[ "$(uname -s)" != Linux ]]; then
  echo 'Use Linux/WSL for P4A-R1 qualification.' >&2
  exit 1
fi

export WORK="${1:-$PWD}"
MODE_FILTER="${2:-all}"
export EVID_DIR="${3:-${P4A_EVIDENCE_DIR:-$WORK/../p4b-evidence}}"
[[ ! -e "$EVID_DIR" ]] || { echo "Use a new external evidence directory" >&2; exit 1; }
mkdir -p "$EVID_DIR"
EVID_DIR="$(realpath "$EVID_DIR")"
WORK="$(realpath "$WORK")"
[[ "$EVID_DIR/" != "$WORK/"* ]] || { echo "Evidence directory must be external" >&2; exit 1; }
mkdir -p "$EVID_DIR"/{logs,toolchain,source,unit,browser,numerical,dist,playwright,screenshots,traces,candidate}

DISPOSITIONS_JSONL="$EVID_DIR/dispositions.jsonl"
rm -f "$DISPOSITIONS_JSONL"
touch "$DISPOSITIONS_JSONL"

OVERALL_RC=0
CURRENT_STEP="init"
declare -a BG_PIDS=()

ALL_STEPS=(
  "env-capture"
  "verify-toolchain"
  "lockfile-hash"
  "npm-ls"
  "npm-audit"
  "formal-admission"
  "r1-evidence-verification"
  "technical-source"
  "locked-install"
  "admission-regression"
  "check-production"
  "vitest-list-production"
  "vitest-production"
  "build-production"
  "verify-dist-production"
  "playwright-list-production"
  "e2e-production"
  "verify-reports-production"
  "visual-capture-production"
  "check-preview"
  "vitest-list-preview"
  "vitest-preview"
  "build-preview"
  "verify-dist-preview"
  "playwright-list-preview"
  "e2e-preview"
  "verify-reports-preview"
  "visual-capture-preview"
  "numerical-m02"
  "numerical-m03"
  "numerical-m04"
  "numerical-m05"
  "numerical-m06"
  "numerical-m07"
  "numerical-m08"
  "technical-unit-discovery"
  "technical-unit"
  "verify-technical-unit"
  "technical-browser-discovery"
  "source-clean"
  "candidate-checkedin-gate"
  "check-candidate"
  "vitest-list-candidate"
  "vitest-candidate"
  "verify-unit-candidate"
  "build-candidate"
  "verify-dist-candidate"
  "playwright-list-candidate"
  "e2e-candidate"
  "verify-reports-candidate"
  "visual-capture-candidate"
)

record_disposition() {
  local id="$1" status="$2" rc="$3" detail="$4"
  node -e '
    const fs = require("fs");
    fs.appendFileSync(process.argv[1], JSON.stringify({
      id: process.argv[2],
      status: process.argv[3],
      exitCode: Number(process.argv[4]),
      detail: process.argv[5],
      timestamp: new Date().toISOString()
    }) + "\n");
  ' "$DISPOSITIONS_JSONL" "$id" "$status" "$rc" "$detail"
}

run_step() {
  local id="$1" label="$2" fatal="$3"
  shift 3
  CURRENT_STEP="$id"
  local logfile="$EVID_DIR/logs/${id}.log"
  echo "=== [$id] $label ==="
  set +e
  ( "$@" ) 2>&1 | tee "$logfile"
  local -a statuses=("${PIPESTATUS[@]}")
  local rc="${statuses[0]}"
  if [[ "${statuses[1]}" -ne 0 ]]; then rc="${statuses[1]}"; fi
  set -e
  if [[ "$rc" -eq 0 ]]; then
    record_disposition "$id" "PASS" "$rc" "$label"
  else
    record_disposition "$id" "FAIL" "$rc" "$label (exit $rc)"
    if [[ "$fatal" == "fatal" ]]; then
      OVERALL_RC=1
    fi
  fi
  return "$rc"
}

with_report() {
  local source="$1" destination="$2" rc=0
  shift 2
  "$@" || rc=$?
  cp -a "$source" "$destination" || return 1
  return "$rc"
}

browser_run() {
  local evidence="$1" destination="$2" diagnostics="$3" rc=0
  shift 3
  with_report "$evidence/browser-results.json" "$destination" "$@" || rc=$?
  if [[ -d "$evidence/playwright-results" ]]; then
    mkdir -p "$diagnostics" && cp -a "$evidence/playwright-results/." "$diagnostics/" || return 1
  fi
  return "$rc"
}

archive_distribution() {
  local distribution="$1" evidence="$2" destination="$3"
  node scripts/verify-dist.mjs &&
    mkdir -p "$destination" &&
    cp "$evidence/dist-manifest.json" "$distribution/build-info.json" "$destination/" &&
    tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -C "$distribution" -czf "$destination/distribution.tar.gz" . &&
    (cd "$destination" && sha256sum distribution.tar.gz > distribution.sha256)
}

check_clean_source() {
  git diff --exit-code && [[ -z "$(git status --porcelain)" ]]
}

finalize_evidence() {
  local trap_rc=$?
  trap - EXIT INT TERM
  set +e
  for pid in "${BG_PIDS[@]:-}"; do
    kill "$pid" 2>/dev/null || true
  done
  if [[ "$trap_rc" -ne 0 && "$OVERALL_RC" -eq 0 ]]; then
    OVERALL_RC="$trap_rc"
  fi
  cd "$WORK" 2>/dev/null || true
  node -e '
    const fs = require("fs");
    const path = require("path");
    const crypto = require("crypto");
    const evidDir = process.argv[1];
    const overallRc = Number(process.argv[2]);
    const currentStep = process.argv[3];
    const allIds = process.argv.slice(4);
    const lines = fs.existsSync(path.join(evidDir, "dispositions.jsonl"))
      ? fs.readFileSync(path.join(evidDir, "dispositions.jsonl"), "utf8").split(/\r?\n/).filter(Boolean)
      : [];
    const recorded = new Map();
    for (const l of lines) { const obj = JSON.parse(l); recorded.set(obj.id, obj); }
    const steps = allIds.map(id => recorded.get(id) ?? { id, status: "NOT RUN", exitCode: null, detail: "Not executed (stopped or skipped before reaching step)", timestamp: null });
    const summaryCounts = { PASS: 0, FAIL: 0, BLOCKED: 0, "NOT RUN": 0 };
    for (const s of steps) summaryCounts[s.status] = (summaryCounts[s.status] ?? 0) + 1;
    fs.writeFileSync(path.join(evidDir, "dispositions.json"), JSON.stringify({ overallExitCode: overallRc, lastActiveStep: currentStep, summaryCounts, steps }, null, 2) + "\n");

    const files = [];
    const walk = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a,b)=>a.name.localeCompare(b.name))) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else {
          const rel = path.relative(evidDir, p).split(path.sep).join("/");
          if (rel === "SHA256SUMS" || rel === "evidence-manifest.json") continue;
          const b = fs.readFileSync(p);
          files.push({ path: rel, bytes: b.length, sha256: crypto.createHash("sha256").update(b).digest("hex") });
        }
      }
    };
    walk(evidDir);
    fs.writeFileSync(path.join(evidDir, "SHA256SUMS"), files.map(f => `${f.sha256}  ${f.path}`).join("\n") + "\n");
    const sourceMeta = fs.existsSync(path.join(evidDir, "source/git-and-env.json")) ? JSON.parse(fs.readFileSync(path.join(evidDir, "source/git-and-env.json"), "utf8")) : {};
    fs.writeFileSync(path.join(evidDir, "evidence-manifest.json"), JSON.stringify({
      schema: "tomm-p4b-evidence-manifest",
      generatedUTC: new Date().toISOString(),
      sourceCommit: sourceMeta.commit ?? null,
      sourceTree: sourceMeta.tree ?? null,
      containerDigest: sourceMeta.containerDigest ?? null,
      overallExitCode: overallRc,
      summaryCounts,
      filesCount: files.length,
      files
    }, null, 2) + "\n");
  ' "$EVID_DIR" "$OVERALL_RC" "$CURRENT_STEP" "${ALL_STEPS[@]}"
  local manifest_rc=$?
  if [[ "$manifest_rc" -ne 0 ]]; then OVERALL_RC=1; fi
  echo "=== Evidence finalized in $EVID_DIR (overall_rc=$OVERALL_RC) ==="
  exit "$OVERALL_RC"
}
trap finalize_evidence EXIT
trap 'OVERALL_RC=130; exit 130' INT
trap 'OVERALL_RC=143; exit 143' TERM

cd "$WORK"
unset TOMM_PREVIEW_IDS GITHUB_SHA TOMM_BUILD_MODE
export CI=true
export PLAYWRIGHT_HTML_OPEN=never
run_step "env-capture" "Capture Git commit, tree, clean status, and OS/container metadata" fatal node -e '
  const { execFileSync } = require("child_process");
  const fs = require("fs");
  const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
  const out = {
    commit: git("rev-parse", "HEAD"),
    tree: git("rev-parse", "HEAD^{tree}"),
    branch: git("rev-parse", "--abbrev-ref", "HEAD"),
    dirtyStatus: git("status", "--porcelain"),
    uname: execFileSync("uname", ["-a"], { encoding: "utf8" }).trim(),
    osRelease: fs.existsSync("/etc/os-release") ? fs.readFileSync("/etc/os-release", "utf8").trim() : null,
    containerImage: process.env.CONTAINER_IMAGE_NAME ?? "tomm-qual:24.04",
    containerDigest: process.env.CONTAINER_IMAGE_DIGEST ?? null,
    capturedUTC: new Date().toISOString()
  };
  fs.writeFileSync(process.env.EVID_DIR + "/source/git-and-env.json", JSON.stringify(out, null, 2) + "\n");
' || true

if [[ "$MODE_FILTER" == all ]]; then
  if [[ -z "${TOMM_P4B_APPROVAL_FILE:-}" || -z "${TOMM_P4B_APPROVAL_SHA256:-}" ]]; then
    record_disposition "formal-admission" "BLOCKED" 2 "External owner authorization absent"
    exit 2
  fi
  run_step "formal-admission" "Verify externally authorized exact scope" fatal bash -euo pipefail -c 'node scripts/verify-p4b-admission.mjs > "$EVID_DIR/source/formal-admission.json"' || exit 1
  if [[ -z "${TOMM_P4A_R1_ARCHIVE:-}" ]]; then
    record_disposition "r1-evidence-verification" "BLOCKED" 2 "Original evidence archive absent"
    exit 2
  fi
  run_step "r1-evidence-verification" "Verify original evidence archive bytes" fatal bash -euo pipefail -c 'python3 scripts/verify-p4a-r1-evidence.py "$TOMM_P4A_R1_ARCHIVE" > "$EVID_DIR/source/r1-evidence-verification.json"' || exit 1
else
  record_disposition "formal-admission" "BLOCKED" 2 "Technical-only mode: no formal candidate admission"
  run_step "technical-source" "Verify exact empty-scope source and test pins" fatal bash -euo pipefail -c 'node scripts/verify-p4a-r2-technical.mjs > "$EVID_DIR/source/technical-source.json"' || exit 1
  if [[ -n "${TOMM_P4A_R1_ARCHIVE:-}" ]]; then
    run_step "r1-evidence-verification" "Verify original evidence archive bytes" fatal bash -euo pipefail -c 'python3 scripts/verify-p4a-r1-evidence.py "$TOMM_P4A_R1_ARCHIVE" > "$EVID_DIR/source/r1-evidence-verification.json"' || true
  else
    record_disposition "r1-evidence-verification" "BLOCKED" 2 "Original archive not supplied; technical tests may continue"
  fi
fi
run_step "admission-regression" "Exercise admission, ledger and report validation" fatal node --test scripts/p4b-admission.test.mjs scripts/p4b-dispositions.test.mjs scripts/browser-inventory.test.mjs || exit 1
run_step "locked-install" "Install pinned dependencies without changing lock" fatal bash -euo pipefail -c 'test "$(node -v)" = v24.23.0 && test "$(npm -v)" = 11.21.3 && npm ci --no-audit --no-fund' || exit 1

run_step "verify-toolchain" "Verify pinned Node, npm, TypeScript, and browser binaries" fatal bash -euo pipefail -c '
  node scripts/verify-toolchain.mjs
  cp w1-evidence/toolchain.json "$EVID_DIR/toolchain/dependency-licences.json"
  node scripts/verify-native-browsers.mjs > "$EVID_DIR/toolchain/native-browsers.json"
  node -e '\''
    const { execFileSync } = require("child_process");
    const fs = require("fs");
    const run = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8" }).trim();
    const bw = process.env.PLAYWRIGHT_BROWSERS_PATH || "/root/.cache/ms-playwright";
    const out = {
      node: process.version,
      npm: run("npm", ["-v"]),
      tsc: run("npx", ["--no-install", "tsc", "--version"]),
      python3: run("python3", ["--version"]),
      playwright: run("npx", ["--no-install", "playwright", "--version"]),
      browsers: fs.existsSync(bw) ? fs.readdirSync(bw).sort() : []
    };
    fs.writeFileSync(process.env.EVID_DIR + "/toolchain/versions.json", JSON.stringify(out, null, 2) + "\n");
  '\''
' || true

run_step "lockfile-hash" "Verify package.json and locked package-lock.json SHA-256" fatal bash -euo pipefail -c '
  sha256sum package.json package-lock.json | tee "$EVID_DIR/toolchain/package-hashes.txt"
  test "$(sha256sum package-lock.json | cut -d" " -f1)" = "ecde52d78440d94858032ae904d358f4982f004b95a8d4cf17cf56ea4deff9a3"
' || true

run_step "npm-ls" "Capture full npm dependency tree" fatal bash -euo pipefail -c '
  npm ls --all --json > "$EVID_DIR/toolchain/npm-ls.json"
' || true

run_step "npm-audit" "Capture security audit at low threshold" fatal bash -euo pipefail -c '
  npm audit --audit-level=low --json > "$EVID_DIR/toolchain/npm-audit.json"
' || true


capture_visuals() {
  local mode="$1"
  shift
  local routes=("$@")
  local port=4173
  if [[ "$mode" == "candidate" ]]; then port=4174; fi
  TOMM_BUILD_MODE="$mode" node scripts/serve-build.mjs >/dev/null 2>&1 &
  local srv_pid=$!
  BG_PIDS+=("$srv_pid")
  for _ in $(seq 1 40); do
    if node -e "fetch(\"http://127.0.0.1:${port}/\").then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"; then
      break
    fi
    sleep 0.25
  done
  node --input-type=module - "$mode" "$EVID_DIR" "$port" "${routes[@]}" << 'NODE'
    import { chromium } from 'playwright';
    import { mkdirSync } from 'node:fs';
    const [mode, evidDir, port, ...routes] = process.argv.slice(2);
    mkdirSync(`${evidDir}/screenshots/${mode}`, { recursive: true });
    mkdirSync(`${evidDir}/traces/${mode}`, { recursive: true });
    const browser = await chromium.launch();
    try {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx.tracing.start({ screenshots: true, snapshots: true });
      const page = await ctx.newPage();
      for (const route of routes) {
        await page.goto(`http://127.0.0.1:${port}${route}`, { waitUntil: 'networkidle' });
        const slug = route.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'home';
        await page.screenshot({ path: `${evidDir}/screenshots/${mode}/${slug}-1280.png`, fullPage: true });
        await page.setViewportSize({ width: 320, height: 640 });
        await page.screenshot({ path: `${evidDir}/screenshots/${mode}/${slug}-320.png`, fullPage: false });
        await page.setViewportSize({ width: 1280, height: 800 });
      }
      await ctx.tracing.stop({ path: `${evidDir}/traces/${mode}/trace.zip` });
      await ctx.close();
    } finally {
      await browser.close();
    }
NODE
  local rc=$?
  kill "$srv_pid" 2>/dev/null || true
  wait "$srv_pid" 2>/dev/null || true
  return "$rc"
}

if [[ "$MODE_FILTER" == "all" || "$MODE_FILTER" == "technical" ]]; then
  for mode in production preview; do
    export TOMM_BUILD_MODE="$mode"
    rm -rf w1-evidence dist
    mkdir -p w1-evidence "$EVID_DIR/unit/$mode" "$EVID_DIR/browser/$mode" "$EVID_DIR/dist/$mode" "$EVID_DIR/playwright/$mode"

    run_step "check-$mode" "Typecheck, lint, and generate catalogue ($mode)" fatal npm run check || true
    run_step "vitest-list-$mode" "Record Vitest test discovery ($mode)" fatal bash -euo pipefail -c '
      npx --no-install vitest list --json > "$EVID_DIR/unit/$1/discovery.json"
    ' _ "$mode" || true
    run_step "vitest-$mode" "Execute Vitest unit suite ($mode)" fatal with_report w1-evidence/unit-results.json "$EVID_DIR/unit/$mode/" npm run test || true

    run_step "build-$mode" "Build distribution ($mode)" fatal npm run build || true
    run_step "verify-dist-$mode" "Verify and retain exact distribution ($mode)" fatal archive_distribution dist w1-evidence "$EVID_DIR/dist/$mode" || true

    run_step "playwright-list-$mode" "Record Playwright browser test discovery ($mode)" fatal bash -euo pipefail -c '
      npx --no-install playwright test --list > "$EVID_DIR/browser/$1/discovery.txt"
    ' _ "$mode" || true

    run_step "e2e-$mode" "Execute 3-browser Playwright suite ($mode)" fatal browser_run w1-evidence "$EVID_DIR/browser/$mode/" "$EVID_DIR/playwright/$mode" npx --no-install playwright test --workers="${PLAYWRIGHT_WORKERS:-1}" || true

    run_step "verify-reports-$mode" "Verify exact required suite coverage ($mode)" fatal node scripts/verify-test-reports.mjs || true

    if [[ "$mode" == "production" ]]; then
      run_step "visual-capture-$mode" "Capture browser screenshots and trace ($mode)" fatal capture_visuals "$mode" "/" "/#/lab/M01/intro" || true
    else
      run_step "visual-capture-$mode" "Capture browser screenshots and trace ($mode)" fatal capture_visuals "$mode" "/" "/#/lab/M01/intro" "/review/m03/" || true
    fi

    rm -rf w1-evidence dist
  done
  unset TOMM_BUILD_MODE

  run_step "numerical-m02" "Execute M02 standalone science and P4A replay" fatal bash -euo pipefail -c '
    node topics/M02-mobility-mechanisms/tests/p2-isolated-science.mjs > "$EVID_DIR/numerical/m02-p2-science.json"
    node topics/M02-mobility-mechanisms/tests/p4b-replay.mjs > "$EVID_DIR/numerical/m02-p4b-replay.json"
  ' || true

  run_step "numerical-m03" "Execute M03 reference, edge, 80-digit Python, and P2 replay" fatal bash -euo pipefail -c '
    node topics/M03-four-bar/tests/reference.mjs --check > "$EVID_DIR/numerical/m03-reference.txt"
    node topics/M03-four-bar/tests/edge-reference.mjs --check > "$EVID_DIR/numerical/m03-edge.txt"
    python3 topics/M03-four-bar/tests/high_precision.py > "$EVID_DIR/numerical/m03-high-precision.json"
    node topics/M03-four-bar/tests/p2-isolated-run.cjs > "$EVID_DIR/numerical/m03-p2-isolated.json"
  ' || true

  run_step "numerical-m04" "Execute M04 120-digit Python and reference/topology interval probes" fatal bash -euo pipefail -c '
    python3 topics/M04-single-slider-crank-inversions/tests/p2-high-precision-reference.py > "$EVID_DIR/numerical/m04-hp-summary.json"
    cp /tmp/m04-p2-hp.json "$EVID_DIR/numerical/m04-hp-data.json"
    node --input-type=module - << "NODE" > "$EVID_DIR/numerical/m04-probes.json"
      import { readFileSync } from "node:fs";
      import { build } from "esbuild";
      import { runReferences, runHighPrecision } from "./topics/M04-single-slider-crank-inversions/tests/p2-reference-probe.mjs";
      import { runTopology } from "./topics/M04-single-slider-crank-inversions/tests/p2-topology-probe.mjs";
      await build({ entryPoints: ["topics/M04-single-slider-crank-inversions/model.ts"], bundle: true, platform: "node", format: "esm", outfile: "/tmp/m04-probe-model.mjs", external: ["node:*"] });
      const mod = await import("/tmp/m04-probe-model.mjs");
      const fixture = JSON.parse(readFileSync("./topics/M04-single-slider-crank-inversions/draft/fixtures.json", "utf8"));
      const hp = JSON.parse(readFileSync("/tmp/m04-p2-hp.json", "utf8"));
      const ref = runReferences(mod, fixture);
      const hpRes = runHighPrecision(mod, hp);
      const topo = runTopology(mod, fixture);
      if (ref.failures.length || hpRes.failures.length || topo.failures.length) process.exitCode = 1;
      console.log(JSON.stringify({ ref: { ...ref, rows: ref.rows.length }, hpRes, topo }, null, 2));
NODE
  ' || true

  run_step "numerical-m05" "Execute M05 isolated reference and evidence probe" fatal bash -euo pipefail -c '
    node topics/M05-quick-return-mechanisms/tests/p2-isolated-reference.mjs > "$EVID_DIR/numerical/m05-reference.json"
  ' || true

  run_step "numerical-m06" "Compile M06 CJS core and execute reference, session, isolated checks" fatal bash -euo pipefail -c '
    rm -rf /tmp/m06-cjs
    npx --no-install tsc --outDir /tmp/m06-cjs --module commonjs --moduleResolution node --target es2022 --esModuleInterop --skipLibCheck --rootDir . \
      topics/M06-double-slider-inversions/model.ts \
      topics/M06-double-slider-inversions/session.ts \
      topics/M06-double-slider-inversions/learning.ts \
      topics/M06-double-slider-inversions/evidence.ts \
      topics/M06-double-slider-inversions/tests/oracle.ts \
      src/shared/scientific-run.ts src/shared/run-admission.ts src/shared/notebook-codec.ts src/shared/learning-history.ts
    node topics/M06-double-slider-inversions/tests/p2-reference-check.mjs /tmp/m06-cjs "$EVID_DIR/numerical/m06-ref.json"
    node topics/M06-double-slider-inversions/tests/p2-session-check.mjs /tmp/m06-cjs "$EVID_DIR/numerical/m06-ses.json"
    node topics/M06-double-slider-inversions/tests/isolated-check.mjs /tmp/m06-cjs topics/M06-double-slider-inversions/draft/fixtures.json "$EVID_DIR/numerical/m06-iso.json"
  ' || true

  run_step "numerical-m07" "Execute M07 isolated owner, comparison, determinism, and Peaucellier checks" fatal bash -euo pipefail -c '
    node topics/M07-special-linkages/tests/p2-isolated-run.cjs > "$EVID_DIR/numerical/m07-p2-isolated.json"
  ' || true

  run_step "numerical-m08" "Execute M08 P4A static synthesis replay" fatal bash -euo pipefail -c '
    node topics/M08-mechanism-synthesis/tests/p4a-replay.mjs > "$EVID_DIR/numerical/m08-p4a-replay.json"
  ' || true
fi

if [[ "$MODE_FILTER" == technical ]]; then
  export TOMM_BUILD_MODE=production
  rm -rf candidate-evidence
  mkdir -p candidate-evidence
  run_step "technical-unit-discovery" "Discover exact draft unit tests without enabling runtime" fatal bash -euo pipefail -c 'npm run generate && npx --no-install vitest list --config=vitest.p4a-r2.config.mjs --json > "$EVID_DIR/candidate/technical-unit-discovery.json"' || true
  run_step "technical-unit" "Execute draft unit tests without candidate admission" fatal with_report candidate-evidence/r2-technical-unit-results.json "$EVID_DIR/candidate/" npx --no-install vitest run --config=vitest.p4a-r2.config.mjs || true
  run_step "verify-technical-unit" "Verify exact passing draft unit inventory" fatal node scripts/verify-p4a-r2-unit-report.mjs || true
  run_step "technical-browser-discovery" "Collect draft browser titles without runtime admission and reconcile native discovery" fatal bash -euo pipefail -c '
    npx --no-install playwright test --config=playwright.discovery.config.mjs --list > "$EVID_DIR/candidate/technical-browser-discovery.json"
    node scripts/verify-draft-discovery.mjs "$EVID_DIR/candidate/technical-unit-discovery.json" "$EVID_DIR/candidate/technical-browser-discovery.json"
  ' || true
  record_disposition "candidate-checkedin-gate" "BLOCKED" 2 "Operational candidate remains empty; candidate build and browser suites not executed"
  unset TOMM_BUILD_MODE
  run_step "source-clean" "Verify final checkout cleanliness" fatal check_clean_source || true
  node scripts/verify-p4b-dispositions.mjs technical "$EVID_DIR" > "$EVID_DIR/source/qualification-assessment.json" || OVERALL_RC=1
  if [[ "$OVERALL_RC" -eq 0 ]]; then OVERALL_RC=2; fi
  exit "$OVERALL_RC"
fi
run_step "candidate-checkedin-gate" "Revalidate authorized checked-in candidate" fatal node scripts/verify-p4b-admission.mjs || exit 1
    export TOMM_BUILD_MODE=candidate
    rm -rf candidate-evidence
    mkdir -p candidate-evidence

    run_step "check-candidate" "Typecheck, lint, and generate 8-topic candidate catalogue" fatal npm run check || true
    run_step "vitest-list-candidate" "Record Vitest candidate test discovery" fatal bash -euo pipefail -c '
      npx --no-install vitest list --config=vitest.candidate.config.ts --json > "$EVID_DIR/candidate/unit-discovery.json"
    ' || true
    run_step "vitest-candidate" "Execute 8-topic Vitest candidate suite" fatal with_report candidate-evidence/unit-results.json "$EVID_DIR/candidate/" npm run test -- --config=vitest.candidate.config.ts || true

    run_step "verify-unit-candidate" "Verify exact candidate unit test titles" fatal node scripts/verify-candidate-unit-reports.mjs || true

    rm -rf dist-candidate
    run_step "build-candidate" "Build 8-topic local candidate bundle" fatal npm run build || true
    run_step "verify-dist-candidate" "Verify and retain authorized candidate distribution" fatal archive_distribution dist-candidate candidate-evidence "$EVID_DIR/dist/candidate" || true

    run_step "playwright-list-candidate" "Record Playwright candidate discovery" fatal bash -euo pipefail -c '
      npx --no-install playwright test --list --config=playwright.candidate.config.ts > "$EVID_DIR/candidate/browser-discovery.txt"
    ' || true

    run_step "e2e-candidate" "Execute 3-browser Playwright candidate suite" fatal browser_run candidate-evidence "$EVID_DIR/candidate/" "$EVID_DIR/playwright/candidate" npx --no-install playwright test --config=playwright.candidate.config.ts --workers="${PLAYWRIGHT_WORKERS:-1}" || true

    run_step "verify-reports-candidate" "Verify exact candidate browser report inventory" fatal node scripts/verify-candidate-reports.mjs || true
    run_step "visual-capture-candidate" "Capture candidate route screenshots and trace" fatal capture_visuals "candidate" "/#/lab/M02/intro" "/#/lab/M03/concepts" "/#/lab/M04/solve" "/#/lab/M05/solve" "/#/lab/M06/solve" "/#/lab/M07/solve" "/#/lab/M08/solve" || true

unset TOMM_BUILD_MODE
run_step "source-clean" "Verify final checkout cleanliness" fatal check_clean_source || true
node scripts/verify-p4b-dispositions.mjs all "$EVID_DIR" > "$EVID_DIR/source/qualification-assessment.json" || OVERALL_RC=1
exit "$OVERALL_RC"
