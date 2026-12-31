# Puts the finished maps of this pack into Call of Duty (2003) and starts the game.
param([string]$Game = '', [int]$Map = 0, [switch]$NoPlay, [int]$Width = 0, [int]$Height = 0)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot; $maps = @(@MAPS@); $names = @(@NAMES@); $order = @ORDER@
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }
$T = @{ @TEXT@ }
function Fail($s) { Write-Host ''; Write-Host $s -ForegroundColor Red; exit 1 }
function Is-Game($d) { $d -and (Test-Path -LiteralPath (Join-Path $d 'CoDSP.exe')) -and (Test-Path -LiteralPath (Join-Path $d 'Main\pak0.pk3')) }
$memo = Join-Path $root 'game_path.txt'
if (-not (Is-Game $Game) -and (Test-Path -LiteralPath $memo)) { $Game = (Get-Content -LiteralPath $memo -Encoding UTF8 | Select-Object -First 1) }
if (-not (Is-Game $Game)) { foreach ($k in 'HKLM:\SOFTWARE\WOW6432Node\Activision\Call of Duty', 'HKLM:\SOFTWARE\Activision\Call of Duty') { try { $v = (Get-ItemProperty -Path $k -ErrorAction Stop).InstallPath; if (Is-Game $v) { $Game = $v; break } } catch { } } }
while (-not (Is-Game $Game)) { Write-Host $T.ask; $Game = (Read-Host '>'); if (-not $Game) { Fail $T.nogame }; $Game = $Game.Trim('"', ' ') }
$Game = (Resolve-Path -LiteralPath $Game).ProviderPath.TrimEnd('\')
Set-Content -LiteralPath $memo -Value $Game -Encoding UTF8
if (Get-Process CoDSP -ErrorAction SilentlyContinue) { Fail $T.running }
foreach ($m in $maps) { Copy-Item -LiteralPath (Join-Path $root "@DIR@\zzz_$m.pk3") -Destination (Join-Path $Game "Main\zzz_$m.pk3") -Force; Write-Host "zzz_$m.pk3" }
if ($NoPlay) { exit 0 }
if ($Map -lt 1 -and -not $order -and $maps.Count -gt 1) { for ($i = 0; $i -lt $maps.Count; $i++) { Write-Host ("{0}. {1}" -f ($i + 1), $names[$i]) }; while ($Map -lt 1 -or $Map -gt $maps.Count) { Write-Host $T.which; $n = Read-Host '>'; if (-not $n) { exit 0 }; $Map = 0; [void][int]::TryParse($n, [ref]$Map) } }
if ($Map -lt 1 -or $Map -gt $maps.Count) { $Map = 1 }
$size = @(); if ($Width -and $Height) { $size = @('+set', 'r_mode', '-1', '+set', 'r_customwidth', "$Width", '+set', 'r_customheight', "$Height", '+set', 'r_fullscreen', '0') }
Start-Process -FilePath (Join-Path $Game 'CoDSP.exe') -WorkingDirectory $Game -ArgumentList (@('+set', 'com_introPlayed', '1') + $size + @('+set', 'sv_cheats', '1', '+set', 'g_connectpaths', '0', '+devmap', $maps[$Map - 1]))
