[CmdletBinding()]
param(
    [ValidateSet('Setup','Run','Sync','Check')]
    [string]$Action = 'Run',
    [switch]$InstallBrowsers
)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
function Invoke-Checked {
    param([string]$Exe, [string[]]$Arguments)
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Exe failed (exit $LASTEXITCODE)" }
}
if ($Action -eq 'Sync') {
    $branch = (& git branch --show-current).Trim()
    if ($LASTEXITCODE -ne 0 -or $branch -ne 'development') { throw 'Sync requires the development branch.' }
    $dirty = & git status --porcelain
    if ($LASTEXITCODE -ne 0 -or $dirty) { throw 'Commit or safely preserve local changes before syncing.' }
    $before = (Get-FileHash package-lock.json -Algorithm SHA256).Hash
    Invoke-Checked -Exe git -Arguments @('pull','--ff-only','origin','development')
    if ($before -ne (Get-FileHash package-lock.json -Algorithm SHA256).Hash) { Write-Warning 'Lock changed. Run Setup before Run or Check.' }
    exit 0
}
$package = Get-Content package.json -Raw | ConvertFrom-Json
$node = (& node --version).Trim()
if ($LASTEXITCODE -ne 0 -or $node -ne ('v' + $package.engines.node)) { throw "Required Node: $($package.engines.node)" }
$npm = (& npm.cmd --version).Trim()
if ($LASTEXITCODE -ne 0 -or $npm -ne $package.engines.npm) { throw "Required npm: $($package.engines.npm)" }
$env:TOMM_BUILD_MODE = 'preview'
Remove-Item Env:TOMM_PREVIEW_IDS -ErrorAction SilentlyContinue
switch ($Action) {
    'Setup' {
        Invoke-Checked -Exe npm.cmd -Arguments @('ci','--no-audit','--no-fund')
        if ($InstallBrowsers) { Invoke-Checked -Exe npx.cmd -Arguments @('--no-install','playwright','install','chromium','firefox','webkit') }
        Write-Host 'Setup complete. Run again with -Action Run.'
    }
    'Run' {
        if (-not (Test-Path node_modules/.bin/vite.cmd)) { throw 'Run Setup first.' }
        Invoke-Checked -Exe npm.cmd -Arguments @('run','dev','--','--host','127.0.0.1')
    }
    'Check' {
        Invoke-Checked -Exe npm.cmd -Arguments @('run','check')
        Invoke-Checked -Exe npm.cmd -Arguments @('run','test')
    }
}
