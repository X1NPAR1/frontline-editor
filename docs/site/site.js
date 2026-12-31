const REPO = 'X1NPAR1/frontline-editor', LATEST = `https://github.com/${REPO}/releases/latest`
const TR = {
  skip: 'İçeriğe geç', nVid: 'Video', vid: 'Bir görev nasıl yapılıyor, izle', vplay: 'Videoyu oynat', vyt: 'YouTube’da izle', aVid: 'Tanıtım videosunun kapağı', menu: 'Menü', nTry: 'Dene',
  k0: 'Sarı noktalara bas,', q0: 'o parçanın ne işe yaradığını gör.', k1: 'Buradan seç:', q1: 'ev, eşya, ağaç, asker, araç. Hepsi resmiyle durur.', k2: 'Haritaya koy:', q2: 'tıkladığın yere gelir. Sürükle, çevir, çoğalt.', k3: 'Senaryoyu yaz:', q3: 'şu olunca bunlar olsun. Hazır cümlelerden seçersin.', k4: 'Oyna:', q4: 'harita kurulur ve oyun senin görevinle açılır.',
  try: 'Burada dene: bir sahne kur', tryp: 'Ne zaman başlayacağını ve ne olacağını seç, Oyna’ya bas. Programda da böyle çalışır.', when: 'Ne zaman?', then: 'Ne olsun?', w1: 'Oyuncu köye girince', w2: '3 saniye geçince', w3: 'Telsiz yok edilince', a1: 'Kamyon asker getirsin', a2: 'Uçak bomba atsın', a3: 'Evden nöbetçiler çıksın', play: 'Oyna', again: 'Bir daha oyna', aDemo: 'Yolu, evleri ve oyuncusu olan küçük bir harita; seçtiğin şey üstünde canlanır',
  look: 'Görevine neler koyabilirsin', f1: 'Hazır haritalar', g1: 'Arazisi, yolları ve evleriyle on altı harita. Birini seç, senaryoyla başla.', f2: 'Askerler', g2: 'Siper alan, nöbet tutan, saldıran ya da oyuncuyu izleyen dostlar ve düşmanlar.', f3: 'Araçlar', g3: 'Tank, kamyon, yarım paletli, uçak. Gideceği yolu sen çizersin.', f4: 'Kullanılan eşyalar', g4: 'Şalter, telsiz, belge, patlayıcı. Kullanılınca ne olacağını sen söylersin.', f5: 'Konuşmalar', g5: 'Kim, ne zaman konuşsun, altyazıda ne yazsın.', f6: 'Hazır sahneler', g6: 'Orijinal görevlerdekine benzer sahneler. Birine tıkla, haritana koy.', big: 'Büyük resim', close: 'Kapat', zoom: 'Resmi büyüt', nHow: 'Nasıl çalışır', nNew: 'Yenilikler', nAsk: 'Geri bildirim',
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
  aMap: 'Editörde hazır bir harita: taş köprülü köy', aShop: 'Ev atölyesi: solda duvarlar, ortada kat planı, sağda evin 3 boyutlu hali', aScene: 'Çatısı açık bir ev, altında olabilecek işler: asker, araç, uçak, patlama', aIn: 'Görev sayfası: oyuncunun silahları, hava ve ışık',
  newest: 'En yeni', fail: 'Sürümler şu an yüklenemedi. Hepsi GitHub’da duruyor.', ver: 'Sürüm', none: 'Bu sürümün notu yok.',
}
const EN = { menu: 'Menu', aVid: 'Cover of the video', k1: 'Choose here:', q1: 'houses, objects, trees, soldiers, vehicles. Each one has its picture.', k2: 'Put it on the map:', q2: 'it lands where you click. Drag it, turn it, copy it.', k3: 'Write the story:', q3: 'when this happens, do that. You pick from ready sentences.', k4: 'Play:', q4: 'the map is built and the game opens with your mission.', again: 'Play again', aDemo: 'A small map with a road, houses and a player; what you choose comes alive on it', big: 'Large picture', close: 'Close', zoom: 'Enlarge the picture', aMap: 'A ready map in the editor: a village at a stone bridge', aShop: 'The house workshop: walls on the left, the plan in the middle, the house in 3D on the right', aScene: 'A house with its roof open, and below it what can happen: soldiers, vehicles, a plane, an explosion', aIn: 'The mission page: weapons of the player, weather and light', newest: 'Newest', fail: 'The versions could not be loaded just now. All of them are on GitHub.', ver: 'Version', none: 'There are no notes for this version.' }
/** the video in the language of the page */
const VIDEO = { tr: 'IG5DA1i5fyo', en: 'NN5r2ZxBp7I' }
const $ = (s, r = document) => [...r.querySelectorAll(s)]
for (const e of $('[data-t]')) EN[e.dataset.t] = e.textContent
let lang = 'en', list = null, failed = false
/** Turkish for a Turkish browser or computer, or a clock set to Turkey; English for everybody else. The visitor is not looked up anywhere.
 *  Only a click on the language button is remembered. */
const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone } catch { return '' } }
const guess = () => (navigator.languages?.length ? navigator.languages : [navigator.language]).some(l => /^tr\b/i.test(l)) || /^(Europe|Asia)\/Istanbul$|^Turkey$/.test(zone()) ? 'tr' : 'en'
let saved = null; try { saved = localStorage.getItem('lang') } catch { }
lang = saved === 'tr' || saved === 'en' ? saved : guess()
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
const shot = n => `img/${lang}/${n}`
function draw() {
  document.documentElement.lang = lang
  for (const e of $('[data-t]')) e.textContent = t(e.dataset.t)
  for (const e of $('[data-l]')) e.setAttribute('aria-label', t(e.dataset.l))
  for (const e of $('[data-img]')) { const s = shot(e.dataset.img); if (e.getAttribute('src') !== s) e.src = s; e.alt = e.dataset.alt === 'aTab' ? $('[aria-selected=true] b')[0]?.textContent ?? '' : t(e.dataset.alt) }
  for (const b of $('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang)
  film(); $('[data-guide]')[0].href = `https://github.com/${REPO}/blob/main/docs/${lang === 'tr' ? 'kilavuz' : 'guide'}.md`
  if (!busy) tell()
  const top = list?.[0], exe = file(top, /setup.*\.exe$/i), zip = file(top, /portable.*\.zip$/i)
  $('[data-get]')[0].href = exe?.browser_download_url ?? LATEST; $('[data-zip]')[0].href = zip?.browser_download_url ?? LATEST
  if (top) $('[data-ver]')[0].textContent = `${t('ver')} ${top.tag_name.replace(/^v/, '')}, ${day(top.published_at)}${exe ? `, ${Math.round(exe.size / 1e6)} MB` : ''}. ${t('free')}.`
  const box = document.getElementById('rel')
  if (failed) box.replaceChildren(el('p', t('fail')))
  else if (list) box.replaceChildren(...list.map((r, i) => {
    const d = el('details'), s = el('summary', r.tag_name.replace(/^v/, '')), w = el('time', day(r.published_at)); d.className = 'rel'; d.open = !i; w.dateTime = r.published_at; s.append(w); if (!i) s.append(el('mark', t('newest'))); d.append(s, notes(r.body)); return d
  }))
}
// ---- the video: a picture until it is pressed, so nothing is asked of YouTube before that
const vbox = $('[data-vid]')[0], cover = vbox.firstElementChild; let shown = ''
function film() {
  const at = `https://www.youtube.com/watch?v=${VIDEO[lang]}`; cover.href = $('[data-vlink]')[0].href = at
  if (shown && shown !== lang) { shown = ''; vbox.replaceChildren(cover) }
}
cover.onclick = e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); shown = lang
  const f = el('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${VIDEO[lang]}?autoplay=1&rel=0&hl=${lang}`; f.title = t('vid'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; vbox.replaceChildren(f); f.focus()
}
for (const b of $('[data-lang]')) b.onclick = () => { lang = b.dataset.lang; try { localStorage.setItem('lang', lang) } catch { } draw() }

// ---- what moves when it comes into view. Without this file, or for people who want less motion, everything simply stands there
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement
for (const e of $('.steps li')) e.classList.add('rv')
if (calm || !('IntersectionObserver' in window)) root.classList.remove('js')
else { const io = new IntersectionObserver(L => { for (const q of L) if (q.isIntersecting) { q.target.classList.add('in'); io.unobserve(q.target) } }, { rootMargin: '0px 0px -12% 0px', threshold: .08 }); for (const e of $('.rv')) io.observe(e) }
const tilt = $('.tilt')[0], prog = $('.prog')[0], bar = $('.top')[0]; let due = false
function scrolled() {
  due = false; const y = scrollY, all = root.scrollHeight - innerHeight; prog.style.transform = `scaleX(${all > 0 ? y / all : 0})`; bar.classList.toggle('off', y > 30)
  if (!calm && innerWidth > 860) { const r = tilt.parentElement.getBoundingClientRect(), k = Math.max(0, Math.min(1, (r.top - 90) / (innerHeight * .62))); tilt.style.transform = `perspective(1600px) rotateX(${(k * 13).toFixed(2)}deg) scale(${(1 - k * .035).toFixed(4)})` } else tilt.style.transform = ''
}
for (const n of ['scroll', 'resize']) addEventListener(n, () => { if (!due) { due = true; requestAnimationFrame(scrolled) } }, { passive: true })

// ---- menu of small screens, dots on the first picture, panel of features, large pictures
const burger = $('.burger')[0], menu = open => { bar.classList.toggle('open', open); burger.setAttribute('aria-expanded', open) }
burger.onclick = () => menu(!bar.classList.contains('open')); for (const a of $('.links a')) a.addEventListener('click', () => menu(false)); addEventListener('keydown', e => { if (e.key === 'Escape') menu(false) })
const cap = $('.cap')[0]
for (const b of $('[data-pin]')) b.onclick = () => { const n = b.dataset.pin; for (const q of $('[data-pin]')) q.setAttribute('aria-pressed', q === b); cap.children[0].dataset.t = 'k' + n; cap.children[1].dataset.t = 'q' + n; cap.children[0].textContent = t('k' + n); cap.children[1].textContent = t('q' + n); if (!calm) cap.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }) }
const tabs = $('[data-tab]'), pic = $('.pane img')[0]
function tab(b, focus) {
  for (const q of tabs) { q.setAttribute('aria-selected', q === b); q.tabIndex = q === b ? 0 : -1 } if (focus) b.focus()
  if (pic.dataset.img !== b.dataset.tab) { pic.dataset.img = b.dataset.tab; pic.src = shot(b.dataset.tab); if (!calm) pic.animate([{ clipPath: 'inset(0 0 0 100%)', transform: 'translateX(24px)' }, { clipPath: 'inset(0)', transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }) } pic.alt = b.querySelector('b').textContent
}
tabs.forEach((b, i) => { b.onclick = () => tab(b); b.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); tab(tabs[(i + d + tabs.length) % tabs.length], true) } } })
const big = $('dialog')[0]
for (const i of $('.steps img, .pane img')) { const b = el('button'); b.type = 'button'; b.className = 'zoom'; b.dataset.l = 'zoom'; i.before(b); b.append(i); b.onclick = () => { const q = big.querySelector('img'); q.src = i.src; q.alt = i.alt; big.showModal() } }
big.onclick = () => big.close()

// ---- the little map
const S = id => document.getElementById(id), at = (x, y, a = 0) => `translate(${x}px,${y}px) rotate(${a}deg)`, wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 60) : ms)), NS = 'http://www.w3.org/2000/svg'
const go = (e, P, ms, easing = 'linear') => { const K = P.map(p => ({ transform: at(...p) })); e.style.transform = K[K.length - 1].transform; return calm ? Promise.resolve() : e.animate(K, { duration: ms, easing }).finished }
const val = n => $(`[name=${n}]`).find(q => q.checked).value, play = $('[data-play]')[0], say = $('[data-say]')[0], tgt = S('tgt'), men = S('men'), map = $('.map svg')[0]; let busy = false
const words = () => [t({ zone: 'w1', time: 'w2', radio: 'w3' }[val('w')]), t({ truck: 'a1', plane: 'a2', door: 'a3' }[val('a')])]
function tell(on = -1) { say.replaceChildren(...words().map((w, i) => { const e = el('span', w); if (i === on) e.className = 'on'; return e })) }
function reset() { men.replaceChildren(); tgt.classList.remove('hit', 'out'); map.dataset.w = val('w'); S('ply').style.transform = at(130, 345, 90); S('trk').style.transform = at(1080, 322, 180); S('pln').style.transform = at(-120, 150); S('rad').style.transform = at(545, 160); S('rad').classList.remove('hit'); S('bmb').style.opacity = S('bom').style.opacity = 0; S('cnt').textContent = '' }
const man = (x, y) => { const g = document.createElementNS(NS, 'g'), c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 9); g.append(c); g.setAttribute('class', 'mn'); g.style.transform = at(x, y); men.append(g); return g }
const run = (x, y, P) => Promise.all(P.map(async (q, i) => { await wait(i * 190); await go(man(x, y), [[x, y], [(x + q[0]) / 2, (y + q[1]) / 2 + 14], q], 900, 'ease-in-out') }))
const boom = async (x, y) => { const b = S('bom'); b.style.transform = at(x, y); if (!calm) await b.animate([{ opacity: 1, transform: at(x, y) + ' scale(.1)' }, { opacity: .9, transform: at(x, y) + ' scale(1)', offset: .4 }, { opacity: 0, transform: at(x, y) + ' scale(1.35)' }], { duration: 700, easing: 'ease-out' }).finished }
async function perform() {
  if (busy) return; busy = true; play.disabled = true; reset(); tell(0); if (innerWidth <= 860) map.parentElement.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); const w = val('w'), a = val('a'), ply = S('ply')
  if (w === 'zone') await go(ply, [[130, 345, 90], [240, 330, 90], [385, 345, 90]], 1900)
  if (w === 'time') for (const n of [3, 2, 1]) { S('cnt').textContent = n; await wait(800) } S('cnt').textContent = ''
  if (w === 'radio') { await go(ply, [[130, 345, 90], [300, 330, 80], [440, 300, 40], [470, 168, 90]], 2300); await boom(545, 160); S('rad').classList.add('hit'); await go(ply, [[470, 168, 90], [450, 280, 100]], 800) }
  tell(1); await wait(250)
  if (a === 'truck') { await go(S('trk'), [[1080, 322, 180], [900, 312, 178], [720, 318, 176]], 2100, 'ease-out'); await run(765, 318, [[588, 280], [668, 392], [512, 412], [650, 268]]) }
  if (a === 'plane') { const f = go(S('pln'), [[-120, 150], [1160, 190]], 2300), b = S('bmb'); await wait(1250); if (!calm) await b.animate([{ opacity: 1, transform: at(640, 178) + ' scale(1.5)' }, { opacity: 1, transform: at(758, 237) + ' scale(.6)' }], { duration: 520, easing: 'ease-in' }).finished; tgt.classList.add('hit'); await boom(758, 237); await f }
  if (a === 'door') { tgt.classList.add('out'); await wait(250); await run(758, 284, [[668, 392], [588, 280], [650, 268]]) }
  await wait(300); tell(); play.disabled = false; play.querySelector('span').dataset.t = 'again'; play.querySelector('span').textContent = t('again'); busy = false
}
play.onclick = perform; for (const i of $('.pick input')) i.onchange = () => { if (!busy) { reset(); tell(); play.querySelector('span').dataset.t = 'play'; play.querySelector('span').textContent = t('play') } }

draw(); tab(tabs[0]); reset(); scrolled()
fetch(`https://api.github.com/repos/${REPO}/releases?per_page=10`, { headers: { Accept: 'application/vnd.github+json' } })
  .then(r => r.ok ? r.json() : Promise.reject(r.status)).then(a => { list = a.filter(r => !r.draft && !r.prerelease).slice(0, 3); failed = !list.length }).catch(() => { failed = true }).finally(draw)
