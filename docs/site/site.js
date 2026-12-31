const REPO = 'X1NPAR1/frontline-editor', LATEST = `https://github.com/${REPO}/releases/latest`
const TR = {
  skip: 'İçeriğe geç', nHow: 'Nasıl çalışır', nNew: 'Yenilikler', nAsk: 'Geri bildirim',
  h1: 'Kendi Call of Duty görevini yap. Kod yok.', sub: 'Evleri, askerleri, tankları yerleştir. Ne olacağını düz cümleyle söyle. Oyna’ya bas. Call of Duty’nin (2003) tek kişilik bölümü için.',
  get: 'Windows için indir', free: 'Ücretsiz ve açık kaynak', how: 'Boş araziden oynanan göreve',
  s1: 'Yeri kur', p1: 'Hazır bir binaya tıkla ya da kendi evini çiz: duvarlar, odalar, eşyalar, çatı. Hepsini oyununun kendi dokularıyla 3 boyutlu görürsün.',
  s2: 'Ne olacağını söyle', p2: 'Ne zaman başlayacağını ve ardından ne olacağını seç. Betiği program yazar.', c1: 'Oyuncu buraya gelince', c2: 'Kamyon gelsin', c3: 'Askerler insin', c4: 'Siperlere geçsinler',
  s3: 'Oyna’ya bas', p3: 'Silahları ve havayı seç, Oyna’ya bas. Harita kurulur, oyun onunla açılır. Eksik bir şey varsa Denetle ne olduğunu söyler ve seni oraya götürür.',
  need: 'Ne gerekiyor', n1: 'Windows’lu bir bilgisayar. Windows 10’da denendi.', n2: 'Kendi Call of Duty (2003) oyunun, 1.3 sürümü.', n3: 'Ücretsiz CoD Tools. Yoksa program ilk açılışta bulmana yardım eder.',
  inst: 'Nasıl kurulur', i1: 'İndir’e bas, inen dosyayı aç.', i2: 'Program imzalı olmadığı için Windows uyarı gösterebilir. Ek bilgi’ye, sonra Yine de çalıştır’a bas.', i3: 'Oyununun klasörünü seç. İstersen yeni sürümler sonra kendiliğinden kurulur.', zip: 'Kurmadan kullan: taşınabilir sürümü indir',
  new: 'Yenilikler', wait: 'Son sürümler yükleniyor…', all: 'Daha eski bütün sürümler GitHub’da',
  ask: 'Eksik ya da çalışmayan bir şey mi var?', askp: 'İsteklerini, fikirlerini ve sorunları GitHub’daki Issues bölümüne yazabilirsin. Türkçe de İngilizce de olur. Sorun yazıyorsan sürümü, ne yaptığını ve varsa bir resim ekle.', write: 'Bize yaz', read: 'Yazılanları oku',
  guide: 'Bütün özelliklerin kılavuzu', lic: 'Lisans: GPL-3.0', legal: 'Hayran projesidir, Activision ile bağı yoktur. Call of Duty, Activision’ın markasıdır. Program, oyunun hiçbir dosyasını içermez.',
  aMap: 'Editörde örnek görev: köyün sokağı, evler ve askerler', aShop: 'Ev atölyesi: solda duvarlar, ortada kat planı, sağda evin 3 boyutlu hali', aScene: 'Çatısı açık bir ev, altında olabilecek işler: asker, araç, uçak, patlama', aIn: 'Görev sayfası: oyuncunun silahları, hava ve ışık',
  newest: 'En yeni', fail: 'Sürümler şu an yüklenemedi. Hepsi GitHub’da duruyor.', ver: 'Sürüm', none: 'Bu sürümün notu yok.',
}
const EN = { aMap: 'A ready map in the editor: a village at a stone bridge', aShop: 'The house workshop: walls on the left, the plan in the middle, the house in 3D on the right', aScene: 'A house with its roof open, and below it what can happen: soldiers, vehicles, a plane, an explosion', aIn: 'The mission page: weapons of the player, weather and light', newest: 'Newest', fail: 'The versions could not be loaded just now. All of them are on GitHub.', ver: 'Version', none: 'There are no notes for this version.' }
const $ = (s, r = document) => [...r.querySelectorAll(s)]
for (const e of $('[data-t]')) EN[e.dataset.t] = e.textContent
let lang = 'en', list = null, failed = false
try { lang = localStorage.getItem('lang') || (/^tr/i.test(navigator.language) ? 'tr' : 'en') } catch { }
if (lang !== 'tr') lang = 'en'
const t = k => (lang === 'tr' ? TR[k] : EN[k]) ?? EN[k]
const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e }

/** the part of the notes in this language: they are written as “## Türkçe … ## English …” */
function part(body) {
  const cut = (body || '').replace(/\r/g, '').split(/^## +/m), at = n => cut.find(q => q.startsWith(n))?.slice(n.length)
  return (at(lang === 'tr' ? 'Türkçe' : 'English') ?? at('English') ?? at('Türkçe') ?? body ?? '').trim()
}
/** bold, code and links as plain nodes; nothing from the notes is ever read as HTML */
function inline(to, s) {
  for (const p of s.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https:\/\/[^)\s]+\))/)) {
    const l = /^\[([^\]]+)\]\((https:[^)]+)\)$/.exec(p)
    if (l) { const a = el('a', l[1]); a.href = l[2]; to.append(a) } else if (/^\*\*.+\*\*$/.test(p)) to.append(el('strong', p.slice(2, -2))); else if (/^`.+`$/.test(p)) to.append(el('code', p.slice(1, -1))); else to.append(p)
  }
  return to
}
function notes(body) {
  const box = el('div'); box.className = 'notes'; let ul = null
  for (const line of part(body).split('\n')) {
    const li = /^\s*[-*] +(.*)/.exec(line)
    if (li) { if (!ul) box.append(ul = el('ul')); ul.append(inline(el('li'), li[1])) }
    else if (line.trim()) { ul = null; box.append(inline(el('p'), line.replace(/^#+ */, ''))) }
  }
  if (!box.childNodes.length) box.append(el('p', t('none')))
  return box
}
const file = (r, re) => r?.assets?.find(a => re.test(a.name))
const day = s => new Date(s).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
function draw() {
  document.documentElement.lang = lang
  for (const e of $('[data-t]')) e.textContent = t(e.dataset.t)
  for (const e of $('[data-img]')) { const s = `img/${lang}/${lang === 'tr' && e.dataset.img === 'readymap.jpg' ? 'map.jpg' : e.dataset.img}`; if (e.getAttribute('src') !== s) e.src = s; e.alt = t(e.dataset.alt) }
  for (const b of $('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang)
  $('[data-guide]')[0].href = `https://github.com/${REPO}/blob/main/docs/${lang === 'tr' ? 'kilavuz' : 'guide'}.md`
  const top = list?.[0], exe = file(top, /setup.*\.exe$/i), zip = file(top, /portable.*\.zip$/i)
  $('[data-get]')[0].href = exe?.browser_download_url ?? LATEST; $('[data-zip]')[0].href = zip?.browser_download_url ?? LATEST
  if (top) $('[data-ver]')[0].textContent = `${t('ver')} ${top.tag_name.replace(/^v/, '')}, ${day(top.published_at)}${exe ? `, ${Math.round(exe.size / 1e6)} MB` : ''}. ${t('free')}.`
  const box = document.getElementById('rel')
  if (failed) box.replaceChildren(el('p', t('fail')))
  else if (list) box.replaceChildren(...list.map((r, i) => {
    const d = el('details'), s = el('summary', r.tag_name.replace(/^v/, '')), w = el('time', day(r.published_at)); d.className = 'rel'; d.open = !i; w.dateTime = r.published_at; s.append(w); if (!i) s.append(el('mark', t('newest'))); d.append(s, notes(r.body)); return d
  }))
}
for (const b of $('[data-lang]')) b.onclick = () => { lang = b.dataset.lang; try { localStorage.setItem('lang', lang) } catch { } draw() }
draw()
fetch(`https://api.github.com/repos/${REPO}/releases?per_page=10`, { headers: { Accept: 'application/vnd.github+json' } })
  .then(r => r.ok ? r.json() : Promise.reject(r.status)).then(a => { list = a.filter(r => !r.draft && !r.prerelease).slice(0, 3); failed = !list.length }).catch(() => { failed = true }).finally(draw)
