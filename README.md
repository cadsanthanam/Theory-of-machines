# Theory of Machines Virtual Laboratory

A free browser-based engineering learning platform. The review site shows a preview build of draft topics (the build holds all 52 topics since 30 December 2026, every one a draft awaiting faculty review). It is not a formal production release. See [docs/STATUS.md](docs/STATUS.md) for the commit it serves.

**Review site (drafts):** https://tomm-virtual-lab.cadsanthanam.workers.dev

**Older GitHub Pages copy (3 December 2026):** https://cadsanthanam.github.io/Theory-of-machines/

## Start here

- [AGENTS.md](AGENTS.md) — first read for any human or AI contributor.
- [Master SSOT v0.11](SSOT.md) — sole common normative specification; approval is scoped.
- [Current project state](docs/STATUS.md) — actual milestones, blockers, evidence and next allowed work.
- [Repository map](docs/REPOSITORY_MAP.md) — module ownership and placement.
- [Local development and gated release](docs/LOCAL_DEVELOPMENT.md) — Windows and Linux/WSL commands.
- [Topic catalogue](TOPICS.md) — 52 planning entries, not an approved syllabus or release registry.
- [Topic template](topics/TOPIC_TEMPLATE.md) — non-normative template for one topic SSOT.

## Quick start (Windows PowerShell)

Install the Node and npm versions specified by package.json and .node-version, plus Git. Clone with line-ending conversion disabled to preserve frozen source bytes.

```powershell
git clone --branch development -c core.autocrlf=false https://github.com/cadsanthanam/Theory-of-machines.git
Set-Location Theory-of-machines
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\local.ps1 -Action Setup
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\local.ps1 -Action Run
```

Open the localhost URL printed by Vite. No GitHub runner is used. For later updates use the Sync action; run Setup again if the dependency lock changes. For a complete qualification use the Linux/WSL runner in the local development guide.

## Source of truth

Exactly three normative specification types exist: the master, an optional chapter SSOT per topic family, and one SSOT per authored topic. Do not duplicate platform rules in new specification files. The operational docs describe actual state and procedures, not new scientific or design authority. Preserve private source material outside this public repository.

Historical documentation: [initial migration audit](AUDIT_AND_MIGRATION.md), [archived v0.1 master](archive/SSOT-v0.1-reference-only.md), [previous README snapshot](archive/README-before-local-first.md). Historical observations are not current qualification evidence.

Public preview evidence: [v2.1 verified deployment](deployment/ui-v21-preview-result.json). See docs/STATUS.md for open gates. Ordinary development pushes do not run the platform CI; manually dispatch it only at an approved gate. The Pages workflow remains separate and consumes an exact verified preview artifact.
