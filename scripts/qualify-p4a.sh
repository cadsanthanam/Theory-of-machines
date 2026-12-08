#!/usr/bin/env bash
# Reproducible host-persisted P4A-R1 qualification script.
# Preserves all evidence on success, test failure, build failure, or interruption.
# Never modifies checked-in config/local-candidate-scope.json, M01 tests, or M06 SVGs.
set -uo pipefail
if [[ "$(uname -s)" != Linux ]]; then
  echo 'Use Linux/WSL for P4A-R1 qualification.' >&2
  exit 1
fi

export WORK="${1:-$PWD}"
MODE_FILTER="${2:-all}"
export EVID_DIR="${3:-${P4A_EVIDENCE_DIR:-$WORK/../p4a-r1-evidence}}"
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
  "verify-p4a-source"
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
  "candidate-checkedin-gate"
  "proposal-eval-prep"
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
  ( "$@" ) > >(tee "$logfile") 2> >(tee -a "$logfile" >&2)
  local rc=$?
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

finalize_evidence() {
  local trap_rc=$?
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
      schema: "tomm-p4a-r1-evidence-manifest",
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
  echo "=== Evidence finalized in $EVID_DIR (overall_rc=$OVERALL_RC) ==="
  exit "$OVERALL_RC"
}
trap finalize_evidence EXIT INT TERM

cd "$WORK"
unset TOMM_PREVIEW_IDS GITHUB_SHA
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

run_step "verify-toolchain" "Verify pinned Node, npm, TypeScript, and browser binaries" fatal bash -c '
  node scripts/verify-toolchain.mjs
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

run_step "lockfile-hash" "Verify package.json and locked package-lock.json SHA-256" fatal bash -c '
  sha256sum package.json package-lock.json | tee "$EVID_DIR/toolchain/package-hashes.txt"
  test "$(sha256sum package-lock.json | cut -d" " -f1)" = "ecde52d78440d94858032ae904d358f4982f004b95a8d4cf17cf56ea4deff9a3"
' || true

run_step "npm-ls" "Capture full npm dependency tree" nonfatal bash -c '
  npm ls --all --json > "$EVID_DIR/toolchain/npm-ls.json"
' || true

run_step "npm-audit" "Capture security audit at low threshold" fatal bash -c '
  npm audit --audit-level=low --json > "$EVID_DIR/toolchain/npm-audit.json"
' || true

run_step "verify-p4a-source" "Run P4A-R1 source integrity and ownership check" fatal bash -c '
  node scripts/verify-p4a-source.mjs > "$EVID_DIR/source/verify-p4a-source.json"
  cat "$EVID_DIR/source/verify-p4a-source.json"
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

if [[ "$MODE_FILTER" == "all" ]]; then
  for mode in production preview; do
    export TOMM_BUILD_MODE="$mode"
    rm -rf w1-evidence dist
    mkdir -p w1-evidence "$EVID_DIR/unit/$mode" "$EVID_DIR/browser/$mode" "$EVID_DIR/dist/$mode" "$EVID_DIR/playwright/$mode"

    run_step "check-$mode" "Typecheck, lint, and generate catalogue ($mode)" fatal npm run check || true
    run_step "vitest-list-$mode" "Record Vitest test discovery ($mode)" fatal bash -c '
      npx --no-install vitest list --json > "$EVID_DIR/unit/$1/discovery.json"
    ' _ "$mode" || true
    run_step "vitest-$mode" "Execute Vitest unit suite ($mode)" fatal npm run test || true
    cp -a w1-evidence/unit-results.json "$EVID_DIR/unit/$mode/unit-results.json" 2>/dev/null || true

    run_step "build-$mode" "Build distribution ($mode)" fatal npm run build || true
    run_step "verify-dist-$mode" "Verify build manifest and asset constraints ($mode)" fatal node scripts/verify-dist.mjs || true
    cp -a w1-evidence/dist-manifest.json "$EVID_DIR/dist/$mode/dist-manifest.json" 2>/dev/null || true
    cp -a dist/build-info.json "$EVID_DIR/dist/$mode/build-info.json" 2>/dev/null || true

    run_step "playwright-list-$mode" "Record Playwright browser test discovery ($mode)" fatal bash -c '
      npx --no-install playwright test --list > "$EVID_DIR/browser/$1/discovery.txt"
    ' _ "$mode" || true

    run_step "e2e-$mode" "Execute 3-browser Playwright suite ($mode)" fatal npx --no-install playwright test --workers="${PLAYWRIGHT_WORKERS:-1}" || true
    cp -a w1-evidence/browser-results.json "$EVID_DIR/browser/$mode/browser-results.json" 2>/dev/null || true
    if [[ -d w1-evidence/playwright-results ]]; then
      cp -a w1-evidence/playwright-results/. "$EVID_DIR/playwright/$mode/" 2>/dev/null || true
    fi

    run_step "verify-reports-$mode" "Verify exact required suite coverage ($mode)" fatal node scripts/verify-test-reports.mjs || true

    if [[ "$mode" == "production" ]]; then
      run_step "visual-capture-$mode" "Capture browser screenshots and trace ($mode)" nonfatal capture_visuals "$mode" "/" "/#/lab/M01/intro" || true
    else
      run_step "visual-capture-$mode" "Capture browser screenshots and trace ($mode)" nonfatal capture_visuals "$mode" "/" "/#/lab/M01/intro" "/review/m03/" || true
    fi

    rm -rf w1-evidence dist
  done
  unset TOMM_BUILD_MODE

  run_step "numerical-m02" "Execute M02 standalone science and P4A replay" fatal bash -c '
    node topics/M02-mobility-mechanisms/tests/p2-isolated-science.mjs > "$EVID_DIR/numerical/m02-p2-science.json"
    node topics/M02-mobility-mechanisms/tests/p4a-replay.mjs > "$EVID_DIR/numerical/m02-p4a-replay.json"
  ' || true

  run_step "numerical-m03" "Execute M03 reference, edge, 80-digit Python, and P2 replay" fatal bash -c '
    node topics/M03-four-bar/tests/reference.mjs --check > "$EVID_DIR/numerical/m03-reference.txt"
    node topics/M03-four-bar/tests/edge-reference.mjs --check > "$EVID_DIR/numerical/m03-edge.txt"
    python3 topics/M03-four-bar/tests/high_precision.py > "$EVID_DIR/numerical/m03-high-precision.json"
    node topics/M03-four-bar/tests/p2-isolated-run.cjs > "$EVID_DIR/numerical/m03-p2-isolated.json"
  ' || true

  run_step "numerical-m04" "Execute M04 120-digit Python and reference/topology interval probes" fatal bash -c '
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

  run_step "numerical-m05" "Execute M05 isolated reference and evidence probe" fatal bash -c '
    node topics/M05-quick-return-mechanisms/tests/p2-isolated-reference.mjs > "$EVID_DIR/numerical/m05-reference.json"
  ' || true

  run_step "numerical-m06" "Compile M06 CJS core and execute reference, session, isolated checks" fatal bash -c '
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

  run_step "numerical-m07" "Execute M07 isolated owner, comparison, determinism, and Peaucellier checks" fatal bash -c '
    node topics/M07-special-linkages/tests/p2-isolated-run.cjs > "$EVID_DIR/numerical/m07-p2-isolated.json"
  ' || true

  run_step "numerical-m08" "Execute M08 P4A static synthesis replay" fatal bash -c '
    node topics/M08-mechanism-synthesis/tests/p4a-replay.mjs > "$EVID_DIR/numerical/m08-p4a-replay.json"
  ' || true
fi

echo "=== [candidate-checkedin-gate] Verifying empty checked-in scope fails closed ==="
CURRENT_STEP="candidate-checkedin-gate"
set +e
TOMM_BUILD_MODE=candidate node --input-type=module -e "import {readCandidateScope} from './scripts/candidate-policy.mjs'; readCandidateScope()" > "$EVID_DIR/logs/candidate-checkedin-gate.log" 2>&1
GATE_RC=$?
set -e
if [[ "$GATE_RC" -ne 0 ]]; then
  record_disposition "candidate-checkedin-gate" "BLOCKED" "$GATE_RC" "Checked-in config/local-candidate-scope.json intentionally empty pending D1-D6 approval; candidate runtime blocked as designed"
else
  record_disposition "candidate-checkedin-gate" "FAIL" 1 "ERROR: Empty config/local-candidate-scope.json did NOT fail closed!"
  OVERALL_RC=1
fi

if [[ "${P4A_EVAL_PROPOSAL:-0}" == "1" ]]; then
  export EVAL_CLONE="/tmp/p4a-eval-clone"
  rm -rf "$EVAL_CLONE"
  run_step "proposal-eval-prep" "Prepare clean disposable clone evaluating P4A-CANDIDATE-SCOPE-PROPOSAL.json without touching M06 SVGs or M01 tests" fatal bash -c '
    git clone "$WORK" "$EVAL_CLONE"
    cp -al "$WORK/node_modules" "$EVAL_CLONE/node_modules"
    cd "$EVAL_CLONE"
    node --input-type=module - << "NODE"
      import { readFileSync, writeFileSync } from "node:fs";
      const prop = JSON.parse(readFileSync("docs/P4A-CANDIDATE-SCOPE-PROPOSAL.json", "utf8"));
      const topics = prop.topics.map(t => ({
        id: t.id,
        directory: t.directory,
        commit: t.commit,
        scope: t.scope,
        rightsDecision: {
          status: "cleared-for-local-review",
          approvedBy: "LOCAL-ISOLATED-EVALUATION-HARNESS-ONLY",
          record: "Disposable evaluation clone only; D1-D6 remain OPEN in checked-in repo"
        },
        files: t.files,
        browserSpecs: t.browserSpecs,
        unitSpecs: t.unitSpecs
      }));
      writeFileSync("config/local-candidate-scope.json", JSON.stringify({
        schema: "tomm-local-candidate",
        version: 2,
        purpose: "local-review-only",
        topics
      }, null, 2) + "\n");
NODE
    git add config/local-candidate-scope.json
    git -c user.name="P4A-R1 Eval" -c user.email="eval@localhost" commit -q -m "disposable p4a-r1 proposal eval scope"
  ' || true

  if [[ -d "$EVAL_CLONE" ]]; then
    pushd "$EVAL_CLONE" >/dev/null
    export TOMM_BUILD_MODE=candidate
    mkdir -p candidate-evidence

    run_step "check-candidate" "Typecheck, lint, and generate 8-topic candidate catalogue" fatal npm run check || true
    run_step "vitest-list-candidate" "Record Vitest candidate test discovery" fatal bash -c '
      npx --no-install vitest list --config=vitest.candidate.config.ts --json > "$EVID_DIR/candidate/unit-discovery.json"
    ' || true
    run_step "vitest-candidate" "Execute 8-topic Vitest candidate suite" fatal npm run test -- --config=vitest.candidate.config.ts || true
    cp -a candidate-evidence/unit-results.json "$EVID_DIR/candidate/unit-results.json" 2>/dev/null || true

    run_step "verify-unit-candidate" "Verify exact candidate unit test titles" fatal node scripts/verify-candidate-unit-reports.mjs || true

    rm -rf dist-candidate
    run_step "build-candidate" "Build 8-topic local candidate bundle" fatal npm run build || true
    run_step "verify-dist-candidate" "Verify candidate bundle assets and SVG hashes" fatal node scripts/verify-dist.mjs || true
    cp -a candidate-evidence/dist-manifest.json "$EVID_DIR/dist/dist-manifest-candidate.json" 2>/dev/null || true
    cp -a dist-candidate/build-info.json "$EVID_DIR/dist/build-info-candidate.json" 2>/dev/null || true

    run_step "playwright-list-candidate" "Record Playwright candidate discovery" fatal bash -c '
      npx --no-install playwright test --list --config=playwright.candidate.config.ts > "$EVID_DIR/candidate/browser-discovery.txt"
    ' || true

    run_step "e2e-candidate" "Execute 3-browser Playwright candidate suite" fatal npx --no-install playwright test --config=playwright.candidate.config.ts --workers="${PLAYWRIGHT_WORKERS:-1}" || true
    cp -a candidate-evidence/browser-results.json "$EVID_DIR/candidate/browser-results.json" 2>/dev/null || true
    if [[ -d candidate-evidence/playwright-results ]]; then
      cp -a candidate-evidence/playwright-results/. "$EVID_DIR/playwright/candidate/" 2>/dev/null || true
    fi

    run_step "verify-reports-candidate" "Verify exact candidate browser report inventory" fatal node scripts/verify-candidate-reports.mjs || true
    run_step "visual-capture-candidate" "Capture candidate route screenshots and trace" nonfatal capture_visuals "candidate" "/#/lab/M02/intro" "/#/lab/M03/concepts" "/#/lab/M04/solve" "/#/lab/M05/solve" "/#/lab/M06/solve" "/#/lab/M07/solve" "/#/lab/M08/solve" || true

    popd >/dev/null
    rm -rf "$EVAL_CLONE"
  fi
fi

exit "$OVERALL_RC"
