// O céu da virada: fogos de artifício sobre o mar, com reflexo na água.
(function () {
  'use strict';
  var cv = document.getElementById('fogos'), cx = cv.getContext('2d');
  var fx = document.createElement('canvas'), fc = fx.getContext('2d');
  var brilho = document.createElement('canvas'), bc = brilho.getContext('2d');
  var cena = document.createElement('canvas'), cc = cena.getContext('2d');
  var W, H, mar, dpr, fagulhas = [], foguetes = [], estrelas = [], luzes = [], amplo = false, prox = 700, festa = 1, visivel = true, ultimo = 0;
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CORES = [['#ffe9b0', '#f0c070'], ['#fff6e0', '#ffd98a']];
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function medir() {
    var r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
    W = Math.max(1, r.width); H = Math.max(1, r.height); amplo = innerWidth >= 900; mar = H * (amplo ? .8 : .74); brilho.width = Math.ceil(W / 7); brilho.height = Math.ceil(H / 7);
    [cv, fx, cena].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; });
    [cx, fc, cc].forEach(function (c) { c.setTransform(dpr, 0, 0, dpr, 0, 0); });
    estrelas = []; for (var i = 0; i < W * H / 6000; i++) estrelas.push([Math.random() * W, Math.pow(Math.random(), 1.5) * mar * .95, rnd(.4, 1.4), Math.random() * 6]);
    luzes = []; for (i = 0; i < W / 5; i++) { var x = Math.random() * W; luzes.push([x, mar - rnd(1, 7), rnd(.7, 1.6), Math.random() < .8 ? '#ffd08a' : '#fff']); }
  }
  function abrir(x, y, tam) {
    var c = CORES[Math.floor(Math.random() * CORES.length)], tipo = Math.random(), chorao = tipo < .4, anel = tipo > .85, n = Math.round((chorao ? 95 : 120) * Math.min(1.2, tam));
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, v = (anel ? rnd(.9, 1) : .25 + .75 * Math.sqrt(Math.random())) * tam * 3.3;
      fagulhas.push({ t: [x, y], x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, cai: chorao ? rnd(.007, .0095) : rnd(.011, .018), g: chorao ? .034 : .022, cor: chorao ? (Math.random() < .75 ? '#ffc24d' : '#fff0c2') : c[i % 3 ? 1 : 0], w: chorao ? 1.3 : 1.8, r: chorao ? 34 : 18 });
    }
    if (!anel && !chorao) for (i = 0; i < 34; i++) { a = Math.random() * 6.283; v = rnd(.2, 1) * tam * 1.3; fagulhas.push({ t: [x, y], x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, cai: .016, g: .02, cor: '#fff6e0', w: 1.4, r: 10 }); }
    fagulhas.push({ clarao: true, x: x, y: y, r: tam * 190, vida: 1, cai: .035, cor: c[1] });
  }
  function escala() { return Math.min(1.25, H / 480, .7 + W / 1500); }
  function lancar() {
    var lado = W > 760, x = amplo ? rnd(W * .58, W * .94) : lado ? rnd(W * .08, W * .92) : rnd(W * .1, W * .9);
    foguetes.push({ t: [x, mar], x: x, y: mar, alvo: rnd(H * .2, H * .42), vx: rnd(-.25, .25), tam: rnd(.8, 1.1) * escala() });
  }
  function traco(t, de) { fc.beginPath(); fc.moveTo(t[de], t[de + 1]); for (var i = de + 2; i < t.length; i += 2) fc.lineTo(t[i], t[i + 1]); fc.stroke(); }
  function passo() {
    foguetes = foguetes.filter(function (f) {
      f.y -= Math.max(2.4, (f.y - f.alvo) * .036); f.x += f.vx; f.t.push(f.x, f.y); if (f.t.length > 44) f.t.splice(0, 2);
      if (f.y <= f.alvo + 6) { abrir(f.x, f.y, f.tam); return false; } return true;
    });
    fagulhas = fagulhas.filter(function (p) {
      p.vida -= p.cai; if (p.vida <= 0) return false; if (p.clarao) return true;
      p.vx *= .977; p.vy = p.vy * .977 + p.g; p.x += p.vx; p.y += p.vy; p.t.push(p.x, p.y); if (p.t.length > p.r * 2) p.t.splice(0, 2);
      return p.y < mar;
    });
  }
  function acender() {
    fc.globalCompositeOperation = 'source-over'; fc.clearRect(0, 0, W, H); fc.globalCompositeOperation = 'lighter'; fc.lineCap = fc.lineJoin = 'round';
    foguetes.forEach(function (f) { fc.strokeStyle = '#ffd98a'; fc.lineWidth = 1.4; fc.globalAlpha = .3; traco(f.t, 0); fc.globalAlpha = .8; fc.lineWidth = 2; traco(f.t, Math.max(0, f.t.length - 12)); });
    fagulhas.forEach(function (p) {
      if (p.clarao) {
        var g = fc.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, p.cor); g.addColorStop(1, p.cor + '00');
        fc.globalAlpha = p.vida * p.vida * .14; fc.fillStyle = g; fc.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); return;
      }
      var v = Math.min(1, p.vida * 1.6), pisca = p.vida < .4 && Math.random() < .35 ? .25 : 1, L = p.t.length; fc.strokeStyle = p.cor;
      fc.globalAlpha = v * .2; fc.lineWidth = p.w * .7; traco(p.t, 0);
      fc.globalAlpha = v * .5 * pisca; fc.lineWidth = p.w; traco(p.t, Math.floor(L / 4) * 2 >= L - 2 ? 0 : Math.floor(L / 4) * 2);
      fc.globalAlpha = v * pisca; fc.lineWidth = p.w * 1.5; traco(p.t, Math.max(0, L - 6));
    });
    fc.globalAlpha = 1;
    bc.clearRect(0, 0, brilho.width, brilho.height); bc.drawImage(fx, 0, 0, brilho.width, brilho.height);
  }
  function morros(c) {
    var u = Math.min(W, 900) / 900 * (amplo ? Math.min(1.7, Math.max(1, W / 1250)) : 1), b = mar, x = amplo ? W * .74 : W > 760 ? W * .66 : W * .6;
    c.fillStyle = '#1a1440'; c.beginPath(); c.moveTo(0, b); c.lineTo(0, b - 46 * u - 14);
    c.bezierCurveTo(W * .1, b - 100 * u, W * .16, b - 90 * u, W * .24, b - 40 * u); c.bezierCurveTo(W * .32, b - 20 * u, W * .4, b - 50 * u, W * .62, b); c.lineTo(0, b); c.fill();
    c.fillStyle = '#0c0926'; c.beginPath(); c.moveTo(x - 190 * u, b);
    c.bezierCurveTo(x - 150 * u, b - 66 * u, x - 110 * u, b - 74 * u, x - 64 * u, b - 58 * u);
    c.bezierCurveTo(x - 44 * u, b - 150 * u, x - 18 * u, b - 196 * u, x + 16 * u, b - 198 * u);
    c.bezierCurveTo(x + 62 * u, b - 194 * u, x + 78 * u, b - 90 * u, x + 122 * u, b - 34 * u); c.bezierCurveTo(x + 150 * u, b - 14 * u, W, b - 20, W, b - 8); c.lineTo(W, b); c.fill();
    luzes.forEach(function (l) { c.globalAlpha = .85; c.fillStyle = l[3]; c.fillRect(l[0], l[1], l[2], l[2]); }); c.globalAlpha = 1;
  }
  function pintar(t) {
    acender(); var c = cc, g = c.createLinearGradient(0, 0, 0, mar);
    g.addColorStop(0, '#0e0b2b'); g.addColorStop(.6, '#1d1848'); g.addColorStop(.88, '#43305f'); g.addColorStop(1, '#8a6262');
    c.fillStyle = g; c.fillRect(0, 0, W, mar);
    estrelas.forEach(function (s) { c.globalAlpha = .35 + .45 * Math.abs(Math.sin(t / 1400 + s[3])); c.fillStyle = '#fff'; c.fillRect(s[0], s[1], s[2], s[2]); }); c.globalAlpha = 1;
    c.globalCompositeOperation = 'lighter'; c.drawImage(fx, 0, 0, W, H); c.imageSmoothingQuality = 'high'; c.globalAlpha = .5; c.drawImage(brilho, 0, 0, W, H); c.globalAlpha = .25; c.drawImage(brilho, -6, -6, W + 12, H + 12); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    morros(c);
    cx.drawImage(cena, 0, 0, W, H);
    // mar: a cena de cabeça para baixo, em faixas que balançam
    var alt = H - mar, faixa = 3;
    cx.fillStyle = '#0e0b2b'; cx.fillRect(0, mar, W, alt);
    for (var y = 0; y < alt; y += faixa) {
      var k = y / alt, orig = mar - (y + faixa) * 2.6, dx = Math.sin(y * .22 + t / 620) * (1.5 + k * 9) + Math.sin(y * .07 - t / 900) * k * 8;
      if (orig < 0) break; cx.globalAlpha = .78 - k * .42;
      cx.drawImage(cena, 0, orig * dpr, W * dpr, faixa * 2.6 * dpr, dx - 10, mar + y, W + 20, faixa + .5);
    }
    cx.globalAlpha = 1; g = cx.createLinearGradient(0, mar, 0, H); g.addColorStop(0, 'rgba(14,11,43,0)'); g.addColorStop(.92, '#0e0b2b'); cx.fillStyle = g; cx.fillRect(0, mar, W, alt);
  }
  function quadro(t) {
    if (visivel && !document.hidden && t - ultimo > 15) {
      ultimo = t; if (t > prox) { lancar(); prox = t + rnd(1300, 2300) / festa; }
      passo(); pintar(t);
    }
    requestAnimationFrame(quadro);
  }
  function aquecer() {
    fagulhas = []; foguetes = [];
    var l = W > 760, e = escala();
    abrir(W * (amplo ? .64 : l ? .3 : .36), H * (amplo ? .26 : .34), 1.15 * e); for (var i = 0; i < 24; i++) passo();
    pintar(0);
  }
  medir(); aquecer();
  function ajustar() { var r = cv.getBoundingClientRect(); if (r.width && (Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 1)) { medir(); aquecer(); } }
  if (window.ResizeObserver) new ResizeObserver(ajustar).observe(cv); else addEventListener('resize', ajustar);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; }).observe(cv);
  if (!parado) requestAnimationFrame(quadro);
  window.CEU = { ajustar: ajustar, festa: function (n) { festa = n; } };
})();
