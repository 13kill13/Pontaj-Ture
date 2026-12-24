$ErrorActionPreference = 'Stop'
$root = 'HKCU:\Software\Classes\pontaj-sync'
$bin = Join-Path $env:LOCALAPPDATA 'PontajSync\bin'
$target = Join-Path $bin 'pontaj-sync-windows.ps1'
$source = Join-Path $PSScriptRoot 'pontaj-sync-windows.ps1'
if (-not (Test-Path -LiteralPath $source -PathType Leaf)) { throw 'Extrage tot pachetul. Lipsește pontaj-sync-windows.ps1.' }
if (Test-Path $root) {
    if ((Get-Item $root).GetValue('') -ne 'URL:Pontaj Sync') { throw 'Protocolul este folosit de o altă aplicație.' }
}
New-Item -ItemType Directory -Force -Path $bin | Out-Null
if ($source -ne $target) { Copy-Item -LiteralPath $source -Destination $target -Force }
$engine = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$command = '"{0}" -NoProfile -File "{1}" "%1"' -f $engine, $target
@($root, "$root\shell", "$root\shell\open", "$root\shell\open\command") | ForEach-Object {
    if (-not (Test-Path $_)) { New-Item -Path $_ | Out-Null }
}
Set-Item -Path $root -Value 'URL:Pontaj Sync'
New-ItemProperty -Path $root -Name 'URL Protocol' -Value '' -PropertyType String -Force | Out-Null
Set-Item -Path "$root\shell\open\command" -Value $command
Write-Host 'Protocolul pontaj-sync://run este configurat pentru utilizatorul curent.'
