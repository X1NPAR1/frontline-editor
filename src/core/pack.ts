/** Several missions as one pack: played one after the other, or side by side. The missions themselves are never changed for it. */
import fs from 'node:fs'
import path from 'node:path'
import type { Game } from './assets.ts'
import { mapName } from './compile.ts'
import type { Dirs } from './pipeline.ts'
import { MARK, batName, repoFiles } from './repofiles.ts'
import type { RepoFile } from './repofiles.ts'
import type { Project } from './schema.ts'
import { chained, nextIn } from './packlist.ts'
import type { Pack } from './packlist.ts'

export interface PackMap { p: Project; /** the finished package, for those who only want to play */ ready?: Buffer }
export class PackError extends Error { code: string; what: string; constructor(code: string, what = '') { super(code); this.code = code; this.what = what } }
const crlf = (s: string) => Buffer.from(s.replace(/\r?\n/g, '\r\n'), 'utf8')
const nameOf = (p: Project) => mapName(p.map || p.title)
/** the missions as they go into the pack: each knows the one that follows */
export function linked(k: Pack, L: PackMap[]): Project[] {
  if (!L.length) throw new PackError('empty'); const names = L.map(q => nameOf(q.p)), twice = names.findIndex((n, i) => names.indexOf(n) !== i); if (twice >= 0) throw new PackError('same', L[twice].p.title || names[twice])
  const base = L.find(q => q.p.base || q.p.whole); if (base) throw new PackError('base', base.p.title || base.p.base); if (!k.order) return L.map(q => ({ ...q.p, map: nameOf(q.p) }))
  return L.map((q, i) => chained({ ...q.p, map: names[i] }, nextIn(names, i, k.end), !!k.keep, names))
}
/** a folder of its own for every mission, a list of them, and one file that builds all */
export function packFiles(k: Pack, L: PackMap[], A: Game, d: Dirs, tr: boolean): RepoFile[] {
  const P = linked(k, L), out: RepoFile[] = [], w = String(P.length).length, at = P.map((p, i) => k.order ? `${String(i + 1).padStart(w, '0')}_${p.map}` : p.map), bat = batName(tr)
  P.forEach((p, i) => { for (const f of repoFiles(p, A, d, tr)) if (![MARK, '.gitattributes', '.gitignore'].includes(f.path)) out.push({ ...f, path: `${at[i]}/${f.path}` }) })
  // the first one is built last, so that it is the one that starts. The folder of the game is asked for once
  const order = [...at.slice(1), at[0]], memo = (a: string, b: string) => `if exist "${a}\\game_path.txt" copy /y "${a}\\game_path.txt" "${b}\\game_path.txt" >nul\n`
  out.push({ path: bat, data: crlf(`@echo off\ncd /d "%~dp0"\n${order.map((f, i) => `${i ? memo(order[i - 1], f) : ''}echo.\necho ==== ${i + 1}/${order.length} ${f}\npowershell -NoProfile -ExecutionPolicy Bypass -File "${f}\\tools\\build.ps1" ${k.order && i === order.length - 1 ? '%*' : '-Part %*'}\nif errorlevel 1 goto stop\n`).join('')}goto end\n:stop\npause\n:end\n`) })
  const R = L.map((q, i) => ({ ...q, i })).filter(q => q.ready), play = tr ? 'oyna.bat' : 'play.bat', dir = tr ? 'oyna' : 'play'
  if (R.length === L.length) {
    for (const q of R) out.push({ path: `${dir}/zzz_${P[q.i].map}.pk3`, data: q.ready! })
    const T = ([['ask', 'Call of Duty klasörünü yaz (içinde CoDSP.exe olan klasör):', 'Type the Call of Duty folder (the one with CoDSP.exe in it):'], ['nogame', 'Oyun klasörü bulunamadı.', 'The game folder was not found.'], ['running', 'Oyun açık. Kapatıp yeniden dene.', 'The game is running. Close it and try again.'], ['which', 'Hangisini oynayacaksın? Numarasını yaz:', 'Which one do you want to play? Type its number:']] as const).map(q => `${q[0]} = '${(tr ? q[1] : q[2]).replaceAll("'", "''")}'`).join('; '), ps = fs.readFileSync(path.join(path.dirname(d.runtime), 'repo', 'play.ps1'), 'utf8').replace('@TEXT@', () => T).replace('@DIR@', dir).replace('@MAPS@', P.map(p => `'${p.map}'`).join(', ')).replace('@NAMES@', () => P.map(p => `'${(p.title || p.map).replaceAll("'", "''")}'`).join(', ')).replace('@ORDER@', k.order ? '$true' : '$false')
    out.push({ path: 'tools/play.ps1', data: crlf('\ufeff' + ps.replace(/^\ufeff/, '')) }, { path: play, data: crlf(`@echo off\ncd /d "%~dp0"\npowershell -NoProfile -ExecutionPolicy Bypass -File "tools\\play.ps1" %*\nif errorlevel 1 pause\n`) })
  }
  const last = k.end ? L.find(q => nameOf(q.p) === k.end)?.p.title || k.end : '', row = (p: Project, i: number) => `${k.order ? `${i + 1}.` : '-'} **${p.title || p.map}** (\`${at[i]}\`)`, title = k.title || (tr ? 'Harita paketi' : 'Map pack'), about = k.about?.trim() ? `\n${k.about.trim()}\n` : '', full = R.length === L.length
  out.push({ path: 'README.md', data: crlf(tr ? `# ${title}
${about}
Call of Duty (2003) için ${P.length} tek oyunculu görev. [Frontline Editor](https://github.com/X1NPAR1/frontline-editor) ile yapıldı.

## ${k.order ? 'Bölümler' : 'Haritalar'}
${P.map(row).join('\n')}
${k.order ? `\nBir bölüm bitince zafer ekranındaki düğme sıradakini açar. Sonuncusu bitince ${last ? `**${last}** açılır` : 'jenerik oynar'}.\n` : ''}
## Oynamak
${full ? `Call of Duty 1 kurulu olsun, **\`${play}\`** dosyasına çift tıkla. Haritaları oyuna koyar ve ${k.order ? 'ilk bölümü açar' : 'hangisini istediğini sorar'}.

Elle koymak istersen: \`${dir}\` klasöründeki \`.pk3\` dosyalarını oyunun \`Main\` klasörüne kopyala.

## Kendin derlemek
` : ''}1. CoD Tools içindeki \`q3map.exe\` ve \`flare.exe\` oyunun \`Tools\\bin\` klasöründe dursun.
2. **\`${bat}\`** dosyasına çift tıkla: bütün haritaları derler${k.order ? ' ve ilk bölümü açar' : ' ve oyuna koyar'}. Işığı taslak yapmak için \`${bat} -Fast\`.
${k.order ? '' : `3. Tek haritayı derleyip oynamak için o haritanın klasöründeki \`${bat}\` dosyasını çalıştır.\n`}
Her klasörde haritanın Radiant dosyası, betikleri ve \`.femap\` dosyası durur; nasıl düzenleneceği klasörün kendi README dosyasında yazar. Hazır oyun binaları kullanıldıysa geometrileri Activision'a aittir.
` : `# ${title}
${about}
${P.length} single-player ${P.length === 1 ? 'mission' : 'missions'} for Call of Duty (2003), made with [Frontline Editor](https://github.com/X1NPAR1/frontline-editor).

## ${k.order ? 'Chapters' : 'Maps'}
${P.map(row).join('\n')}
${k.order ? `\nWhen a chapter is over, the button on the victory screen opens the next one. After the last one ${last ? `**${last}** starts` : 'the credits play'}.\n` : ''}
## Play
${full ? `Install Call of Duty 1 and double click **\`${play}\`**. It puts the maps into the game and ${k.order ? 'starts the first chapter' : 'asks which one you want'}.

By hand: copy the \`.pk3\` files in the folder \`${dir}\` into the \`Main\` folder of the game.

## Build it yourself
` : ''}1. \`q3map.exe\` and \`flare.exe\` from the CoD Tools belong into the \`Tools\\bin\` folder of the game.
2. Double click **\`${bat}\`**: it builds all maps${k.order ? ' and starts the first chapter' : ' and puts them into the game'}. For draft light: \`${bat} -Fast\`.
${k.order ? '' : `3. To build and play one map run the \`${bat}\` in the folder of that map.\n`}
Every folder holds the Radiant file of the map, its scripts and its \`.femap\` file; its own README says how to change them. If ready buildings of the game were used, their geometry belongs to Activision.
`) })
  out.push({ path: '.gitignore', data: crlf('game_path.txt\n*.bsp\n*.prt\n*.lin\n*.bak\n') }, { path: '.gitattributes', data: crlf('*.map text eol=crlf\n*.gsc text eol=crlf\n*.csv text eol=crlf\n*.str text eol=crlf\n*.shader text eol=crlf\n*.bat text eol=crlf\n*.ps1 text eol=crlf\n*.wav binary\n*.tga binary\n*.pk3 binary\n*.femap -text\n') })
  out.push({ path: MARK, data: crlf(JSON.stringify({ app: 'Frontline Editor', pack: title, maps: P.map(p => p.map), files: out.map(f => f.path) }, null, 1) + '\n') }); return out
}
