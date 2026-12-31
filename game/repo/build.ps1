# Builds this Call of Duty (2003) mission from its plain files: copies them into the game, packs the tables,
# runs q3map (bsp, vis) and flare (light), lets the game work out the ways of the soldiers, and starts it.
param([string]$Game = '', [switch]$Fast, [switch]$NoPlay, [switch]$Part, [int]$Width = 0, [int]$Height = 0)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot; $map = '@MAP@'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }
$T = @{ @TEXT@ }
function Say($s) { Write-Host ''; Write-Host ('== ' + $s) -ForegroundColor Yellow }
function Fail($s) { Write-Host ''; Write-Host $s -ForegroundColor Red; exit 1 }
function Is-Game($d) { $d -and (Test-Path -LiteralPath (Join-Path $d 'CoDSP.exe')) -and (Test-Path -LiteralPath (Join-Path $d 'Main\pak0.pk3')) }

# ---- where is the game
$memo = Join-Path $root 'game_path.txt'
if (-not (Is-Game $Game) -and (Test-Path -LiteralPath $memo)) { $Game = (Get-Content -LiteralPath $memo -Encoding UTF8 | Select-Object -First 1) }
if (-not (Is-Game $Game)) { foreach ($k in 'HKLM:\SOFTWARE\WOW6432Node\Activision\Call of Duty', 'HKLM:\SOFTWARE\Activision\Call of Duty') { try { $v = (Get-ItemProperty -Path $k -ErrorAction Stop).InstallPath; if (Is-Game $v) { $Game = $v; break } } catch { } } }
while (-not (Is-Game $Game)) { Write-Host $T.ask; $Game = (Read-Host '>'); if (-not $Game) { Fail $T.nogame }; $Game = $Game.Trim('"', ' ') }
$Game = (Resolve-Path -LiteralPath $Game).ProviderPath.TrimEnd('\')
Set-Content -LiteralPath $memo -Value $Game -Encoding UTF8
$bin = Join-Path $Game 'Tools\bin'; $q3 = Join-Path $bin 'q3map.exe'; $flare = Join-Path $bin 'flare.exe'
if (-not (Test-Path -LiteralPath $q3) -or -not (Test-Path -LiteralPath $flare)) { Fail ($T.notools + ' ' + $bin) }
if (Get-Process CoDSP, q3map, flare -ErrorAction SilentlyContinue) { Fail $T.running }
Write-Host ($T.game + ' ' + $Game)

Add-Type -ReferencedAssemblies 'System.IO.Compression', 'System.IO.Compression.FileSystem' -TypeDefinition @'
using System; using System.Collections.Generic; using System.IO; using System.IO.Compression; using System.Text; using System.Text.RegularExpressions;
public static class Fe {
  static readonly Encoding L1 = Encoding.GetEncoding(28591); const int At = 8 + 29 * 8;
  static readonly Regex Ent = new Regex(@"\{[^{}]*\}"), Dark = new Regex("\"classname\"\\s+\"(node_|actor_|info_vehicle_node|info_player|script_origin|script_struct|mp_)", RegexOptions.IgnoreCase), Cls = new Regex("\"classname\"\\s+\"([^\"]*)\"", RegexOptions.IgnoreCase);
  static byte[] Read(string main, string name) {
    byte[] r = null; for (int i = 0; i < 10; i++) { string f = Path.Combine(main, "pak" + i + ".pk3"); if (!File.Exists(f)) continue; using (ZipArchive z = ZipFile.OpenRead(f)) foreach (ZipArchiveEntry e in z.Entries) if (String.Equals(e.FullName.Replace('\\', '/'), name, StringComparison.OrdinalIgnoreCase)) using (Stream s = e.Open()) using (MemoryStream m = new MemoryStream()) { s.CopyTo(m); r = m.ToArray(); } }
    return r;
  }
  static void Put(ZipArchive z, string name, byte[] d) { using (Stream s = z.CreateEntry(name.Replace('\\', '/'), CompressionLevel.Fastest).Open()) s.Write(d, 0, d.Length); }
  static int Str(byte[] b, int o) { while (b[o] != 0) o++; return o + 1; }
  // a copy of a model of the game with another skin (things that shine because the player should use them)
  static byte[] Bare(byte[] b) {
    int o = 26; for (int i = 0; i < 3; i++) o = Str(b, o + 4); o += 4; int at = o, n = BitConverter.ToInt32(b, o); o += 4; for (int i = 0; i < n; i++) o += 4 + BitConverter.ToInt32(b, o) * 48 + 36;
    MemoryStream m = new MemoryStream(); m.Write(b, 0, at); m.Write(new byte[4], 0, 4); m.Write(b, o, b.Length - o); return m.ToArray();
  }
  static byte[] Skin(byte[] b, string skin, bool some) {
    int o = 26, lods = 0; for (int i = 0; i < 3; i++) { o += 4; int a = o; o = Str(b, o); if (o - a > 1) lods++; }
    o += 4; int n = BitConverter.ToInt32(b, o); o += 4; for (int i = 0; i < n; i++) o += 4 + BitConverter.ToInt32(b, o) * 48 + 36;
    MemoryStream m = new MemoryStream(); m.Write(b, 0, o); byte[] t = L1.GetBytes(skin + ".dds\0"); Dictionary<string, string> w = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase); if (some) foreach (string p in skin.Split(';')) { string[] c = p.Split('>'); if (c.Length == 2) w[c[0]] = c[1]; else w[p] = ""; }
    for (int l = 0; l < lods; l++) { int k = BitConverter.ToUInt16(b, o); m.Write(b, o, 2); o += 2; for (int i = 0; i < k; i++) { int a = o; o = Str(b, o); string s = L1.GetString(b, a, o - a - 1); byte[] u = !some ? t : L1.GetBytes((w.ContainsKey(s) && !w.ContainsKey("!" + l + "." + i) ? w[s] : s) + "\0"); m.Write(u, 0, u.Length); } }
    return m.ToArray();
  }
  static int Mul(int c, double k, int top) { return Math.Min(top, (int)Math.Floor(c * k + 0.5)); }
  static int Dye(int c, double[] k) { return Mul(c >> 11, k[0], 31) << 11 | Mul(c >> 5 & 63, k[1], 63) << 5 | Mul(c & 31, k[2], 31); }
  // a picture of the game in another light or colour
  static byte[] Tint(byte[] s, string how) {
    string[] h = how.Split(','); double[] k = new double[3]; for (int i = 0; i < 3; i++) k[i] = Double.Parse(h[i], System.Globalization.CultureInfo.InvariantCulture); if (s.Length < 128 || BitConverter.ToUInt32(s, 0) != 0x20534444) return s;
    byte[] b = (byte[])s.Clone(); string four = L1.GetString(s, 84, 4); int bits = BitConverter.ToInt32(s, 88);
    if (!Regex.IsMatch(four, "^DXT[1-5]$")) { if (four != "\0\0\0\0" || bits != 24 && bits != 32) return s; for (int o = 128; o + bits / 8 <= b.Length; o += bits / 8) for (int c = 0; c < 3; c++) { uint m = BitConverter.ToUInt32(s, 92 + c * 4); int p = o + (m == 0xff0000 ? 2 : m == 0xff00 ? 1 : 0); b[p] = (byte)Mul(b[p], k[c], 255); } return b; }
    bool one = four == "DXT1";
    for (int o = 128 + (one ? 0 : 8); o + 8 <= b.Length; o += one ? 8 : 16) {
      int p = BitConverter.ToUInt16(b, o), q = BitConverter.ToUInt16(b, o + 2), x = Dye(p, k), y = Dye(q, k); uint I = BitConverter.ToUInt32(b, o + 4);
      if (one && p > q != x > y) { if (x == y) I = 0; else { int t = x; x = y; y = t; I = p > q ? I ^ 0x55555555u : I ^ (~(I >> 1) & 0x55555555u); } }
      b[o] = (byte)x; b[o + 1] = (byte)(x >> 8); b[o + 2] = (byte)y; b[o + 3] = (byte)(y >> 8); Buffer.BlockCopy(BitConverter.GetBytes(I), 0, b, o + 4, 4);
    }
    return b;
  }
  public static int Pack(string dir, string list, string main, string to) {
    int n = 0; string tmp = to + ".new"; if (File.Exists(tmp)) File.Delete(tmp);
    using (ZipArchive z = ZipFile.Open(tmp, ZipArchiveMode.Create)) {
      if (Directory.Exists(dir)) foreach (string f in Directory.GetFiles(dir, "*", SearchOption.AllDirectories)) { Put(z, f.Substring(dir.Length + 1), File.ReadAllBytes(f)); n++; }
      if (File.Exists(list)) foreach (string l in File.ReadAllLines(list)) { string[] q = l.Split('|'); if (q.Length < 3) continue; byte[] d = Read(main, q[1]); if (d == null) { Console.WriteLine("? " + q[1]); continue; } Put(z, q[2], q[0] == "skin" || q[0] == "reskin" ? Skin(d, q[3], q[0] == "reskin") : q[0] == "bare" ? Bare(d) : q[0] == "tint" ? Tint(d, q[3]) : q[0] == "scroll" ? L1.GetBytes(Regex.Replace(L1.GetString(d), @"(\\texureScrollScale\\)[^\\]*", delegate(Match x) { return x.Groups[1].Value + q[3]; }, RegexOptions.IgnoreCase)) : d); n++; }
    }
    if (File.Exists(to)) File.Delete(to); File.Move(tmp, to); return n;
  }
  static string Text(byte[] b) { return L1.GetString(b, BitConverter.ToInt32(b, At + 4), BitConverter.ToInt32(b, At)).TrimEnd('\0'); }
  static List<string> List(string t) { List<string> o = new List<string>(); foreach (Match m in Ent.Matches(t)) o.Add(m.Value); return o; }
  static byte[] With(byte[] b, string t) {
    byte[] d = L1.GetBytes(t + "\0"); int pad = (4 - b.Length % 4) % 4, at = b.Length + pad; byte[] r = new byte[at + d.Length]; Buffer.BlockCopy(b, 0, r, 0, b.Length); Buffer.BlockCopy(d, 0, r, at, d.Length);
    Buffer.BlockCopy(BitConverter.GetBytes(d.Length), 0, r, At, 4); Buffer.BlockCopy(BitConverter.GetBytes(at), 0, r, At + 4, 4); return r;
  }
  // the light tool only holds about one megabyte of entity text: it gets what it lights, the rest is put back afterwards
  public static string Thin(string f) { byte[] b = File.ReadAllBytes(f); string all = Text(b); List<string> k = List(all).FindAll(delegate(string e) { return !Dark.IsMatch(e); }); File.WriteAllBytes(f, With(b, String.Join("\n", k.ToArray()) + "\n")); return all; }
  public static bool Fill(string f, string all) {
    byte[] b = File.ReadAllBytes(f); List<string> lit = List(Text(b)), o = new List<string>(); int i = 0;
    foreach (string e in List(all)) { if (Dark.IsMatch(e)) { o.Add(e); continue; } if (i >= lit.Count || Cls.Match(lit[i]).Value != Cls.Match(e).Value) return false; o.Add(lit[i++]); }
    if (i != lit.Count) return false; File.WriteAllBytes(f, With(b, String.Join("\n", o.ToArray()) + "\n")); return true;
  }
}
'@

# ---- files into the game
Say $T.copy
$maps = Join-Path $Game 'Main\maps'; New-Item -ItemType Directory -Force -Path $maps | Out-Null
foreach ($f in Get-ChildItem -LiteralPath (Join-Path $root 'maps') -File) {
  $to = Join-Path $maps $f.Name
  # a map that was changed inside the game folder is kept
  if ($f.Extension -eq '.map' -and (Test-Path -LiteralPath $to) -and (Get-FileHash -LiteralPath $to).Hash -ne (Get-FileHash -LiteralPath $f.FullName).Hash) { Copy-Item -LiteralPath $to -Destination ($to + '.bak') -Force; Write-Host ($T.bak + ' ' + $f.Name + '.bak') }
  Copy-Item -LiteralPath $f.FullName -Destination $to -Force
}
$n = [Fe]::Pack((Join-Path $root 'pk3'), (Join-Path $PSScriptRoot 'from_game.txt'), (Join-Path $Game 'Main'), (Join-Path $Game "Main\zzz_$map.pk3"))
Write-Host "zzz_$map.pk3: $n"

# ---- the official tools
$base = Join-Path $maps $map; foreach ($e in '.bsp', '.prt', '.lin') { if (Test-Path -LiteralPath ($base + $e)) { Remove-Item -LiteralPath ($base + $e) } }
function Tool($exe, $a) {
  for ($i = 0; $i -lt 3; $i++) { $p = Start-Process -FilePath $exe -ArgumentList $a -WorkingDirectory $bin -NoNewWindow -PassThru -Wait; if ($p.ExitCode -eq 0) { return $true } }
  return $false
}
$file = '"' + $base + '.map"'
Say $T.bsp; $ss = '@SAMPLE@'; if ($Fast) { $ss = '32' }
if (-not (Tool $q3 @('-samplesize', $ss, $file)) -or -not (Test-Path -LiteralPath ($base + '.bsp'))) { Fail $T.fail }
if (Test-Path -LiteralPath ($base + '.lin')) { Fail $T.leak }
Say $T.vis; $a = @('-vis'); if ($Fast) { $a += '-fast' }; if (-not (Tool $q3 ($a + $file))) { Fail $T.fail }
Say $T.light; $a = @(); $d = '@DIFFUSE@'; if ($Fast) { $a += '-Fast'; $d = '4' }; $a += @('-sundiffusesamples', $d, ('"' + $base + '.bsp"'))
Copy-Item -LiteralPath ($base + '.bsp') -Destination ($base + '.dark') -Force
$all = [Fe]::Thin($base + '.bsp'); $ok = Tool $flare $a
if (-not $ok -or -not [Fe]::Fill($base + '.bsp', $all)) { Copy-Item -LiteralPath ($base + '.dark') -Destination ($base + '.bsp') -Force; if (-not (Tool $flare $a)) { Fail $T.fail } }
Remove-Item -LiteralPath ($base + '.dark')

# ---- the game itself works out where soldiers can walk
Say $T.paths
$size = @(); if ($Width -and $Height) { $size = @('+set', 'r_mode', '-1', '+set', 'r_customwidth', "$Width", '+set', 'r_customheight', "$Height", '+set', 'r_fullscreen', '0') }
$log = Join-Path $Game 'Main\console.log'; $mark = Join-Path $Game '__CoDSP'
function Clean { foreach ($f in $log, $mark) { if (Test-Path -LiteralPath $f) { Remove-Item -LiteralPath $f -ErrorAction SilentlyContinue } } }
Clean
$p = Start-Process -FilePath (Join-Path $Game 'CoDSP.exe') -WorkingDirectory $Game -PassThru -ArgumentList (@('+set', 'com_introPlayed', '1') + $size + @('+set', 'developer', '1', '+set', 'sv_cheats', '1', '+set', 'monkeytoy', '0', '+set', 'logfile', '2', '+set', 'g_connectpaths', '2', '+set', 's_volume', '0', '+devmap', $map))
$done = $false; for ($i = 0; $i -lt 180 -and -not $p.HasExited; $i++) { Start-Sleep -Seconds 1; if ((Test-Path -LiteralPath $log) -and (Select-String -LiteralPath $log -Pattern 'Saving paths done' -Quiet)) { $done = $true; Start-Sleep -Seconds 2; break } }
if (-not $p.HasExited) { $p.Kill(); $p.WaitForExit() }
if (-not $done) { Fail ($T.nopaths + ' ' + $log) }
Clean
Say $T.done
if (-not $NoPlay -and -not $Part) { Start-Process -FilePath (Join-Path $Game 'CoDSP.exe') -WorkingDirectory $Game -ArgumentList (@('+set', 'com_introPlayed', '1') + $size + @('+set', 'sv_cheats', '1', '+set', 'g_connectpaths', '0', '+devmap', $map)) }
