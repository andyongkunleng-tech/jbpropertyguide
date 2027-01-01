/* "A little home" corner + nature sounds (no downloads; sound is generated in the browser) */
(function () {
  if (window.__jbNook) return; window.__jbNook = 1;
  if (/\/(tools|sell-or-let)\//.test(location.pathname)) return;  /* keep the calculators and the owner form clean */
  var ZH = /^zh/i.test(document.documentElement.lang || '');
  var S = {
    hi: ZH ? '点点我 👋' : 'Tap me 👋',
    msgs: ZH ? ['欢迎回家 🏠', '累了吗？进来坐一下 ☕', '小猫在等你回家 🐱', '每个人都值得一个温暖的家 ✨', '灯一直为你亮着 💡']
             : ['Welcome home 🏠', 'Long day? Come in and rest ☕', 'The cat has been waiting for you 🐱', 'Everyone deserves a warm home ✨', 'We kept the lights on for you 💡'],
    cta: ZH ? '在找你的家吗？问问 Andy →' : 'Looking for your home? Ask Andy →',
    wa: 'https://wa.me/60163200525?text=' + encodeURIComponent(ZH ? '您好 Andy，我在您的网站上看到小屋，我想找一个家。' : 'Hi Andy, I saw the little house on your website. I am looking for a home.'),
    musicOn: ZH ? '关掉大自然声音' : 'Turn nature sounds off', musicOff: ZH ? '播放大自然声音' : 'Play nature sounds',
    close: ZH ? '收起小屋' : 'Hide the little house', open: ZH ? '打开小屋' : 'Open the little house', house: ZH ? '小小的家，点一下' : 'A little home, tap it'
  };
  var ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { } };
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } };
  var ga = function (ev) { try { window.gtag && gtag('event', ev, { page: location.pathname }); } catch (e) { } };

  var css = '.nook{position:fixed;left:16px;bottom:18px;z-index:49;display:flex;align-items:flex-end;gap:6px;font-family:inherit}' +
    '.nook .card{position:relative;width:96px;height:96px;border-radius:26px;overflow:hidden;cursor:pointer;border:0;padding:0;box-shadow:0 10px 26px rgba(0,0,0,.25),0 0 0 2px rgba(255,255,255,.55);background:none;-webkit-tap-highlight-color:transparent;transition:transform .2s}' +
    '.nook .card:hover{transform:translateY(-2px)}.nook .card:active{transform:scale(.96)}.nook .card svg{display:block;width:100%;height:100%}' +
    '.nook .x,.nook .mu{width:28px;height:28px;border-radius:50%;border:0;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;background:rgba(255,255,255,.95);color:#0B3B2C;box-shadow:0 4px 12px rgba(0,0,0,.18);font-size:14px;line-height:1}' +
    '.nook .x{position:absolute;left:82px;top:-10px;width:22px;height:22px;font-size:13px;opacity:.85}' +
    '.nook .mu svg{width:15px;height:15px}.nook .mu.off{opacity:.65}' +
    '.nook .bub{position:absolute;left:0;bottom:108px;max-width:230px;width:max-content;background:#FFFDF8;color:#0B3B2C;border-radius:16px;padding:10px 14px;font-size:14px;line-height:1.45;box-shadow:0 10px 26px rgba(0,0,0,.2);opacity:0;transform:translateY(6px);transition:opacity .35s,transform .35s;pointer-events:none}' +
    '.nook .bub.on{opacity:1;transform:none;pointer-events:auto}.nook .bub:after{content:"";position:absolute;left:38px;bottom:-6px;width:12px;height:12px;background:#FFFDF8;transform:rotate(45deg)}' +
    '.nook .bub a{color:#0B3B2C;font-weight:700;text-decoration:underline;text-underline-offset:3px}' +
    '.nook .smoke circle{animation:nks 4s ease-out infinite;transform-box:fill-box;transform-origin:center}.nook .smoke circle:nth-child(2){animation-delay:1.3s}.nook .smoke circle:nth-child(3){animation-delay:2.6s}' +
    '@keyframes nks{0%{opacity:0;transform:translate(0,0) scale(.6)}20%{opacity:.7}100%{opacity:0;transform:translate(5px,-16px) scale(1.5)}}' +
    '.nook .star{animation:nkt 3s ease-in-out infinite}.nook .star:nth-of-type(2){animation-delay:1s}.nook .star:nth-of-type(3){animation-delay:2s}@keyframes nkt{50%{opacity:.25}}' +
    '.nook .win{transition:fill .6s}.nook .glow{transition:opacity .6s}' +
    '.nook .cat{transform-box:view-box}.nook.cat-on .cat{animation:nkj .6s cubic-bezier(.3,1.6,.6,1)}@keyframes nkj{40%{transform:translateY(-7px)}100%{transform:none}}' +
    '.nook .tail{transform-box:fill-box;transform-origin:0% 100%;animation:nkw 1.4s ease-in-out infinite}@keyframes nkw{50%{transform:rotate(-22deg)}}' +
    '.nook .eye{transform-box:fill-box;transform-origin:center;animation:nkb 4s infinite}@keyframes nkb{0%,92%,100%{transform:none}95%{transform:scaleY(.1)}}' +
    '.nook .heart{opacity:0}.nook.cat-on .heart{animation:nkh 1.6s ease-out .3s 1 forwards}@keyframes nkh{0%{opacity:0;transform:translateY(4px)}30%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}' +
    '.nook .mini{display:none;width:44px;height:44px;border-radius:50%;border:0;padding:0;cursor:pointer;background:#FFF8EC;box-shadow:0 6px 16px rgba(0,0,0,.25),0 0 0 2px rgba(255,255,255,.6)}.nook .mini svg{width:26px;height:26px}' +
    '.nook.is-mini .card,.nook.is-mini .x,.nook.is-mini .mu,.nook.is-mini .bub{display:none}.nook.is-mini .mini{display:flex;align-items:center;justify-content:center}' +
    '@media(max-width:600px){.nook{left:12px;bottom:18px}.nook .card{width:64px;height:64px;border-radius:18px}.nook .x{left:50px}.nook .bub{bottom:76px;max-width:200px;font-size:13px}.nook .mu{width:26px;height:26px}}' +
    '@media (prefers-reduced-motion:reduce){.nook *{animation:none!important;transition:none!important}}@media print{.nook{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var h = new Date().getHours(), night = h < 7 || h >= 19;
  var sky = night ? ['#0E4A37', '#06251B'] : ['#F7E9CC', '#EAD7AE'];
  var svg = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="nkS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient>' +
    '<radialGradient id="nkG"><stop offset="0" stop-color="#FFD27A" stop-opacity=".8"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="100" height="100" fill="url(#nkS)"/>' +
    (night ? '<circle cx="78" cy="20" r="8" fill="#F6E7C1"/><circle cx="82" cy="17" r="7" fill="' + sky[0] + '"/><circle class="star" cx="20" cy="16" r="1.3" fill="#fff"/><circle class="star" cx="48" cy="10" r="1" fill="#fff"/><circle class="star" cx="62" cy="26" r="1.1" fill="#fff"/>'
           : '<circle cx="80" cy="19" r="9" fill="#F2C14E" opacity=".9"/><circle cx="80" cy="19" r="14" fill="#F2C14E" opacity=".18"/><path d="M14 24q4-5 9-2 3-4 8-1 4 1 3 5H13q-2-1 1-2z" fill="#fff" opacity=".8"/>') +
    '<path d="M-5 84q30-12 60-4t50-2V105H-5z" fill="' + (night ? '#174F3A' : '#5E8F5A') + '"/>' +
    '<g><rect x="12" y="62" width="3" height="16" rx="1" fill="#6B4A2E"/><circle cx="13.5" cy="58" r="9" fill="' + (night ? '#1F6247' : '#3F7A4E') + '"/><circle cx="18" cy="63" r="6" fill="' + (night ? '#1A583F' : '#356B44') + '"/></g>' +
    '<g class="smoke" fill="' + (night ? '#cfd8d3' : '#fff') + '"><circle cx="66" cy="31" r="3"/><circle cx="67" cy="30" r="2.6"/><circle cx="65" cy="31" r="2.2"/></g>' +
    '<rect x="62" y="33" width="7" height="12" fill="#8C4632"/>' +
    '<circle class="glow" cx="50" cy="66" r="34" fill="url(#nkG)" opacity="' + (night ? 1 : 0) + '"/>' +
    '<rect x="29" y="52" width="42" height="32" rx="2" fill="#FFF8EC"/>' +
    '<path d="M24 54L50 32l26 22z" fill="#A4553F" stroke="#8C4632" stroke-width="2" stroke-linejoin="round"/>' +
    '<rect class="win" x="34" y="58" width="10" height="9" rx="1.5" fill="' + (night ? '#FFD27A' : '#CFE3E8') + '"/><rect class="win" x="56" y="58" width="10" height="9" rx="1.5" fill="' + (night ? '#FFD27A' : '#CFE3E8') + '"/>' +
    '<path d="M39 58v9M34 62.5h10M61 58v9M56 62.5h10" stroke="#A4553F" stroke-width="1"/>' +
    '<rect x="45" y="69" width="10" height="15" rx="5" fill="#6B4A2E"/><circle cx="52.5" cy="77" r=".9" fill="#F2C14E"/>' +
    '<g class="cat"><path class="tail" d="M66 86q8-1 7-9" stroke="#E9A15B" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="62" cy="86" rx="6" ry="4.5" fill="#E9A15B"/><circle cx="62" cy="79" r="5" fill="#E9A15B"/><path d="M57.6 77l.4-5 3 3zM66.4 77l-.4-5-3 3z" fill="#E9A15B"/>' +
    '<ellipse class="eye" cx="60.2" cy="79" rx=".8" ry="1" fill="#2B1E14"/><ellipse class="eye" cx="63.8" cy="79" rx=".8" ry="1" fill="#2B1E14"/><path d="M61.3 81.2q.7.6 1.4 0" stroke="#2B1E14" stroke-width=".6" fill="none"/>' +
    '<path class="heart" d="M69 70c0-1.6 2-2 2.5-.6.5-1.4 2.5-1 2.5.6 0 1.4-2.5 3-2.5 3s-2.5-1.6-2.5-3z" fill="#E46A6A"/></g></svg>';
  var noteIc = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 18.5A2.5 2.5 0 1 1 7 16V5l12-2v11.5a2.5 2.5 0 1 1-2-2.45V7.1L9 8.4z"/></svg>';
  var offIc = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 18.5A2.5 2.5 0 1 1 7 16V5l12-2v11.5a2.5 2.5 0 1 1-2-2.45V7.1L9 8.4z" opacity=".5"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2"/></svg>';

  var box = document.createElement('div'); box.className = 'nook';
  box.innerHTML = '<div class="bub" role="status" aria-live="polite"></div><button type="button" class="card" aria-label="' + S.house + '">' + svg + '</button>' +
    '<button type="button" class="x" aria-label="' + S.close + '">×</button><button type="button" class="mini" aria-label="' + S.open + '"><svg viewBox="0 0 24 24"><path d="M3 11.5L12 4l9 7.5" fill="none" stroke="#A4553F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10.5V20h12v-9.5" fill="#FFD27A" stroke="#6B4A2E" stroke-width="1.6"/><rect x="10.3" y="14" width="3.4" height="6" rx="1.4" fill="#6B4A2E"/></svg></button><button type="button" class="mu" aria-label=""></button>';
  document.body.appendChild(box);
  var card = box.querySelector('.card'), bub = box.querySelector('.bub'), mu = box.querySelector('.mu');
  var wins = box.querySelectorAll('.win'), glow = box.querySelector('.glow');
  var bt, ct, taps = 0, lit = night;

  function say(html, ms) {
    bub.innerHTML = html; bub.classList.add('on'); clearTimeout(bt);
    bt = setTimeout(function () { bub.classList.remove('on'); }, ms || 3800);
  }
  card.addEventListener('click', function () {
    taps++; ga('home_nook_tap');
    lit = !lit || night; wins.forEach(function (w) { w.setAttribute('fill', lit ? '#FFD27A' : '#CFE3E8'); }); glow.setAttribute('opacity', lit ? 1 : 0);
    box.classList.remove('cat-on'); void box.offsetWidth; box.classList.add('cat-on');
    clearTimeout(ct); ct = setTimeout(function () { box.classList.remove('cat-on'); }, 4500);
    if (taps >= 3 && taps % 3 === 0) say('<a href="' + S.wa + '" target="_blank" rel="noopener">' + S.cta + '</a>', 7000);
    else say(S.msgs[(taps - 1) % S.msgs.length]);
    chime();
  });
  function mini(on) { box.classList.toggle('is-mini', on); ss('jbpg-nook', on ? 'mini' : ''); }
  if (ss('jbpg-nook')) mini(true);
  box.querySelector('.x').addEventListener('click', function () { mini(true); stop(); ga('home_nook_close'); });
  box.querySelector('.mini').addEventListener('click', function () { mini(false); ga('home_nook_open'); });
  if (!ss('jbpg-nook-hi')) setTimeout(function () { if (!taps) { say(S.hi, 4000); ss('jbpg-nook-hi', '1'); } }, 5000);

  /* ---------- nature sounds (stream, breeze, birds, a distant wind chime), generated in the browser ---------- */
  var AC = window.AudioContext || window.webkitAudioContext, ctx, master, wet, bed, playing = false, timer, chimeT;
  var pref = function () { return ls('jbpg-music'); };
  function setBtn() { mu.innerHTML = playing ? noteIc : offIc; mu.classList.toggle('off', !playing); mu.setAttribute('aria-label', playing ? S.musicOn : S.musicOff); mu.setAttribute('aria-pressed', playing ? 'true' : 'false'); }
  setBtn();
  if (!AC) mu.remove();
  var R = function (a, b) { return a + Math.random() * (b - a); };
  function graph() {
    if (ctx) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
    var d = ctx.createDelay(1.5); d.delayTime.value = 0.33; var fb = ctx.createGain(); fb.gain.value = 0.3; wet = ctx.createGain(); wet.gain.value = 0.35;
    wet.connect(d); d.connect(fb); fb.connect(d); d.connect(lp); master.connect(lp); lp.connect(ctx.destination);
    /* water and breeze: soft filtered noise, slowly breathing */
    var n = ctx.sampleRate * 6, buf = ctx.createBuffer(2, n, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var x = buf.getChannelData(c), b0 = 0, b1 = 0, b2 = 0; for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.03; b1 = 0.985 * b1 + w * 0.06; b2 = 0.9 * b2 + w * 0.2; x[i] = (b0 + b1 + b2) * 0.35; } }
    bed = ctx.createGain(); bed.gain.value = 0; bed.connect(master);
    function layer(type, f, q, vol, rate) {
      var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.playbackRate.value = rate;
      var fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      var g = ctx.createGain(); g.gain.value = vol;
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = R(0.05, 0.12); lg.gain.value = vol * 0.45; lfo.connect(lg); lg.connect(g.gain); lfo.start();
      src.connect(fl); fl.connect(g); g.connect(bed); src.start(0, R(0, 5));
    }
    layer('bandpass', 1400, 0.7, 0.16, 1);     /* stream */
    layer('bandpass', 3200, 1.2, 0.05, 1.13);  /* water sparkle */
    layer('lowpass', 500, 0.5, 0.22, 0.8);     /* breeze */
  }
  function voice(t, f0, f1, dur, vol, pan, vib) {
    var o = ctx.createOscillator(), g = ctx.createGain(), out = g;
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    if (vib) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vib; lg.gain.value = f1 * 0.03; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
    o.connect(g); out.connect(master); out.connect(wet); o.start(t); o.stop(t + dur + 0.05);
  }
  function bird(t0, kind) {
    var pan = R(-0.75, 0.75), v = R(0.03, 0.06), base = R(0.85, 1.2), t = t0, i;
    if (kind === 0) { for (i = 0, k = 3 + (Math.random() * 3 | 0); i < k; i++) { voice(t, 4300 * base, 2900 * base, 0.07, v, pan); t += R(0.1, 0.14); } }          /* tweet tweet */
    else if (kind === 1) { voice(t, 2300 * base, 3100 * base, 0.22, v, pan); voice(t + 0.28, 2700 * base, 2600 * base, 0.36, v * 0.9, pan, 7); }                   /* soft whistle */
    else if (kind === 2) { for (i = 0, k = 8 + (Math.random() * 6 | 0); i < k; i++) { voice(t, (i % 2 ? 5200 : 4800) * base, (i % 2 ? 5000 : 4600) * base, 0.035, v * 0.7, pan); t += 0.05; } } /* little trill */
    else { voice(t, 3400 * base, 1900 * base, 0.32, v * 0.9, pan); voice(t + 0.42, 3000 * base, 3600 * base, 0.18, v * 0.8, pan); }                                 /* call and lift */
  }
  var k;
  function birds() {
    if (!playing) return; var t = ctx.currentTime + 0.05, kind = Math.random() * 4 | 0;
    bird(t, kind); if (Math.random() < 0.35) bird(t + R(0.9, 1.6), Math.random() * 4 | 0);  /* another bird answers */
    timer = setTimeout(birds, R(2600, 7000));
  }
  var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  function bell(m, t, vol) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz(m); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.5); o.connect(g); g.connect(master); g.connect(wet); o.start(t); o.stop(t + 3.6); }
  function windChime() {
    if (!playing) return; var t = ctx.currentTime, sc = [79, 81, 84, 86, 88, 91];
    for (var i = 0, n = 2 + (Math.random() * 3 | 0); i < n; i++) bell(sc[Math.random() * sc.length | 0], t + i * R(0.25, 0.6), 0.025);
    chimeT = setTimeout(windChime, R(16000, 30000));
  }
  function chime() { if (!playing || !ctx) return; var t = ctx.currentTime; [84, 88, 91].forEach(function (m, i) { bell(m, t + i * 0.12, 0.05); }); }
  var unlock;
  function wake() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    if (!unlock) { try { unlock = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA'); unlock.loop = true; unlock.setAttribute('playsinline', ''); unlock.volume = 0.01; } catch (e) { } }
    if (unlock && playing) { var pr = unlock.play(); if (pr && pr.catch) pr.catch(function () { }); }
    if (ctx && ctx.state !== 'running' && ctx.resume) ctx.resume();
    if (ctx && playing) { var b = ctx.createBuffer(1, 1, 22050), s0 = ctx.createBufferSource(); s0.buffer = b; s0.connect(ctx.destination); s0.start(0); }
  }
  function start() {
    if (!AC || playing) return; graph();
    playing = true; wake(); setBtn(); var t = ctx.currentTime;
    master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0.6, t + 4);
    bed.gain.cancelScheduledValues(t); bed.gain.setValueAtTime(bed.gain.value, t); bed.gain.linearRampToValueAtTime(1, t + 5);
    timer = setTimeout(birds, 1500); chimeT = setTimeout(windChime, 9000);
  }
  function stop() {
    if (!playing) return; playing = false; setBtn(); clearTimeout(timer); clearTimeout(chimeT);
    if (unlock) try { unlock.pause(); } catch (e) { }
    if (ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8); }
  }
  mu.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (playing) { stop(); ls('jbpg-music', 'off'); ga('music_off'); } else { ls('jbpg-music', 'on'); start(); ga('music_on'); }
  });
  /* browsers only allow sound after the visitor taps or clicks: start then, unless they turned it off before */
  /* browsers only allow sound after a real tap or click (a touch counts when the finger lifts) */
  var GEST = ['touchend', 'click', 'keydown'], begun = false;
  function first(ev) {
    if (!begun) {
      begun = true;
      if (pref() !== 'off' && !(ev && (mu.contains(ev.target) || box.querySelector('.x').contains(ev.target)))) start();
    } else if (playing) wake();
  }
  GEST.forEach(function (e) { document.addEventListener(e, first, true); });
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) { ctx.suspend && ctx.suspend(); if (unlock) try { unlock.pause(); } catch (e) { } } else if (playing) { wake(); }
  });
})();
