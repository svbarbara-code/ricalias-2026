// Telas, menu (embaixo no celular, ao lado no computador), abas e ajustes.
(function () {
  'use strict';
  var h = document.documentElement, $ = function (id) { return document.getElementById(id); };
  var SIM = window !== window.top; if (SIM) h.classList.add('sim'); // aberto dentro de celular.html
  var NOMES = { inicio: '', numeros: 'Números', premio: 'Prêmio', grupo: 'Grupo' };
  var tela = 'inicio', rolagem = {}, instalar = null;
  function todos(s, f) { Array.prototype.forEach.call(document.querySelectorAll(s), f); }
  function pular(y) { scrollTo({ top: y, behavior: 'instant' }); }

  function mostrar(nova) {
    rolagem[tela] = scrollY;
    var mudou = nova !== tela; tela = nova; h.dataset.tela = nova;
    todos('[data-tela]', function (e) { if (e !== h) e.classList.toggle('ativa', e.dataset.tela === nova); });
    todos('#abas button', function (b) { if (b.dataset.ir === nova) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    $('titulo').textContent = NOMES[nova];
    try { sessionStorage.setItem('ricalias-tela', nova); } catch (e) {}
    pular(mudou ? rolagem[nova] || 0 : 0); if (nova === 'inicio') CEU.ajustar();
  }
  function parte(grupo, qual) {
    todos('.segs[data-grupo="' + grupo + '"] button', function (b) { b.setAttribute('aria-pressed', b.dataset.seg === qual); });
    todos('[data-grupo-parte="' + grupo + '"]', function (e) { e.classList.toggle('oculta', e.dataset.parte.split(' ').indexOf(qual) < 0); });
  }
  function instalado() { return SIM || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
  function pedirInstalar() {
    if (instalar) { var p = instalar; instalar = null; p.prompt(); return; }
    $('passos').hidden = false; $('passos').scrollIntoView({ block: 'nearest' });
  }

  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); instalar = e; });
  $('abas').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) mostrar(b.dataset.ir); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.segs button');
    if (b) { parte(b.parentNode.dataset.grupo, b.dataset.seg); return pular(0); }
    if (e.target.closest('#irmarcar')) {
      e.preventDefault(); parte('numeros', $('irmarcar').dataset.seg || 'jogos'); rolagem.numeros = 0; mostrar('numeros');
    }
  });
  $('abrirajustes').addEventListener('click', function () { $('passos').hidden = true; $('ajustes').showModal(); });
  $('fechar').addEventListener('click', function () { $('ajustes').close(); });
  $('ajustes').addEventListener('click', function (e) { if (e.target === this) this.close(); });
  $('instalar').addEventListener('click', pedirInstalar);

  // Chamado pelo app.js depois da senha.
  window.TELAS = { abrir: function (t, p) { parte(t, p); mostrar(t); }, pronto: function () {
    h.classList.add('aberto'); parte('numeros', $('irmarcar').dataset.seg || 'jogos'); parte('grupo', 'ricas'); parte('premio', 'valor');
    $('linhainstalar').hidden = instalado();
    if (/iPhone|iPad|iPod/.test(navigator.userAgent)) $('passosandroid').hidden = true; else if (/Android/.test(navigator.userAgent)) $('passosiphone').hidden = true;
    var t = null; try { t = sessionStorage.getItem('ricalias-tela'); } catch (e) {}
    mostrar(NOMES.hasOwnProperty(t) ? t : 'inicio');
  } };
})();
