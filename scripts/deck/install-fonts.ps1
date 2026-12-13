# Installs the deck's fonts (docs/prezentare/fonturi) for the current Windows user, so PowerPoint
# renders the deck with them and embeds them on save. No admin rights needed. Safe to run twice.
$ErrorActionPreference = "Stop"
$src = Join-Path $PSScriptRoot "..\..\docs\prezentare\fonturi"
$dest = Join-Path $env:LOCALAPPDATA "Microsoft\Windows\Fonts"
$reg = "HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts"
New-Item -ItemType Directory -Force -Path $dest | Out-Null
if (-not (Test-Path $reg)) { New-Item -Path $reg -Force | Out-Null }

$names = @{
  "InstrumentSans-Regular.ttf"  = "Instrument Sans (TrueType)"
  "InstrumentSans-Medium.ttf"   = "Instrument Sans Medium (TrueType)"
  "InstrumentSans-SemiBold.ttf" = "Instrument Sans SemiBold (TrueType)"
  "InstrumentSans-Bold.ttf"     = "Instrument Sans Bold (TrueType)"
  "GeistMono-Regular.ttf"       = "Geist Mono (TrueType)"
  "GeistMono-Medium.ttf"        = "Geist Mono Medium (TrueType)"
}

foreach ($file in $names.Keys) {
  $from = Join-Path $src $file
  $to = Join-Path $dest $file
  Copy-Item -Path $from -Destination $to -Force
  New-ItemProperty -Path $reg -Name $names[$file] -Value $to -PropertyType String -Force | Out-Null
  Write-Host "Installed: $file"
}
Write-Host "Done. Restart PowerPoint if it was open."
