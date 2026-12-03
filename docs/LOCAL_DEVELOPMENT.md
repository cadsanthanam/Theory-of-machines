# Local development and gated qualification

Operational procedure under Master D1/Q4. GitHub is source storage and gated publication, not the default compute runner.

## Windows quick preview

Install Git, Node 24.23.0 and npm 11.21.3 (verify package.json in future commits). Use a fresh clone with core.autocrlf=false; existing clones should verify frozen file hashes before builds. From PowerShell:

```powershell
git clone --branch development -c core.autocrlf=false https://github.com/cadsanthanam/Theory-of-machines.git
Set-Location Theory-of-machines
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\local.ps1 -Action Setup
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\local.ps1 -Action Run
```

Open the localhost URL printed by Vite. Stop with Ctrl+C. Setup installs pinned dependencies, no browser binaries unless -InstallBrowsers is supplied. For updates:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\local.ps1 -Action Sync
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\local.ps1 -Action Run
```
Sync requires the clean development branch and uses fast-forward only. If the dependency lock changes, rerun Setup. Never reset local work to force sync. Native Windows is for review and quick checks; the current toolchain verifier invokes Unix tar/npm and full qualification targets Linux. Windows execution of the new helper is not yet verified. No automatic software installation or machine-wide execution-policy changes.

## Full local qualification (Linux/WSL Ubuntu)

Use a separate clone on the Linux filesystem (not the Windows node_modules directory). Install the exact pinned Node/npm and Git; use Playwright's documented OS dependency installation if needed. From Linux/WSL:
```bash
git clone --branch development -c core.autocrlf=false https://github.com/cadsanthanam/Theory-of-machines.git
cd Theory-of-machines
bash scripts/qualify-local.sh
```
The runner requires a clean committed worktree, verifies toolchain and lock, installs dependencies, audits, installs Playwright browsers, then runs checks, unit/property tests, retained M03 reference checks, exact build, HTTP browser tests and shared report validation for both modes. If OS libraries are missing, install them explicitly with npx playwright install-deps chromium firefox webkit and rerun. It retains mode-specific evidence and dist in local-evidence/ (ignored). It does not push, dispatch Actions, deploy, grant approval, or certify physical-device/manual/science gates. The runner has not yet been executed on the owner's machine. Never use Windows and WSL npm installs interchangeably.

## Branches and release gates

development = ordinary integration; release-candidate = exact locally reviewed candidate; main = approved promotion and release records. CI is manual workflow_dispatch only. Existing historical resolver workflows are scoped to their historical branches and must not be triggered casually. Pages publishing remains triggered by an authorized main promotion-record change or explicit dispatch; do not edit its trigger, manifest or rollback casually.

At a gate: record the exact candidate and local evidence, verify topic approvals and unresolved manual gates, then fast-forward release-candidate without force after owner approval. Manually run the existing platform CI against that branch/commit only when authorized. Preserve both build modes and raw reports. For publication follow D1 and Q4; the existing Pages preview workflow consumes the qualified preview archive and verified rollback, not a local rebuild. Production deployment requires separate approved host/security and release gates. Do not assume a locally qualified build is publicly deployed. No private content in any Git branch.
