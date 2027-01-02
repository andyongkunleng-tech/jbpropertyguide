/* Share, copy and print helpers. They never fail silently: when the browser blocks its own share,
   copy or print window (embedded previews, in-app browsers, some desktops), a panel on the page opens instead. */
(function () {
  var zh = /^zh/i.test(document.documentElement.lang || ''), T = function (en, z) { return zh ? z : en; };
  var framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|MicroMessenger|Line\/|TikTok|musical_ly|Bytedance|XiaoHongShu|discover\//i.test(navigator.userAgent);
  /* WhatsApp blocks links to jbpropertyguide.com (found 30 Dec 2026, appeal pending), so links that go to WhatsApp,
     the phone's share menu or the clipboard use the Cloudflare address of the same site.
     When WhatsApp lifts the block, set ALT to '' and rebuild. */
  var ALT = 'jbpropertyguide.pages.dev';
  function alt(t) { return ALT && t ? String(t).replace(/(https?(?::|%3A)(?:\/|%2F){2})(?:www\.)?jbpropertyguide\.com/gi, '$1' + ALT) : t; }
  function fixWa(e) { var a = e.target && e.target.closest && e.target.closest('a[href*="wa.me/"]'); if (a) { var h = a.getAttribute('href'), n = alt(h); if (n !== h) a.setAttribute('href', n); } }
  ['pointerdown', 'click', 'auxclick', 'contextmenu'].forEach(function (n) { document.addEventListener(n, fixWa, true); });
  var CSS = '.jbs{position:fixed;inset:0;z-index:9999;background:rgba(6,28,20,.62);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.jbs *{box-sizing:border-box}.jbs .jx{background:#fff;color:#0B3B2C;width:100%;max-width:440px;max-height:calc(100vh - 32px);overflow:auto;border-radius:16px;padding:22px;font-size:15px;line-height:1.6;text-align:left}' +
    '.jbs .jh{display:flex;justify-content:space-between;align-items:center;gap:12px}.jbs .jh b{font-size:19px;line-height:1.35;color:#0B3B2C}.jbs .x{width:44px;height:44px;margin:-8px -10px -8px 0;border:0;background:none;color:#0B3B2C;font-size:26px;line-height:1;cursor:pointer}' +
    '.jbs p{margin:8px 0 0;color:#4A5B53}.jbs textarea{display:block;width:100%;margin:14px 0 0;padding:12px;border:1px solid #CFCABD;border-radius:10px;background:#F8F6F1;color:#0B3B2C;font:inherit;font-size:16px;line-height:1.5;resize:vertical}' +
    '.jbs .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.jbs .gr a,.jbs .gr button{display:flex;align-items:center;justify-content:center;min-height:48px;padding:8px 12px;border:0;border-radius:10px;font:inherit;font-weight:600;text-decoration:none;text-align:center;cursor:pointer;color:#fff;background:#0B3B2C}' +
    '.jbs .gr .full{grid-column:1/-1}.jbs .gr .w{background:#147A3D}.jbs .gr .f{background:#1864D0}.jbs .gr .t{background:#126C99}.jbs .gr .g{background:#C9A96E;color:#0B3B2C}.jbs a:focus-visible,.jbs button:focus-visible,.jbs textarea:focus-visible{outline:3px solid #C9A96E;outline-offset:2px}@media print{.jbs{display:none!important}}';
  function panel(o) {
    var old = document.querySelector('.jbs'); if (old) old.remove();
    if (!document.getElementById('jbs-css')) { var st = document.createElement('style'); st.id = 'jbs-css'; st.textContent = CSS; document.head.appendChild(st); }
    var back = document.activeElement, w = document.createElement('div'); w.className = 'jbs'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', o.title);
    w.innerHTML = '<div class="jx"><div class="jh"><b></b><button type="button" class="x">×</button></div><p></p><textarea readonly></textarea><div class="gr"></div></div>';
    w.querySelector('b').textContent = o.title; w.querySelector('.x').setAttribute('aria-label', T('Close', '关闭'));
    var p = w.querySelector('p'); if (o.note) p.textContent = o.note; else p.remove();
    var ta = w.querySelector('textarea'); ta.value = o.text; ta.rows = Math.min(8, Math.max(2, o.text.split('\n').length + 1)); ta.setAttribute('aria-label', T('Text to share', '要分享的内容'));
    var g = w.querySelector('.gr');
    o.links.forEach(function (l) { var a = document.createElement('a'); a.href = l[1]; a.target = '_blank'; a.rel = 'noopener'; a.className = l[2]; a.textContent = l[0]; g.appendChild(a); });
    var c = document.createElement('button'); c.type = 'button'; c.className = 'full jbs-copy' + (o.links.length ? ' g' : ''); c.textContent = o.copyLabel || T('Copy', '复制'); g.appendChild(c);
    function close() { w.remove(); document.removeEventListener('keydown', key, true); if (back && back.focus) back.focus(); }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      if (e.key === 'Tab') { var f = w.querySelectorAll('a,button,textarea'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }
    w.querySelector('.x').addEventListener('click', close);
    w.addEventListener('click', function (e) { if (e.target === w) close(); });
    c.addEventListener('click', function () { var t = c.textContent; write(o.copy || o.text, ta).then(function (ok) {
      if (!ok) { ta.focus(); ta.select(); }
      c.textContent = ok ? T('Copied ✓', '已复制 ✓') : T('Text selected: press and hold, then Copy', '已选取文字，请长按再复制'); setTimeout(function () { c.textContent = t; }, 2200); }); });
    document.addEventListener('keydown', key, true); document.body.appendChild(w); w.querySelector('.x').focus();
  }
  /* copy text; resolves true or false, never hangs */
  function write(text, host) {
    function legacy() {
      var ta = document.createElement('textarea'), act = document.activeElement, ok = false; ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
      (host ? host.parentNode : document.body).appendChild(ta); ta.focus(); ta.select(); try { ta.setSelectionRange(0, text.length); ok = document.execCommand('copy'); } catch (e) { } ta.remove(); if (act && act.focus) act.focus(); return ok;
    }
    return new Promise(function (res) {
      if (!navigator.clipboard || !navigator.clipboard.writeText) return res(legacy());
      var over = false, end = function (v) { if (!over) { over = true; res(v); } };
      setTimeout(function () { if (!over) end(legacy()); }, 900);
      try { navigator.clipboard.writeText(text).then(function () { end(true); }, function () { if (!over) end(legacy()); }); } catch (e) { end(legacy()); }
    });
  }
  function sharePanel(o) {
    var text = (o.text || o.title || '').trim(), all = text.indexOf(o.url) >= 0 ? text : text + (text.indexOf('\n') >= 0 ? '\n\n' : ' ') + o.url, enc = encodeURIComponent;
    all = alt(all);
    panel({ title: o.head || T('Share', '分享给朋友'), text: all, copyLabel: T('Copy text and link', '复制文字和链接'), links: [
      ['WhatsApp', 'https://wa.me/?text=' + enc(all), 'w full'],
      ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + enc(o.url), 'f'],
      ['Telegram', 'https://t.me/share/url?url=' + enc(o.url) + '&text=' + enc(text.replace(o.url, '').trim()), 't']] });
  }
  window.jbShare = function (o) {
    var phone = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    if (!phone || framed || inApp || !navigator.share) return sharePanel(o);
    try { navigator.share({ title: o.title, text: alt(o.text || o.title), url: (o.text || '').indexOf(o.url) >= 0 ? undefined : alt(o.url) }).catch(function (e) { if (!e || e.name !== 'AbortError') sharePanel(o); }); } catch (e) { sharePanel(o); }
  };
  window.jbCopy = function (text, done) {
    text = alt(text);
    write(text).then(function (ok) { if (ok) { if (done) done(); } else panel({ title: T('Copy this', '复制这段内容'), text: text, links: [] }); });
  };
  window.jbPrint = function (url) {
    if (!framed && !inApp) { try { window.focus(); window.print(); } catch (e) { } return; }
    panel({ title: T('Print / save PDF', '打印 / 存 PDF'), copy: url, text: url, copyLabel: T('Copy link', '复制链接'),
      note: inApp && !framed ? T('This app cannot print. Tap the menu at the top corner and choose "Open in browser", or copy the link and open it in Chrome or Safari.', '这个 App 不能打印。请按右上角的菜单，选「在浏览器打开」；或复制链接，用 Chrome 或 Safari 打开。')
        : T('Printing is blocked in this preview. Open the page in your browser and the print window appears by itself.', '预览里不能直接打印。请按下面的按钮在浏览器打开，打印窗口会自动出现。'),
      links: [[T('Open in browser and print', '在浏览器打开并打印'), url, 'full w']] });
  };
})();
{
const WA = '60163200525';
const wa = (t) => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
const rm = (x) => 'RM' + Math.round(Math.max(0, x || 0)).toLocaleString('en-MY');
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const IC = {"wa": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z\"/></svg>", "fb": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z\"/></svg>", "tg": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z\"/></svg>", "link": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\"/><path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\"/></svg>", "share": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7\"/><path d=\"M16 6l-4-4-4 4\"/><path d=\"M12 2v13\"/></svg>", "check": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6L9 17l-5-5\"/></svg>"};
const okIcon = b => { const h = b.innerHTML; b.classList.add('ok'); b.innerHTML = IC.check; setTimeout(() => { b.classList.remove('ok'); b.innerHTML = h; }, 2000); };
const num = (el, d) => { const v = parseFloat(el && el.value); return isFinite(v) ? v : (d || 0); };
const pmt = (L, r, y) => { const i = r / 1200, n = y * 12; return L <= 0 ? 0 : (i === 0 ? L / n : L * i / (1 - Math.pow(1 + i, -n))); };
const pv = (M, r, y) => { const i = r / 1200, n = y * 12; return M <= 0 ? 0 : (i === 0 ? M * n : M * (1 - Math.pow(1 + i, -n)) / i); };
const legal = (p) => p <= 0 ? 0 : Math.max(500, p <= 500000 ? p * 0.0125 : 6250 + (p - 500000) * 0.01);
const motStd = (p) => { let d = 0; const b = [[100000, .01], [500000, .02], [1000000, .03], [Infinity, .04]]; let prev = 0; for (const [cap, r] of b) { if (p > prev) d += (Math.min(p, cap) - prev) * r; prev = cap; } return d; };

/* ---------- lightbox ---------- */
const lb = $('#lb');
let gal = [], gi = 0;
const showLb = () => { if (!lb) return; $('img', lb).src = gal[gi]; $('.lbc', lb).textContent = (gi + 1) + ' / ' + gal.length; $$('.lbn', lb).forEach(b => b.hidden = gal.length < 2); lb.hidden = false; document.body.style.overflow = 'hidden'; };
const hideLb = () => { if (!lb) return; lb.hidden = true; document.body.style.overflow = ''; };
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-gal]');
  if (!t) return;
  const box = t.closest('[data-photos]');
  if (!box) return;
  gal = JSON.parse(box.dataset.photos); gi = parseInt(t.dataset.gal, 10) || 0; showLb();
});
if (lb) {
  $('.lbbg', lb).addEventListener('click', hideLb); $('.lbx', lb).addEventListener('click', hideLb);
  $('.lbp', lb).addEventListener('click', () => { gi = (gi - 1 + gal.length) % gal.length; showLb(); });
  $('.lbx2', lb).addEventListener('click', () => { gi = (gi + 1) % gal.length; showLb(); });
  document.addEventListener('keydown', (e) => { if (lb.hidden) return; if (e.key === 'Escape') hideLb(); if (e.key === 'ArrowLeft') $('.lbp', lb).click(); if (e.key === 'ArrowRight') $('.lbx2', lb).click(); });
}

/* ---------- new launch filters ---------- */
const filt = $('#filt');
if (filt) {
  const st = { area: 'all', feats: [], type: 'all' };
  const apply = () => {
    let n = 0;
    $$('.card[data-area]').forEach(c => {
      const ok = (st.type === 'all' || c.dataset.ptype === st.type) && (st.area === 'all' || c.dataset.area === st.area || (st.area === 'ciq' && c.dataset.area === 'rts')) && st.feats.every(f => (' ' + c.dataset.feats + ' ').indexOf(' ' + f + ' ') >= 0);
      c.hidden = !ok; if (ok) n++;
    });
    $('#cnt').textContent = n; $('#none').hidden = n > 0;
    $$('[data-area-btn]', filt).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.areaBtn === st.area)));
    $$('[data-feat-btn]', filt).forEach(b => b.setAttribute('aria-pressed', String(st.feats.indexOf(b.dataset.featBtn) >= 0)));
    $$('[data-type-btn]', filt).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.typeBtn === st.type)));
  };
  filt.addEventListener('click', (e) => {
    const a = e.target.closest('[data-area-btn]'), f = e.target.closest('[data-feat-btn]'), r = e.target.closest('#reset'), t = e.target.closest('[data-type-btn]');
    if (t) st.type = t.dataset.typeBtn;
    if (a) st.area = a.dataset.areaBtn;
    if (f) { const k = f.dataset.featBtn; st.feats = st.feats.indexOf(k) >= 0 ? st.feats.filter(x => x !== k) : st.feats.concat(k); }
    if (r) { st.area = 'all'; st.feats = []; st.type = 'all'; }
    if (a || f || r || t) apply();
  });
  const h = location.hash.replace('#', ''); if (['apt', 'landed', 'shop'].indexOf(h) >= 0) st.type = h;
  apply();
}

/* ---------- film rail ---------- */
const rail = $('.rail:not(.rv)');
if (rail) {
  const step = (d) => { const max = rail.scrollWidth - rail.clientWidth; if (d > 0 && rail.scrollLeft >= max - 4) rail.scrollTo({ left: 0 }); else rail.scrollBy({ left: d * 226 }); };
  $$('[data-rail]').forEach(b => b.addEventListener('click', () => step(+b.dataset.rail)));
  let hover = false; rail.addEventListener('mouseenter', () => hover = true); rail.addEventListener('mouseleave', () => hover = false);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (!hover && !document.hidden) step(1); }, 4000);
}

/* ---------- article language ---------- */
$$('.lt button').forEach(b => b.addEventListener('click', () => {
  const zh = b.dataset.lang === 'zh'; document.body.classList.toggle('zh', zh);
  $$('.lt button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.lang === b.dataset.lang)));
  try { localStorage.setItem('jbpg-lang', zh ? 'zh' : 'en'); } catch (e) {}
}));
try { if (localStorage.getItem('jbpg-lang') === 'zh' && $('.lt')) $('.lt button[data-lang=zh]').click(); } catch (e) {}

/* ---------- tools ---------- */
const DATA = (() => { try { return JSON.parse($('#tooldata').textContent); } catch (e) { return null; } })();
if (DATA) {
  if (location.hash === '#cost') { location.replace('/' + (document.documentElement.lang.indexOf('zh') === 0 ? 'zh/' : '') + 'tools/buying-cost/' + location.search.replace(/^\?price=/, '?p=')); }
  const views = ['quiz', 'afford', 'yield', 'cost'];
  const show = () => {
    const h = location.hash.slice(1).replace(/^t-/, ''); const v = views.indexOf(h) >= 0 ? h : 'quiz';
    views.forEach(k => { const el = $('#t-' + k); if (el) el.hidden = k !== v; });
    $$('.tabsx a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + v ? 'page' : 'false'));
  };
  window.addEventListener('hashchange', show); show();
  /* switching tools replaces the address instead of adding a history entry, so Back leaves the page */
  $$('.tabsx a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); const h = a.getAttribute('href');
    try { history.replaceState(history.state, '', h); } catch (err) { location.replace(h); }
    show(); const t = $('.tabsx'); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ block: 'start' });
  }));

  /* share bars */
  const SH = {
    quiz: ['住新山哪一区最适合你？1 分钟免费小测验 👉', 'Which JB area suits you? Free 1-minute quiz'],
    afford: ['算算看你可以买多少钱的房子（新山免费计算器）👉', 'How much home can you afford in JB? Free calculator'],
    yield: ['新山房子租金回报计算器，算算投资划不划算 👉', 'JB rental yield calculator'],
    cost: ['新山买房要准备多少钱？律师费、印花税一次算清 👉', 'JB home buying cost calculator']
  };
  views.forEach(k => {
    const el = $('#t-' + k); if (!el) return;
    const url = 'https://jbpropertyguide.com' + (document.documentElement.lang.indexOf('zh') === 0 ? '/zh' : '') + '/tools/#' + k, msg = SH[k][0] + ' ' + url;
    const bar = document.createElement('div'); bar.className = 'share';
    bar.innerHTML = '<span class="sl">Share this tool · 分享给朋友</span><div class="sbs">' +
      '<a class="sb swa" target="_blank" rel="noopener" aria-label="Share on WhatsApp" title="WhatsApp" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">' + IC.wa + '</a>' +
      '<a class="sb sfb" target="_blank" rel="noopener" aria-label="Share on Facebook" title="Facebook" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '">' + IC.fb + '</a>' +
      '<a class="sb stg" target="_blank" rel="noopener" aria-label="Share on Telegram" title="Telegram" href="https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(SH[k][0]) + '">' + IC.tg + '</a>' +
      '<button type="button" class="sb scp" aria-label="Copy link" title="Copy link · 复制链接">' + IC.link + '</button>' +
      '<button type="button" class="sb sn" aria-label="More ways to share" title="More · 更多">' + IC.share + '</button></div>';
    el.appendChild(bar);
    $('.sn', bar).addEventListener('click', () => jbShare({ title: SH[k][1], text: SH[k][document.documentElement.lang.indexOf('zh') === 0 ? 0 : 1], url }));
    $('.scp', bar).addEventListener('click', (ev) => { const b = ev.currentTarget; const done = () => { okIcon(b); };
      jbCopy(url, done); });
  });

  /* quiz */
  const QZ = DATA.quiz, AREA = DATA.area, NEW = DATA.projects;
  const qa = []; let qi = 0;
  const areaKey = (a) => (a === 'rts' || a === 'city') ? 'ciq' : a;
  const priceOf = (p) => p.min || 0;
  const score = (p) => {
    const ak = areaKey(p.area), f = p.feats || [], landed = f.indexOf('landed') >= 0, pr = priceOf(p); let sc = 0;
    const w = qa[0]; if (w === 'cw') sc += ({ ciq: 5, lido: 3, danga: 1 })[ak] || -2; if (w === 'sl') sc += ({ west: 5, danga: 2 })[ak] || -1; if (w === 'jb') sc += ({ ciq: 3, lido: 3, danga: 2, east: 1 })[ak] || 0; if (w === 'ip') sc += ({ west: 5, danga: 2 })[ak] || -1; if (w === 'ea') sc += ({ east: 5, ciq: 1 })[ak] || -1;
    const u = qa[1]; if (u === 'inv') { if (f.indexOf('dual') >= 0) sc += 2; if (ak === 'ciq') sc += 2; if (landed) sc -= 1; } if (u === 'own' && f.indexOf('ready') >= 0) sc += 1; if (u === 'both' && f.indexOf('dual') >= 0) sc += 1;
    const b = qa[2], cap = ({ b1: 500000, b2: 800000, b3: 1200000, b4: 1e12 })[b];
    if (cap && pr) { if (pr <= cap) sc += 3; else if (pr <= cap * 1.25) sc -= 1; else sc -= 6; }
    if (b === 'b4' && (landed || f.indexOf('sea') >= 0 || f.indexOf('brand') >= 0)) sc += 2;
    const t = qa[3]; if (t === 'hr' && landed) sc -= 8; if (t === 'ld') sc += landed ? 6 : -3;
    const h = qa[4]; if (h === 'kid') { if (landed) sc += 2; if (ak === 'east' || ak === 'west') sc += 1; } if (h === 'gen') { if (landed) sc += 3; if (p.id === 'medora') sc += 3; } if ((h === 'ten' || h === 'cp') && f.indexOf('dual') >= 0) sc += 1;
    if (qa[5] === 'fr') sc += f.indexOf('foreign') >= 0 ? 4 : -8;
    return sc;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const renderQ = () => {
    const box = $('#quizbox'); if (!box) return;
    if (qi < QZ.length) {
      const q = QZ[qi];
      box.innerHTML = '<div style="display:flex;align-items:center;gap:14px"><span class="ok">QUESTION ' + (qi + 1) + ' / ' + QZ.length + '</span><div class="prog"><i style="width:' + Math.round(qi / QZ.length * 100) + '%"></i></div></div>' +
        '<h3 style="font-size:24px;margin:16px 0">' + esc(q.en) + '<span class="zhs" style="font-size:17px">' + esc(q.zh) + '</span></h3>' +
        '<div class="qo">' + q.o.map((o, i) => '<button type="button" data-o="' + i + '">' + esc(o[0]) + '<small>' + esc(o[1]) + '</small></button>').join('') + '</div>' +
        (qi > 0 ? '<button type="button" id="qback" style="margin-top:14px;min-height:40px;border:0;background:none;color:var(--gold2);font:inherit;cursor:pointer">← Back · 上一题</button>' : '');
      return;
    }
    const ranked = NEW.map((p, i) => ({ p, s: score(p) - i * 0.01 })).sort((a, b) => b.s - a.s).slice(0, 3).map(x => x.p);
    const A = AREA[areaKey(ranked[0].area)];
    const msg = '您好 Andy，我做了网站的「哪区适合我」测验：\n' + QZ.map((q, i) => { const o = q.o.find(x => x[2] === qa[i]); return '・' + q.zh + ' ' + (o ? o[1] : '-'); }).join('\n') + '\n结果：' + A[1] + '\n推荐：' + ranked.map(p => p.name).join('、') + '\n想请您帮我进一步分析，谢谢！';
    box.innerHTML = '<span class="ok">YOUR RESULT · 你的结果</span><h3 style="font-size:28px;margin:10px 0">' + esc(A[0]) + '<span class="zhs" style="font-size:19px">' + esc(A[1]) + '</span></h3><p class="lead" style="color:#245747">' + esc(A[2]) + '</p>' +
      '<div class="grid3" style="margin:18px 0">' + ranked.map((p, i) => '<a class="rec" href="' + p.url + '"><img src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy"><div><small style="color:#A8864D;font-size:12px;letter-spacing:1px">' + ['BEST MATCH · 最适合', '2ND MATCH · 第二推荐', '3RD MATCH · 第三推荐'][i] + '</small><strong>' + esc(p.name) + '</strong><span style="font-size:14px;color:var(--mute)">' + esc(p.price) + ' · ' + esc(p.status) + '</span><span style="font-size:13px;color:var(--gold2)">View project · 查看项目 →</span></div></a>').join('') + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px"><a class="btn wa" target="_blank" rel="noopener" href="' + wa(msg) + '">Send my result to Andy · 把结果 WhatsApp 给 Andy</a><button type="button" class="btn" id="qreset">Retake quiz · 重新测验</button></div>' +
      '<p class="fine" style="color:#8FA39A">A starting point based on your answers, not a recommendation to buy. 根据你的答案给出的参考方向，并非购买建议。</p>';
  };
  const qb = $('#quizbox');
  if (qb) {
    qb.addEventListener('click', (e) => {
      const o = e.target.closest('[data-o]'); if (o) { qa[qi] = QZ[qi].o[+o.dataset.o][2]; qi++; renderQ(); return; }
      if (e.target.closest('#qback')) { qi = Math.max(0, qi - 1); renderQ(); }
      if (e.target.closest('#qreset')) { qa.length = 0; qi = 0; renderQ(); }
    });
    renderQ();
  }

  /* affordability */
  const af = $('#t-afford');
  if (af) {
    const stA = { dsr: 60, third: false };
    const calcA = () => {
      const inc = Math.max(0, num($('#aInc'))) + Math.max(0, num($('#aCo'))), com = Math.max(0, num($('#aCom'))), age = Math.min(65, Math.max(18, num($('#aAge'), 30))), rate = Math.max(0, num($('#aRate'), 4.2));
      const yrs = Math.max(5, Math.min(35, 70 - age)), mar = stA.third ? 0.7 : 0.9;
      const inst = Math.max(0, inc * stA.dsr / 100 - com), loan = pv(inst, rate, yrs), price = loan / mar;
      const k1 = (x) => Math.round(Math.max(0, x) / 1000) * 1000, rng = (x) => rm(k1(x * 0.9)) + ' – ' + rm(k1(x * 1.1));
      $('#aPrice').textContent = rng(price);
      $('#aSub').textContent = /^zh/i.test(document.documentElement.lang || '') ? Math.round(mar * 100) + '% 贷款 · ' + yrs + ' 年 · ' + rate + '% · 保守估算' : Math.round(mar * 100) + '% loan · ' + yrs + ' years · ' + rate + '% · conservative estimate';
      $('#aLoan').textContent = rng(loan); $('#aInst').textContent = rm(inst); $('#aDown').textContent = rm(price - loan);
      const pool = DATA.projects.map(x => ({ name: x.name, pr: x.min, price: x.price, url: x.url, k: 'New launch · 新项目' })).concat(DATA.subsale.map(x => ({ name: x.name, pr: x.pr, price: x.price, url: x.url, k: 'Subsale · 二手' })));
      const m = pool.filter(o => o.pr > 0 && o.pr <= price).sort((a, b) => b.pr - a.pr).slice(0, 8);
      $('#aMatchT').textContent = m.length ? 'Homes on this site within your budget · 本站符合你预算的房子' : 'No listings fit yet. WhatsApp Andy for more options. · 暂时没有符合的单位，WhatsApp Andy 找更多选择。';
      $('#aMatch').innerHTML = m.map(o => '<a class="mres" href="' + o.url + '"><span>' + esc(o.name) + '<span style="display:block;font-size:12px;color:#8FA39A">' + o.k + '</span></span><strong class="n">' + esc(o.price) + '</strong></a>').join('');
      $('#aWa').href = wa('您好 Andy，我用网站算了「我能买多少」：\n每月净收入：' + rm(inc) + '\n现有每月贷款：' + rm(com) + '\n年龄：' + age + '\n估计可买：约 ' + rng(price) + '\n想请您帮我问银行，谢谢！');
      $$('[data-third]', af).forEach(b => b.setAttribute('aria-pressed', String((b.dataset.third === '1') === stA.third)));
    };
    af.addEventListener('input', calcA);
    af.addEventListener('click', (e) => { const t = e.target.closest('[data-third]'); if (t) { stA.third = t.dataset.third === '1'; calcA(); } });
    calcA();
  }

  /* yield */
  const yd = $('#t-yield');
  if (yd) {
    const ZHY = document.documentElement.lang.indexOf('zh') === 0, T = (en, zh) => ZHY ? zh : en;
    const calcY = () => {
      const P = Math.max(0, num($('#yP'))), R = Math.max(0, num($('#yR'))), M = Math.max(0, num($('#yM'))), O = Math.max(0, num($('#yO'))), V = Math.min(12, Math.max(0, num($('#yV')))), L = Math.min(90, Math.max(0, num($('#yL')))), I = Math.max(0, num($('#yI')));
      const full = R * 12, got = R * (12 - V), maint = M * 12, agent = R, repair = 1000, cost = maint + O + agent + repair, netY = got - cost;
      const loan = P * L / 100, inst = pmt(loan, I, 35), netM = netY / 12, gap = netM - inst;
      const pct = (x) => (isFinite(x) ? x : 0).toFixed(1) + '%', gross = P ? got / P * 100 : 0, net = P ? netY / P * 100 : 0;
      $('#yGross').textContent = pct(gross); $('#yNet').textContent = pct(net);
      const row = (a, b, cls) => '<div class="rr' + (cls ? ' ' + cls : '') + '"><span>' + a + '</span><span class="n">' + b + '</span></div>';
      const head = (n, t) => '<div style="font-size:12px;letter-spacing:2px;color:#E3CFA6;margin:14px 0 2px">' + n + ' · ' + t + '</div>';
      $('#ySteps').innerHTML =
        head('1', T('RENT YOU COLLECT IN A YEAR', '一年收到的租金')) +
        row(rm(R) + T(' × ', ' × ') + (12 - V) + T(' months', ' 个月'), rm(got)) +
        head('2', T('COSTS YOU PAY IN A YEAR', '一年要付的开销')) +
        row(T('Maintenance fee ', '管理费 ') + rm(M) + ' × 12', '−' + rm(maint)) +
        row(T('Assessment, quit rent, insurance', '门牌税、地税、保险'), '−' + rm(O)) +
        row(T('Agent fee to find a tenant (1 month)', '找租客中介费（1 个月租金）'), '−' + rm(agent)) +
        row(T('Repairs set aside', '维修预留'), '−' + rm(repair)) +
        head('3', T('WHAT YOU KEEP', '扣完开销后剩下')) +
        row(T('Per year', '一年'), rm(netY), 'tot') + row(T('Per month', '每个月'), rm(netM)) +
        head('4', T('COMPARED WITH YOUR LOAN', '跟银行月供比一比')) +
        row(T('Monthly instalment (', '每月供款（') + L + T('% loan, 35 years)', '% 贷款，35 年）'), rm(inst)) +
        row(gap >= 0 ? T('Extra money each month', '每个月多出') : T('You top up each month', '每个月要自己贴'), (gap >= 0 ? '+' : '−') + rm(Math.abs(gap)), 'tot');
      const lvl = gross >= 6 ? T('good', '不错') : gross >= 4 ? T('average', '普通') : T('on the low side', '偏低');
      $('#yVerdict').innerHTML = gap >= 0
        ? T('After costs the rent gives you about <b>' + rm(netM) + '</b> a month, which covers the instalment of ' + rm(inst) + ' with <b>' + rm(gap) + '</b> left over.', '租金扣完开销，每个月大约剩 <b>' + rm(netM) + '</b>，够还月供 ' + rm(inst) + '，还多出 <b>' + rm(gap) + '</b>。')
        : T('After costs the rent gives you about <b>' + rm(netM) + '</b> a month, but the instalment is ' + rm(inst) + ', so you add about <b>' + rm(-gap) + '</b> a month yourself.', '租金扣完开销，每个月大约剩 <b>' + rm(netM) + '</b>，但月供是 ' + rm(inst) + '，所以每个月要自己贴大约 <b>' + rm(-gap) + '</b>。');
      $('#yVerdict').innerHTML += '<br><span style="font-size:13px;opacity:.8">' + T('A gross yield of ' + pct(gross) + ' is ' + lvl + ' for JB (under 4% low, 4–6% average, above 6% good).', '毛回报 ' + pct(gross) + ' 在新山算' + lvl + '（4% 以下偏低，4–6% 普通，6% 以上不错）。') + '</span>';
      $('#yWa').href = wa('您好 Andy，我用网站算了租金回报：\n房价：' + rm(P) + '\n月租：' + rm(R) + '\n毛回报：' + pct(gross) + '，净回报：' + pct(net) + '\n想了解附近真实的租金，谢谢！');
    };
    yd.addEventListener('input', calcY); calcY();
  }

  /* cost calculator */
  const cc = $('#t-cost');
  if (cc) {
    const qp = new URLSearchParams(location.search); if (qp.get('price')) $('#cPrice').value = qp.get('price');
    const calcC = () => {
      const P = Math.max(0, num($('#cPrice'))), D = Math.min(90, Math.max(0, num($('#cDown'), 10))), R = Math.max(0, num($('#cRate'), 4.2)), Y = Math.min(35, Math.max(5, num($('#cYears'), 35)));
      const first = $('#cFirst').checked, foreign = $('#cForeign').checked, dev = $('#cDev').checked;
      const loan = P * (1 - D / 100), down = P - loan, mo = pmt(loan, R, Y);
      const spa = dev ? 0 : legal(P), ll = dev ? 0 : legal(loan);
      const firstOK = first && !foreign && P <= 750000;
      const mot = foreign ? P * 0.08 : (firstOK ? (P <= 500000 ? 0 : 0.5 * (motStd(P) - motStd(500000))) : motStd(P));
      const ls = firstOK ? (P <= 500000 ? 0 : loan * 0.005 * 0.5 * (P - 500000) / P) : loan * 0.005;
      const levy = foreign ? Math.max(30000, P * 0.03) : 0;
      $('#cMonthly').textContent = rm(mo); $('#cSub').textContent = 'Loan 贷款 ' + rm(loan) + ' · ' + Y + ' years · ' + R + '%';
      $('#cDownO').textContent = rm(down); $('#cSpa').textContent = dev ? 'Paid by developer 发展商承担' : rm(spa); $('#cLl').textContent = dev ? 'Paid by developer 发展商承担' : rm(ll);
      $('#cMot').textContent = (firstOK && P <= 500000) ? 'Exempted 豁免' : rm(mot); $('#cLs').textContent = (firstOK && P <= 500000) ? 'Exempted 豁免' : rm(ls);
      $('#cLevyRow').hidden = !foreign; $('#cLevy').textContent = rm(levy);
      $('#cCash').textContent = rm(down + spa + ll + mot + ls + levy);
      $('#cWa').href = wa('您好 Andy，我用网站算了买房费用：\n房价：' + rm(P) + '\n首期：' + D + '%\n月供：约 ' + rm(mo) + '\n预计现金：约 ' + rm(down + spa + ll + mot + ls + levy) + '\n想请您帮我看能不能贷，谢谢！');
    };
    cc.addEventListener('input', calcC); cc.addEventListener('change', calcC); calcC();
  }
}

/* ---------- reviews carousel ---------- */
const rv = $('#reviews .rv');
if (rv) {
  let hold = false, t0;
  const w = () => { const f = rv.querySelector('figure'); return f ? f.getBoundingClientRect().width + 16 : 336; };
  const go = (d) => { const max = rv.scrollWidth - rv.clientWidth; if (d > 0 && rv.scrollLeft >= max - 4) rv.scrollTo({ left: 0 }); else if (d < 0 && rv.scrollLeft <= 4) rv.scrollTo({ left: max }); else rv.scrollBy({ left: d * w() }); };
  $$('[data-rev]').forEach(b => b.addEventListener('click', () => { go(+b.dataset.rev); hold = true; clearTimeout(t0); t0 = setTimeout(() => hold = false, 8000); }));
  ['mouseenter', 'focusin'].forEach(ev => rv.addEventListener(ev, () => hold = true));
  ['mouseleave', 'focusout'].forEach(ev => rv.addEventListener(ev, () => hold = false));
  rv.addEventListener('touchstart', () => { hold = true; clearTimeout(t0); t0 = setTimeout(() => hold = false, 8000); }, { passive: true });
  rv.querySelectorAll('figure').forEach(f => {
    f.setAttribute('tabindex', '0');
    const q = f.querySelector('blockquote');
    if (q && q.scrollHeight > q.clientHeight + 2 && !f.querySelector('.more')) { const m = document.createElement('span'); m.className = 'more'; m.textContent = 'Read more · 看全文 ↓'; q.after(m); }
    f.addEventListener('click', () => { const o = f.classList.toggle('open'); rv.querySelectorAll('figure.open').forEach(x => { if (x !== f) x.classList.remove('open'); }); hold = o; });
  });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (!hold && !document.hidden) go(1); }, 3500);
}

/* ---------- generic share / copy ---------- */
$$('[data-copy]').forEach(b => b.addEventListener('click', () => { const u = b.dataset.copy; const done = () => { okIcon(b); }; jbCopy(u, done); }));
$$('[data-share]').forEach(b => { b.hidden = false; b.addEventListener('click', () => jbShare({ title: b.dataset.title, text: b.dataset.title, url: b.dataset.share })); });

/* ---------- language: switch + dynamic text ---------- */
const LANG = document.documentElement.lang.indexOf('zh') === 0 ? 'zh' : 'en';
$$('.lsw').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem('jbpg-lang', a.dataset.lang || (LANG === 'zh' ? 'en' : 'zh')); } catch (e) {} }));
try { if (LANG === 'zh' && !localStorage.getItem('jbpg-lang')) localStorage.setItem('jbpg-lang', 'zh'); } catch (e) {}
const CJ = /[\u3400-\u9fff\u3000-\u303f\uff01-\uff60]/, LA = /[A-Za-z]{2,}/;
const hz = (s) => CJ.test(s.replace(/老王/g, '')), hl = (s) => LA.test(s.replace(/老王/g, ''));
const pick = (s) => {
  if (!(hz(s) && hl(s))) return null;
  const core = s.trim(); if (!core) return null;
  if (core.indexOf(' · ') >= 0) {
    const parts = core.split(' · '); const k = parts.map(p => hz(p) ? 'zh' : (hl(p) ? 'en' : 'n'));
    if (k.indexOf('zh') >= 0 && k.indexOf('en') >= 0) { const o = parts.filter((p, i) => k[i] === LANG || k[i] === 'n').join(' · ').trim(); if (o) return s.replace(core, o); }
  }
  const m = core.replace(/老王/g, '\u0001\u0002'); const i = m.search(CJ);
  const enOk = (en, zh) => { const w = (en.match(/[A-Za-z]+/g) || []).filter(x => !/^(RM|X+|k|mil|sqft|sq|ft|m|km)$/i.test(x)); if (!w.length || /^[，。、；：的与和及旁之,.;:]/.test(zh.trim())) return false; if (w.some(x => x.length >= 2 && x === x.toLowerCase())) return true; if (w.length >= 2 && w.some(x => x.length >= 3 && x === x.toUpperCase())) return true; if (w.length === 1 && w[0].length >= 3 && zh.trim().length <= 12) return true; return w.length <= 4 && w.some(x => x.length >= 3) && zh.trim().length <= 8; };
  if (i > 0) { const en = m.slice(0, i), zh = m.slice(i); if (LA.test(en) && !CJ.test(en) && enOk(en, zh)) {
    const o = (LANG === 'en' ? en.replace(/[\s·\/|:–-]+$/, '') : zh).replace(/\u0001\u0002/g, '老王').trim();
    const ar = core.match(/\s*[→↓]+\s*$/); return s.replace(core, o + (ar && o.indexOf(ar[0].trim()) < 0 ? ' ' + ar[0].trim() : ''));
  } }
  return null;
};
const pairs = (root) => {
  const els = root.nodeType === 1 ? [root, ...root.querySelectorAll('*')] : [];
  els.reverse().forEach(el => {
    if (!el.isConnected && el !== root) return;
    const z = el.lastElementChild; if (!z || !/^(SPAN|SMALL)$/.test(z.nodeName) || z.querySelector('a,button,img,input')) return;
    const zt = z.textContent; const cj = (zt.match(/[\u3400-\u9fff]/g) || []).length, la = (zt.match(/[A-Za-z]/g) || []).length;
    if (!cj || cj < la * 0.6) return;
    const others = [...el.childNodes].filter(n => n !== z);
    if (others.some(n => n.nodeType === 1 && (!/^(B|STRONG|EM|I|BR|SPAN|SMALL)$/.test(n.nodeName) || n.querySelector('a,button,img,input,svg')))) return;
    const ot = others.map(n => n.textContent).join('');
    if (!hl(ot) || hz(ot)) return;
    if (LANG === 'en') z.remove(); else { others.forEach(n => n.remove()); z.replaceWith(...z.childNodes); }
  });
};
const langify = (root) => {
  if (root.nodeType === 1) pairs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) ? 2 : 1 });
  const list = []; while (w.nextNode()) list.push(w.currentNode);
  list.forEach(n => { const r = pick(n.nodeValue); if (r !== null && r !== n.nodeValue) n.nodeValue = r; });
};
pairs(document.body); langify(document.body);
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 3) { const r = pick(n.nodeValue); if (r !== null && r !== n.nodeValue) n.nodeValue = r; } else if (n.nodeType === 1) langify(n); }))).observe(document.body, { childList: true, subtree: true });

/* hero video: phones get the small file; skipped on data saver, slow 2G or reduced motion; loads after the page */
(() => {
  const v = document.querySelector('.cv'); if (!v) return;
  const c = navigator.connection || {};
  if (c.saveData || /(^|-)2g$/.test(c.effectiveType || '') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const go = () => { v.src = innerWidth < 760 ? v.dataset.m : v.dataset.d; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  if (document.readyState === 'complete') setTimeout(go, 300); else addEventListener('load', () => setTimeout(go, 300), { once: true });
  document.addEventListener('visibilitychange', () => { if (!v.src) return; document.hidden ? v.pause() : v.play().catch(() => {}); });
})();
/* soft fade-in on scroll */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const els = document.querySelectorAll('main section:not(.cine) .grid3>*, main section:not(.cine) .card, main .kick, main h2.t, .need, #start .wrap>div>div');
  if (!els.length) return;
  document.documentElement.classList.add('js-rv');
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el, i) => { if (el.getBoundingClientRect().top < innerHeight) return; el.classList.add('rv-i'); el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });
})();

/* analytics events (only fire when GA4 / Meta / TikTok tags are installed) */
const track = (ev, p) => {
  p = p || {};
  try { window.gtag && gtag('event', ev, p); } catch (e) {}
  try { window.fbq && fbq('track', ev === 'generate_lead' ? 'Lead' : 'Contact', p); } catch (e) {}
  try { window.ttq && ttq.track(ev === 'generate_lead' ? 'SubmitForm' : 'Contact', p); } catch (e) {}
};
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href*="wa.me"]');
  if (a) track('whatsapp_click', { page: location.pathname, label: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 60) });
  const s = e.target.closest && e.target.closest('.share .sb');
  if (s && !a) track('share', { method: s.className.replace(/.*\bs(wa|fb|tg|cp|n)\b.*/, '$1'), page: location.pathname });
}, true);
/* lead form: Netlify Forms, with a WhatsApp fallback so no enquiry is lost */
$$('form[data-lead]').forEach((f) => {
  const zh = location.pathname.indexOf('/zh/') === 0;
  if (f.elements.page) f.elements.page.value = location.href;
  /* remember which ad the visitor came from, also after switching language */
  const adQuery = () => { let s = ''; try { s = sessionStorage.getItem('jb-ad') || ''; } catch (e) {} return /utm_source|fbclid|ttclid|gclid/.test(location.search) ? location.search : s || location.search; };
  if (/utm_source|fbclid|ttclid|gclid/.test(location.search)) { try { sessionStorage.setItem('jb-ad', location.search); } catch (e) {} }
  $$('textarea[data-ph-en]', f).forEach((x) => { x.placeholder = zh ? x.dataset.phZh : x.dataset.phEn; });
  const msg = $('.lmsg', f), btn = $('button[type=submit]', f);
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (f.reportValidity && !f.reportValidity()) return;
    const fd = new FormData(f);
    const proj = fd.get('project') || '';
    track('generate_lead', { project: proj, page: location.pathname });
    const sel = (n) => { const el = f.elements[n]; if (!el || !el.options) return ''; return el && el.selectedIndex > 0 || (el && n === 'want') ? el.options[el.selectedIndex].text : ''; };
    let lines = [zh ? '您好 Andy，我是 ' + fd.get('name') + '。' : 'Hi Andy, I am ' + fd.get('name') + '.',
      (zh ? '项目：' : 'Project: ') + proj, (zh ? '我想要：' : 'I would like: ') + sel('want')];
    if (sel('budget')) lines.push((zh ? '预算：' : 'Budget: ') + sel('budget'));
    lines.push((zh ? '我的 WhatsApp：' : 'My WhatsApp: ') + fd.get('phone'));
    if (f.dataset.owner !== undefined) {
      const w = { sell: zh ? '出售' : 'sell', let: zh ? '出租' : 'rent out', both: zh ? '出售或出租都可以' : 'sell or rent out' }[fd.get('want')];
      const tt = (fd.get('type') || '').split(' · '), ty = zh ? tt[tt.length - 1] : tt[0];
      lines = zh ? ['您好 Andy，我是屋主 ' + fd.get('name') + '，在网站填了表格。', '我想：' + w, '产业类型：' + ty, '地点：' + fd.get('area')]
        : ['Hi Andy, I am ' + fd.get('name') + ', a property owner. I filled in the form on your website.', 'I want to: ' + w, 'Property type: ' + ty, 'Location: ' + fd.get('area')];
      if ((fd.get('note') || '').trim()) lines.push((zh ? '备注：' : 'Note: ') + fd.get('note').trim());
      lines.push((zh ? '我的 WhatsApp：' : 'My WhatsApp: ') + fd.get('phone'));
      /* keep a copy in Andy's own Google Form, so the lead is not lost if WhatsApp is never sent */
      const qs = new URLSearchParams(adQuery()), ref = document.referrer && document.referrer.indexOf(location.host) < 0 ? document.referrer.replace(/^https?:\/\//, '').split('/')[0] : '';
      const from = qs.get('utm_source') || (qs.get('ttclid') ? 'TikTok' : qs.get('gclid') ? 'Google' : qs.get('fbclid') ? 'Facebook / Instagram' : '') || ref || 'direct';
      const own = { 1631600053: fd.get('name'), 1246227114: fd.get('phone'), 182302302: { sell: '出售 Sell', let: '出租 Rent out', both: '都可以 Either' }[fd.get('want')], 650108100: fd.get('type'), 954668882: fd.get('area'), 1811812042: fd.get('note') || '', 1242311646: from + (qs.get('utm_campaign') ? ' · ' + qs.get('utm_campaign') : '') + (zh ? ' (中文)' : ' (EN)') };
      const body = new URLSearchParams(); Object.keys(own).forEach((k) => body.append('entry.' + k, own[k]));
      if (!fd.get('bot-field') && f.dataset.sent !== body.toString()) {
        f.dataset.sent = body.toString();
        fetch('https://docs.google.com/forms/d/e/1FAIpQLSdasLiKs2optHK7CGzMNahb--xkvfa_8FpwSKxIhOJ4xuLPxA/formResponse', { method: 'POST', mode: 'no-cors', keepalive: true, body }).catch(() => { f.dataset.sent = ''; });
      }
    }
    const to = 'https://wa.me/60163200525?text=' + encodeURIComponent(lines.join('\n'));
    /* browsers inside Facebook, Instagram, TikTok and other apps often block new windows: open WhatsApp in the same one */
    const inApp = /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|BytedanceWebview|aweme|xhs|discover\/|MicroMessenger|; wv\)/i.test(navigator.userAgent);
    let win = null; if (!inApp) { try { win = window.open(to, '_blank'); if (win) win.opener = null; } catch (e) {} }
    if (!win) setTimeout(() => { location.href = to; }, 500);
    msg.textContent = f.dataset.owner !== undefined ? (zh ? '谢谢，资料已经送出，Andy 会联系你。想快一点，就在 WhatsApp 按「发送」。' : 'Thank you, your details are on their way and Andy will contact you. To reach him sooner, tap Send in WhatsApp.') : zh ? '资料准备好了，在 WhatsApp 按「发送」就能传给 Andy。' : 'Your details are ready. Tap Send in WhatsApp to reach Andy.';
    const again = document.createElement('a'); again.href = to; again.target = '_blank'; again.rel = 'noopener'; again.style.cssText = 'display:inline-block;padding:10px 0;font-weight:700;text-decoration:underline;color:inherit';
    again.textContent = zh ? 'WhatsApp 没有打开？按这里' : 'WhatsApp did not open? Tap here'; msg.append(document.createElement('br'), again);
  });
});


}
