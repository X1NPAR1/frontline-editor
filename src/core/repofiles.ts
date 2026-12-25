/** A mission as plain files: for Radiant, for a folder of one's own or for GitHub. Nothing of the game itself is in it. */
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import type { Game } from './assets.ts'
import type { Project } from './schema.ts'
import { plainFiles } from './pipeline.ts'
import type { Dirs } from './pipeline.ts'
import { mapName } from './compile.ts'
export interface RepoFile { path: string; data: Buffer }
export const MARK = 'frontline.json'
const TEXT: Record<string, [string, string]> = {
  ask: ['Call of Duty klasörünü yaz (içinde CoDSP.exe olan klasör):', 'Type the Call of Duty folder (the one with CoDSP.exe in it):'], nogame: ['Oyun klasörü bulunamadı.', 'The game folder was not found.'],
  notools: ['q3map.exe ve flare.exe bulunamadı. CoD Tools dosyalarını şu klasöre koy:', 'q3map.exe and flare.exe were not found. Put the CoD Tools files into this folder:'], running: ['Oyun ya da derleme aracı açık. Kapatıp yeniden dene.', 'The game or a build tool is running. Close it and try again.'],
  game: ['Oyun:', 'Game:'], copy: ['Dosyalar oyuna kopyalanıyor', 'Copying the files into the game'], bak: ['Oyun klasöründeki eski harita saklandı:', 'The old map in the game folder was kept:'],
  bsp: ['1/4 Duvarlar ve zemin kuruluyor', '1/4 Building walls and ground'], vis: ['2/4 Görüş hesaplanıyor', '2/4 Working out what can be seen'], light: ['3/4 Işık hesaplanıyor', '3/4 Working out the light'],
  paths: ['4/4 Askerlerin yürüme yolları hesaplanıyor (oyun kısa süre açılıp kapanır)', '4/4 Working out where soldiers can walk (the game opens and closes)'],
  fail: ['Derleme durdu. Yukarıdaki son satırlar nedenini söyler.', 'The build stopped. The last lines above say why.'], leak: ['Haritada boşluğa açılan bir delik var (leak). Radiant ile .lin dosyasını aç, çizgiyi izle.', 'The map has a hole into the void (leak). Open the .lin file in Radiant and follow the line.'],
  nopaths: ['Yürüme yolları kaydedilemedi. Ayrıntı:', 'The walking paths were not saved. Details:'], done: ['Hazır: harita oyunun içinde.', 'Ready: the map is in the game.'],
}
export const batName = (tr: boolean) => tr ? 'derleme.bat' : 'compile.bat'
const crlf = (s: string) => Buffer.from(s.replace(/\r?\n/g, '\r\n'), 'utf8')
export function repoFiles(p0: Project, A: Game, d: Dirs, tr: boolean): RepoFile[] {
  if (p0.base) throw new Error('base'); const p = { ...p0, map: mapName(p0.map || p0.title) }, { files, copies } = plainFiles(p, A, d), out: RepoFile[] = files.map(f => ({ path: f.name, data: Buffer.from(f.data) })), i = tr ? 0 : 1, title = p.title || p.map
  const text = Object.entries(TEXT).map(([k, v]) => `${k} = '${v[i].replaceAll("'", "''")}'`).join('; '), soft = p.env.shq
  const ps = fs.readFileSync(path.join(path.dirname(d.runtime), 'repo', 'build.ps1'), 'utf8').replace('@MAP@', p.map).replace('@TEXT@', () => text).replace('@SAMPLE@', soft === 'soft' ? '24' : soft === 'sharp' ? '8' : '16').replace('@DIFFUSE@', soft === 'soft' ? '4' : soft === 'sharp' ? '10' : '6')
  out.push({ path: 'tools/build.ps1', data: crlf('\ufeff' + ps.replace(/^\ufeff/, '')) }); if (copies.length) out.push({ path: 'tools/from_game.txt', data: crlf(copies.join('\n') + '\n') })
  out.push({ path: batName(tr), data: crlf(`@echo off\ncd /d "%~dp0"\npowershell -NoProfile -ExecutionPolicy Bypass -File "tools\\build.ps1" %*\nif errorlevel 1 pause\n`) })
  out.push({ path: p.map + '.femap', data: Buffer.from(JSON.stringify(p0)) })
  out.push({ path: '.gitignore', data: crlf('game_path.txt\n*.bsp\n*.prt\n*.lin\n*.bak\n') }, { path: '.gitattributes', data: crlf('*.map text eol=crlf\n*.gsc text eol=crlf\n*.csv text eol=crlf\n*.str text eol=crlf\n*.shader text eol=crlf\n*.bat text eol=crlf\n*.ps1 text eol=crlf\n*.wav binary\n*.tga binary\n*.femap -text\n') })
  out.push({ path: 'README.md', data: crlf(tr ? `# ${title}

Call of Duty (2003) tek oyunculu görevi. [Frontline Editor](https://github.com/X1NPAR1/frontline-editor) ile yapıldı.

## Oynamak
1. Call of Duty 1 kurulu olsun. CoD Tools içindeki \`q3map.exe\` ve \`flare.exe\` oyunun \`Tools\\bin\` klasöründe dursun.
2. **\`${batName(true)}\`** dosyasına çift tıkla. Haritayı derler, oyuna koyar ve açar.

Çabuk deneme için: \`${batName(true)} -Fast\` (ışık taslak olur). Oyunu açmadan derlemek için: \`${batName(true)} -NoPlay\`.

## Düzenlemek
| Dosya | Neyle açılır |
|---|---|
| \`maps/${p.map}.map\` | CoDRadiant |
| \`maps/${p.map}.gsc\` | Metin düzenleyici: görevin betiği |
| \`maps/_fe.gsc\` | Metin düzenleyici: Frontline Editor'ün hazır işlevleri |
| \`pk3/\` | Ses, yazı ve malzeme tabloları |
| \`${p.map}.femap\` | Frontline Editor |

Radiant'ta buradaki \`maps/${p.map}.map\` dosyasını düzenle, kaydet, sonra \`${batName(true)}\` dosyasını çalıştır. Radiant'ta yapılan değişiklik \`.femap\` dosyasına geçmez; Frontline Editor'den yeniden gönderirsen \`maps\` klasörünün üstüne yazılır (eskisi GitHub geçmişinde kalır).

Oyunun kendi dosyaları burada yoktur. Hazır oyun binaları kullanıldıysa geometrileri \`.map\` içindedir ve Activision'a aittir.
` : `# ${title}

A single-player mission for Call of Duty (2003), made with [Frontline Editor](https://github.com/X1NPAR1/frontline-editor).

## Play
1. Install Call of Duty 1. \`q3map.exe\` and \`flare.exe\` from the CoD Tools belong into the \`Tools\\bin\` folder of the game.
2. Double click **\`${batName(false)}\`**. It builds the map, puts it into the game and opens it.

For a quick try: \`${batName(false)} -Fast\` (draft light). To build without opening the game: \`${batName(false)} -NoPlay\`.

## Edit
| File | Opens with |
|---|---|
| \`maps/${p.map}.map\` | CoDRadiant |
| \`maps/${p.map}.gsc\` | Text editor: the script of the mission |
| \`maps/_fe.gsc\` | Text editor: the ready functions of Frontline Editor |
| \`pk3/\` | Tables for sounds, texts and materials |
| \`${p.map}.femap\` | Frontline Editor |

Change \`maps/${p.map}.map\` in Radiant, save it, then run \`${batName(false)}\`. Changes made in Radiant do not go into the \`.femap\` file; sending again from Frontline Editor overwrites the \`maps\` folder (the old one stays in the history on GitHub).

No files of the game are in here. If ready buildings of the game were used, their geometry is inside the \`.map\` and belongs to Activision.
`) })
  out.push({ path: MARK, data: crlf(JSON.stringify({ app: 'Frontline Editor', map: p.map, files: out.map(f => f.path) }, null, 1) + '\n') }); return out
}
/** the name git gives to the content of a file */
export const blobSha = (d: Buffer) => createHash('sha1').update(`blob ${d.length}\0`).update(d).digest('hex')
