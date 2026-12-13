# M01 demonstration guide — baseline review only / NOT DEMONSTRATION READY

The complete 3D PoC is blocked by dependency notice admission. Do not present this guide as the requested completed demonstration or as verified startup. The actual committed manifest remains 2d-only draft. No application distribution or screenshot has been generated for this checkpoint.

## Reproduce the existing review source (optional; not local Codex)

The following adapts the existing repository's Linux startup instructions to the exact original verified repair baseline. Node 24.23.0/npm 11.21.3 required. Commands have not been executed as a full build in this session.

```bash
git clone --branch repair/m01-f05 -c core.autocrlf=false https://github.com/cadsanthanam/Theory-of-machines.git
cd Theory-of-machines
git checkout --detach f926f0e9c211d964c654242c8b614e82838edfe4
test "$(git rev-parse 'HEAD^{tree}')" = a62986c1169b6a57795fe8166ba7a60be11fbc80
node --version
npm --version
npm ci --no-audit --no-fund
TOMM_BUILD_MODE=preview npm run dev -- --host 127.0.0.1
```

Use the actual localhost URL printed by Vite. Preview mode is required because the existing generator admits the M01 owner-authorized draft review only in preview; production deliberately excludes it. Existing M01 introduction, concepts, experiment, solve, assessment, summary and notebook interfaces are authored, not newly end-to-end verified here. The spatial SVG projection is not genuine WebGL. Do not present existing learning records as evidence of a new successful demonstration. No public hosting or formal academic approval.

When dependency admission and actual renderer/application testing are complete, replace this blocked guide with the real timed 8–12-minute walkthrough, reproducible qualified distribution, screenshots and exact build identity. The full learning journey, six WebGL joints, switching parity, actual guided observations, assessments and notebook export must be demonstrated on the real application.
