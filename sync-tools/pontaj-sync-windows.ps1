$ErrorActionPreference = 'Stop'
if ($args.Count -ne 0) {
    if ($args.Count -ne 1 -or $args[0] -cnotin @('pontaj-sync://run', 'pontaj-sync://run/')) {
        throw 'Adresă Pontaj Sync invalidă.'
    }
    if ((Read-Host 'Pornești sincronizarea legislației? [d/N]') -notin @('d','y')) { exit 0 }
}
$fromProtocol = $args.Count -gt 0
try {
    if (-not (Get-Command git.exe -ErrorAction SilentlyContinue)) { throw 'Instalează Git pentru Windows.' }
    if (Get-Command py.exe -ErrorAction SilentlyContinue) {
        $python = 'py.exe'
        $options = @('-3')
    } elseif (Get-Command python.exe -ErrorAction SilentlyContinue) {
        $python = 'python.exe'
        $options = @()
    } else { throw 'Instalează Python 3.10+ cu pip și venv.' }
    & $python @options -c 'import sys, venv; sys.exit(sys.version_info < (3,10))'
    if ($LASTEXITCODE -ne 0) { throw 'Folosește Python 3.10+ cu pip și venv.' }
    $base = Join-Path $env:LOCALAPPDATA 'PontajSync'
    $repo = Join-Path $base 'repo'
    $remote = 'https://github.com/13kill13/Pontaj-Ture.git'
    $env:GIT_TERMINAL_PROMPT = '0'
    $env:PYTHONUTF8 = '1'
    New-Item -ItemType Directory -Force -Path $base | Out-Null
    if (-not (Test-Path -LiteralPath (Join-Path $repo '.git'))) {
        git.exe clone --depth 1 --sparse --filter=blob:none --single-branch --branch main --no-checkout $remote $repo
        if ($LASTEXITCODE -ne 0) { throw 'Nu pot descărca proiectul.' }
    } else {
        $url = git.exe -C $repo remote get-url origin
        if ($url -cne $remote) { throw 'Originea copiei locale nu corespunde.' }
        git.exe -C $repo fetch --depth 1 origin +refs/heads/main:refs/remotes/origin/main
        if ($LASTEXITCODE -ne 0) { Write-Warning 'Folosesc ultima versiune locală a programului.' }
    }
    git.exe -C $repo sparse-checkout set --no-cone '/mcp-legislatie/'
    if ($LASTEXITCODE -ne 0) { throw 'Actualizează Git pentru Windows.' }
    git.exe -C $repo checkout --quiet --detach origin/main
    if ($LASTEXITCODE -ne 0) { throw 'Nu pot actualiza scripturile.' }
    & $python @options (Join-Path $repo 'mcp-legislatie\launcher.py')
    exit $LASTEXITCODE
} finally {
    if ($fromProtocol) { Read-Host 'Enter pentru închidere' | Out-Null }
}
