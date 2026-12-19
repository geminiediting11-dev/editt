/* ZENVIO – main.js
   EDIT HERE: your email, image folder and image types. */
var CONFIG = {
  email: 'hello@zenvio.com',     // contact form sends to this address
  folder: 'images/',             // where your pictures live
  exts: ['jpg', 'png', 'webp'],  // file types it looks for, in this order
  preloader: true                // false = no loading screen
};
(function () {
  var RM = matchMedia('(prefers-reduced-motion:reduce)').matches,
      FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var $ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); },
      lerp = function (a, b, t) { return a + (b - a) * t; },
      clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); },
      el = function (c) { var e = document.createElement('div'); e.className = c; document.body.appendChild(e); return e; };
  document.documentElement.classList.add('js');

  /* ---------- 1. IMAGES: drop files in /images named after each slot ---------- */
  var IMG = {};
  function find(name, cb) {
    var i = 0;
    (function next() {
      if (i >= CONFIG.exts.length) return cb(null);
      var u = CONFIG.folder + name + '.' + CONFIG.exts[i++], im = new Image();
      im.onload = function () { IMG[name] = u; cb(u); };
      im.onerror = next; im.src = u;
    })();
  }
  $('[data-slot]').forEach(function (s) {
    find(s.dataset.slot, function (u) { if (u) s.style.setProperty('--img', 'url("' + u + '")'); });
  });
  for (var k = 1; k <= 6; k++) find('service-' + k, function () {});

  /* ---------- 2. HERO TEXT + ABOUT WORDS ---------- */
  var big = document.getElementById('big'), hero = $('.hero')[0];
  big.innerHTML = [].map.call('Zenvio', function (c, i) { return '<span style="--i:' + i + '" aria-hidden="true">' + c + '</span>'; }).join('');
  var sc = $('.scrub')[0];
  sc.innerHTML = sc.textContent.split(' ').map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
  var ws = $('.w', sc), fl = $('.float'), sv = $('.srv h3'), rowsEl = document.getElementById('rows'), rows = $('div', rowsEl).filter(function (d) { return d.parentNode === rowsEl; });
  var prog = document.getElementById('prog'), peek = document.getElementById('peek');

  /* ---------- 3. PRELOADER ---------- */
  function ready() { document.body.classList.add('ready'); }
  if (RM || !CONFIG.preloader) ready();
  else {
    var pre = document.createElement('div'); pre.id = 'pre'; pre.innerHTML = '<span>0</span>'; document.body.appendChild(pre);
    var t0 = performance.now();
    (function f(t) {
      var p = clamp((t - t0) / 1300, 0, 1); pre.firstChild.textContent = Math.round(p * 100);
      if (p < 1) requestAnimationFrame(f);
      else { pre.classList.add('out'); setTimeout(function () { pre.remove(); }, 1000); ready(); }
    })(t0);
  }

  /* ---------- 4. MOUSE STATE ---------- */
  var M = { x: 0, y: 0, tx: 0, ty: 0, cx: innerWidth / 2, cy: innerHeight / 2 };
  addEventListener('pointermove', function (e) {
    M.tx = (e.clientX / innerWidth - .5) * 2; M.ty = (e.clientY / innerHeight - .5) * 2; M.cx = e.clientX; M.cy = e.clientY;
    if (!RM) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px'); hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
      $('.mag').forEach(function (m) {   // magnetic buttons
        var b = m.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
        m.style.transform = Math.hypot(dx, dy) < 90 + b.width / 2 ? 'translate(' + dx * .3 + 'px,' + dy * .3 + 'px)' : '';
      });
    }
  }, { passive: true });
  $('.btn,.mbtn,.logo,.begin,.menu button').forEach(function (b) { b.classList.add('mag'); });

  /* ---------- 5. CUSTOM CURSOR + SERVICE PEEK ---------- */
  var dot, cr;
  if (FINE && !RM) {
    document.body.classList.add('fine');
    dot = el('cur dot'); cr = el('cur cr'); cr.innerHTML = '<span>View</span>';
    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      var off = t.closest('input,textarea,select');
      dot.classList.toggle('off', !!off); cr.classList.toggle('off', !!off);
      cr.classList.toggle('view', !!t.closest('.proj .slot'));
      cr.classList.toggle('hov', !!t.closest('a,button,summary,[data-cursor]') && !t.closest('.proj .slot'));
      var h = t.closest('.srv h3');
      if (h) {
        peek.dataset.name = h.dataset.name;
        if (IMG[h.dataset.peek]) peek.style.setProperty('--img', 'url("' + IMG[h.dataset.peek] + '")'); else peek.style.removeProperty('--img');
      }
      peek.classList.toggle('on', !!h);
    });
  }

  /* ---------- 6. 3D TILT CARDS ---------- */
  if (FINE && !RM) $('.plan,.card,.mem').forEach(function (c) {
    c.classList.add('tilt');
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.classList.add('t-on');
      c.style.transform = 'perspective(800px) rotateY(' + (px - .5) * 12 + 'deg) rotateX(' + (.5 - py) * 12 + 'deg) translateY(-6px)';
      c.style.setProperty('--gx', px * 100 + '%'); c.style.setProperty('--gy', py * 100 + '%');
    });
    c.addEventListener('pointerleave', function () { c.classList.remove('t-on'); c.style.transform = ''; });
  });

  /* ---------- 7. MAIN ANIMATION LOOP ---------- */
  var cx = M.cx, cy = M.cy, px = M.cx, py = M.cy, pvx = 0, ps = .7, vel = 0, ly = scrollY;
  function loop() {
    var y = scrollY, vh = innerHeight;
    M.x = lerp(M.x, M.tx, .07); M.y = lerp(M.y, M.ty, .07);
    if (!RM) {
      big.style.transform = 'translate3d(' + (-Math.min(y, vh) * .1 - M.x * 16) + 'px,' + (-M.y * 8) + 'px,0)';
      fl.forEach(function (f) { var s = +f.dataset.speed, d = s * -320; f.style.transform = 'translate3d(' + M.x * d + 'px,' + (y * s + M.y * d) + 'px,0)'; });
      var top = rowsEl.getBoundingClientRect().top;
      vel = lerp(vel, y - ly, .1);
      rowsEl.style.transform = 'rotate(-7deg) scale(1.1) skewX(' + clamp(vel * -.25, -8, 8) + 'deg)';
      rows.forEach(function (r, i) { r.style.transform = 'translateX(' + ((i ? 1 : -1) * top * .35 - (i ? 600 : 0)) + 'px)'; });
    }
    ly = y;
    var r = sc.getBoundingClientRect(), p = clamp((vh * .85 - r.top) / (r.height + vh * .4), 0, 1), n = Math.round(p * ws.length);
    ws.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    sv.forEach(function (h) {
      var b = h.getBoundingClientRect(), d = clamp(Math.abs(b.top + b.height / 2 - vh / 2) / (vh / 2.4), 0, 1);
      h.style.filter = RM ? '' : 'blur(' + (d * d * 14).toFixed(1) + 'px)'; h.style.opacity = RM ? 1 : (1 - d * .65).toFixed(2);
    });
    prog.style.transform = 'scaleX(' + clamp(y / (document.documentElement.scrollHeight - vh), 0, 1) + ')';
    if (cr) {
      cx = lerp(cx, M.cx, .18); cy = lerp(cy, M.cy, .18);
      dot.style.transform = 'translate3d(' + M.cx + 'px,' + M.cy + 'px,0)'; cr.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      px = lerp(px, M.cx + 28, .14); py = lerp(py, M.cy - 90, .14); pvx = lerp(pvx, M.cx - cx, .2); ps = lerp(ps, peek.classList.contains('on') ? 1 : .7, .15);
      peek.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0) rotate(' + clamp(pvx * .12, -14, 14) + 'deg) scale(' + ps + ')';
    }
    requestAnimationFrame(loop);
  }
  loop();

  /* ---------- 8. REVEALS, COUNTERS, MENU, FORM ---------- */
  $('.hd,.team h2,.ct h2').forEach(function (e) { e.classList.add('rv'); });
  function count(n) {
    var to = +n.dataset.to, s = n.dataset.suf || '', t0 = performance.now();
    if (RM) { n.textContent = to + s; return; }
    (function f(t) { var k = Math.min(1, (t - t0) / 1400); n.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + s; if (k < 1) requestAnimationFrame(f); })(t0);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
      var n = $('.num', e.target)[0]; if (n) count(n);
    });
  }, { threshold: .2 });
  $('.rv').forEach(function (e) { io.observe(e); });

  var menu = document.getElementById('menu'), mb = $('.mbtn')[0];
  function tog(o) { menu.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); }
  mb.onclick = function () { tog(true); };
  $('button', menu)[0].onclick = function () { tog(false); };
  $('a', menu).forEach(function (a) { a.onclick = function () { tog(false); }; });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') tog(false); });

  document.getElementById('f').addEventListener('submit', function (e) {
    e.preventDefault(); var d = new FormData(e.target);
    location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('New project request') +
      '&body=' + encodeURIComponent('Name: ' + d.get('n') + '\nEmail: ' + d.get('e') + '\nBudget: ' + d.get('b') + '\n\n' + d.get('m'));
  });
})();
