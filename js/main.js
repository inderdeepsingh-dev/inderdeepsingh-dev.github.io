/* Blog of my life — lingua, menu, copia email, barra CFU, intro Matrix */
(function () {
  var root = document.documentElement;

  function setLang(l) {
    root.setAttribute('data-lang', l);
    root.lang = l;
    document.querySelectorAll('.lang-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === l));
    });
    try { localStorage.setItem('lang', l); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  setLang(saved || ((navigator.language || 'it').slice(0, 2) === 'it' ? 'it' : 'en'));
  document.querySelectorAll('.lang-switch button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.lang); });
  });

  var nav = document.querySelector('.liquid-nav');
  var tg = document.querySelector('.nav-toggle');
  if (nav && tg) {
    tg.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      tg.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { tg.click(); tg.focus(); }
    });
  }

  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var txt = btn.dataset.copy;
      var done = function () {
        btn.classList.add('is-done');
        btn.querySelectorAll('[data-s]').forEach(function (s) { s.hidden = s.dataset.s !== 'ok'; });
        setTimeout(function () {
          btn.classList.remove('is-done');
          btn.querySelectorAll('[data-s]').forEach(function (s) { s.hidden = s.dataset.s === 'ok'; });
        }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done);
    });
  });

  var bar = document.querySelector('.progress__fill');
  if (bar) { var t = bar.dataset.p; bar.style.setProperty('--p', '0%'); setTimeout(function () { bar.style.setProperty('--p', t); }, 300); }

  /* Intro Matrix: la pioggia di caratteri scrive "Welcome" */
  var intro = document.querySelector('.intro');
  if (!intro) return;
  var canvas = intro.querySelector('canvas');
  var ctx = canvas.getContext('2d');
  var skip = intro.querySelector('.intro__skip');
  var stopped = false;

  function finish() {
    if (stopped) return; stopped = true;
    intro.classList.add('is-done');
    root.classList.remove('intro-on');
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
    var m = document.querySelector('main'); if (m) m.focus({ preventScroll: true });
  }
  skip.addEventListener('click', finish);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') finish(); });

  var W, H, size, cols, drops, mask, lit;
  var chars = 'アイウエオカキクケコサシスセソタチツテナニヌネノ0123456789<>/{}=+*';
  function rc() { return chars[(Math.random() * chars.length) | 0]; }

  function setup() {
    W = canvas.width = innerWidth; H = canvas.height = innerHeight;
    size = W < 600 ? 14 : 18;
    cols = Math.ceil(W / size);
    var rows = Math.ceil(H / size);
    drops = []; for (var i = 0; i < cols; i++) drops.push(-Math.random() * rows);
    var off = document.createElement('canvas'); off.width = cols; off.height = rows;
    var o = off.getContext('2d');
    var fs = Math.min(cols / 4.6, rows / 3);
    o.font = '800 ' + fs + 'px "Bricolage Grotesque", Arial, sans-serif';
    o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff';
    o.fillText('Welcome', cols / 2, rows / 2);
    var d = o.getImageData(0, 0, cols, rows).data;
    mask = []; lit = [];
    for (var y = 0; y < rows; y++) { mask[y] = []; lit[y] = []; for (var x = 0; x < cols; x++) { mask[y][x] = d[(y * cols + x) * 4 + 3] > 128; lit[y][x] = null; } }
    ctx.fillStyle = '#020a14'; ctx.fillRect(0, 0, W, H);
  }
  setup();
  addEventListener('resize', setup);

  var start = performance.now(), last = 0;
  function frame(now) {
    if (stopped) return;
    if (now - last > 45) {
      last = now;
      ctx.fillStyle = 'rgba(2,10,20,0.13)'; ctx.fillRect(0, 0, W, H);
      ctx.font = '700 ' + size + 'px "JetBrains Mono", monospace';
      var settling = now - start > 1800;
      for (var i = 0; i < cols; i++) {
        var y = Math.floor(drops[i]);
        if (y >= 0) {
          var onText = mask[y] && mask[y][i];
          ctx.fillStyle = onText ? '#ffb547' : '#7fe7d0';
          ctx.fillText(rc(), i * size, y * size);
          if (onText) lit[y][i] = rc();
        }
        drops[i] += settling ? 0.55 + Math.random() * 0.45 : 0.6 + Math.random();
        if (drops[i] * size > H + 40) drops[i] = settling && Math.random() > 0.35 ? H : -Math.random() * 20;
      }
      ctx.fillStyle = '#ffb547';
      for (var yy = 0; yy < lit.length; yy++) for (var xx = 0; xx < cols; xx++) if (lit[yy][xx]) ctx.fillText(lit[yy][xx], xx * size, yy * size);
    }
    if (now - start > 5200) return finish();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
